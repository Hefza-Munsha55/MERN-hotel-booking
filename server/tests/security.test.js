import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../controllers/authController.js';
import { createToken, requireRole, verifyToken } from '../middleware/authMiddleware.js';

test('password hashes are bcrypt and verify only the matching password', async () => {
    const hash = await hashPassword('CorrectHorseBattery9!');
    assert.match(hash, /^\$2[aby]\$/);
    assert.equal(await verifyPassword('CorrectHorseBattery9!', hash), true);
    assert.equal(await verifyPassword('wrong-password', hash), false);
});

test('JWT carries the account ID and rejects modified tokens', () => {
    const previous = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'test-only-secret-that-is-at-least-32-characters-long';
    try {
        const token = createToken({ _id: 'test-account-1' });
        assert.equal(verifyToken(token).sub, 'test-account-1');
        const changedPayload = `${token[0] === 'e' ? 'f' : 'e'}${token.slice(1)}`;
        assert.throws(() => verifyToken(changedPayload));
    } finally {
        if (previous === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = previous;
    }
});

test('role middleware denies regular users and permits hotel operators', () => {
    const makeResponse = () => ({
        code: 200,
        body: null,
        status(code) { this.code = code; return this; },
        json(body) { this.body = body; return this; },
    });
    const middleware = requireRole('hotelOwner', 'admin');

    const deniedResponse = makeResponse();
    let deniedNext = false;
    middleware({ user: { role: 'user' } }, deniedResponse, () => { deniedNext = true; });
    assert.equal(deniedResponse.code, 403);
    assert.equal(deniedNext, false);

    let allowedNext = false;
    middleware({ user: { role: 'hotelOwner' } }, makeResponse(), () => { allowedNext = true; });
    assert.equal(allowedNext, true);
});
