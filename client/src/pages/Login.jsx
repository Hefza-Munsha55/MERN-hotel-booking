import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

const Login = () => {
    const { axios, login, user } = useAppContext()
    const navigate = useNavigate()
    const [ isRegistering, setIsRegistering ] = useState(false)
    const [ form, setForm ] = useState({ username: '', email: '', password: '' })
    const [ busy, setBusy ] = useState(false)
    const [ error, setError ] = useState('')

    useEffect(() => {
        if (user) navigate('/', { replace: true })
    }, [user, navigate])

    const submit = async (event) => {
        event.preventDefault()
        setBusy(true)
        setError('')
        try {
            const { data } = await axios.post(`/api/auth/${isRegistering ? 'register' : 'login'}`, form)
            login(data)
            navigate('/', { replace: true })
        } catch (requestError) {
            setError(requestError.response?.data?.message || 'Unable to sign in. Please try again.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <main className='flex min-h-screen items-center justify-center bg-[#F3F7F6] px-4 py-28'>
            <section className='w-full max-w-md rounded-3xl border border-[#D4E2DF] bg-white p-7 shadow-xl sm:p-10'>
                <Link to='/' className='text-xs font-semibold uppercase tracking-[0.22em] text-[#0F766E]'>Bupatara Chiangmai</Link>
                <h1 className='mt-5 font-mali text-3xl font-semibold text-[#0F172A]'>{isRegistering ? 'Create your account' : 'Welcome back'}</h1>
                <p className='mt-2 text-sm text-[#64748B]'>{isRegistering ? 'Sign up to book your stay.' : 'Sign in to continue to your stay.'}</p>
                <form onSubmit={submit} className='mt-7 space-y-4'>
                    {isRegistering && <label className='block text-sm font-medium text-[#334155]'>Full name<input required autoComplete='name' value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className='mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-4 py-3 outline-none focus:border-[#0F766E]' /></label>}
                    <label className='block text-sm font-medium text-[#334155]'>Email<input required type='email' autoComplete='email' value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className='mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-4 py-3 outline-none focus:border-[#0F766E]' /></label>
                    <label className='block text-sm font-medium text-[#334155]'>Password<input required type='password' minLength={isRegistering ? 8 : undefined} maxLength={72} autoComplete={isRegistering ? 'new-password' : 'current-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className='mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-4 py-3 outline-none focus:border-[#0F766E]' />{isRegistering && <span className='mt-1 block text-xs text-[#64748B]'>Use 8 to 72 characters.</span>}</label>
                    {error && <p role='alert' className='text-sm text-red-600'>{error}</p>}
                    <button disabled={busy} className='w-full rounded-xl bg-[#0F766E] px-4 py-3 font-semibold text-white transition hover:bg-[#115E59] disabled:opacity-60'>{busy ? 'Please wait…' : isRegistering ? 'Create account' : 'Sign in'}</button>
                </form>
                <p className='mt-6 text-center text-sm text-[#64748B]'>
                    {isRegistering ? 'Already have an account?' : 'New here?'}{' '}
                    <button type='button' onClick={() => { setError(''); setIsRegistering(!isRegistering) }} className='font-semibold text-[#0F766E] hover:underline'>{isRegistering ? 'Sign in' : 'Create an account'}</button>
                </p>
            </section>
        </main>
    )
}

export default Login
