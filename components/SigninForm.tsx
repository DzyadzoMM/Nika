'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

export default function SigninForm() {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)

        const formData = new FormData(event.currentTarget)

        const res = await signIn('credentials', {
            email: formData.get('email'),
            password: formData.get('password'),
            redirect: false,
        })

        if (res && !res.error) {
            router.push('/')
        } else {
            setError('Невірний email або пароль')
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="email" name="email" required />
            <input type="password" name="password" required />
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <button type="submit">Sign In</button>
        </form>
    )
}