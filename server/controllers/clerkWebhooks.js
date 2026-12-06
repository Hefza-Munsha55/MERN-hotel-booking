import User from '../models/User.js';
import { Webhook } from 'svix';

const clerkWebhooks = async (req, res) => {
    try {
        // Create a Svix instance with clerk webhook secret.
            const whook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

        // Getting Headers
            const headers = {
                'svix-id': req.headers['svix-id'],
                'svix-timestamp': req.headers['svix-timestamp'],
                'svix-signature': req.headers['svix-signature'],
            };

        // Verifying Headers
            await whook.verify(JSON.stringify(req.body), headers)

        // Getting Data from request body
            const { data, type } = req.body

        // Switch Cases for different Events
            switch (type) {
                case 'user.created': {
                    const email = data.email_addresses?.[0]?.email_address || `${data.id}@guest.local`;
                    const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ').trim();
                    const userData = {
                        _id: data.id,
                        email,
                        username: fullName || data.username || email.split('@')[0] || 'Guest',
                        image: data.image_url || '',
                    }
                    await User.findOneAndUpdate({ _id: data.id }, userData, { upsert: true, new: true });
                    break;
                }

                case 'user.updated': {
                    const email = data.email_addresses?.[0]?.email_address || `${data.id}@guest.local`;
                    const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ').trim();
                    const userData = {
                        _id: data.id,
                        email,
                        username: fullName || data.username || email.split('@')[0] || 'Guest',
                        image: data.image_url || '',
                    }
                    await User.findByIdAndUpdate(data.id, userData, { upsert: true });
                    break;
                }

                case 'user.deleted': {
                    await User.findByIdAndDelete(data.id);
                    break;
                }

                default:
                    break;
            }
        
        res.json({ success: true, message: 'Webhook Received'})

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message })
    }
}

export default clerkWebhooks;