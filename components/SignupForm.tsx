'use client'

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

export default function SignupForm() {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError(null)
        setLoading(true)

        const formData = new FormData(event.currentTarget)
        const payload = {
            name: formData.get('name'),
            email: formData.get('email'),
            password: formData.get('password'),
        }

        try {
            const res = await fetch('/api/singup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            const data = await res.json()

            if (!res.ok) {
                setError(data.error ?? 'Щось пішло не так')
                setLoading(false)
                return
            }

            // Автоматично логінимо після реєстрації
            const signInRes = await signIn('credentials', {
                email: payload.email,
                password: payload.password,
                redirect: false,
            })

            if (signInRes && !signInRes.error) {
                router.push('/')
            } else {
                setError('Реєстрація успішна, але вхід не вдався. Спробуйте увійти вручну.')
            }
        } catch (err) {
            setError('Помилка з\'єднання з сервером')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <input type="text" name="name" placeholder="Ім'я" />
            <input type="email" name="email" required placeholder="Email" />
            <input type="password" name="password" required placeholder="Пароль" minLength={6} />
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <button type="submit" disabled={loading}>
                {loading ? 'Реєстрація...' : 'Зареєструватись'}
            </button>
        </form>
    )
}