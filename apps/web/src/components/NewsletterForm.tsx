import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787'

interface NewsletterFormProps {
  source: string
  variant?: 'inline' | 'stacked'
  className?: string
  placeholder?: string
  buttonText?: string
  successMessage?: string
}

export function NewsletterForm({
  source,
  variant = 'inline',
  className = '',
  placeholder = 'your@email.com',
  buttonText = 'Subscribe',
  successMessage = 'Thanks for subscribing! Check your inbox.',
}: NewsletterFormProps) {
  const [email, setEmail] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const subscribeMutation = useMutation({
    mutationFn: async (emailAddress: string) => {
      const response = await fetch(`${API_BASE_URL}/api/leads/subscribe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: emailAddress,
          source,
        }),
      })
      if (!response.ok) {
        throw new Error('Subscription failed')
      }
      return response.json()
    },
    onSuccess: () => {
      setIsSuccess(true)
      setEmail('')
      setError(null)
    },
    onError: () => {
      setError('Something went wrong. Please try again.')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address')
      return
    }
    subscribeMutation.mutate(email)
  }

  if (isSuccess) {
    return (
      <div className={`p-4 bg-dracula-green/20 border border-dracula-green/30 rounded-lg text-center ${className}`}>
        <p className="text-dracula-green font-medium flex items-center justify-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {successMessage}
        </p>
      </div>
    )
  }

  const isInline = variant === 'inline'

  return (
    <form
      onSubmit={handleSubmit}
      className={`${isInline ? 'flex flex-col sm:flex-row gap-3' : 'space-y-3'} ${className}`}
    >
      <div className={isInline ? 'flex-1' : ''}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          disabled={subscribeMutation.isPending}
          className="w-full px-4 py-3 rounded-lg bg-dracula-background border border-dracula-purple/30 text-dracula-foreground placeholder-dracula-comment focus:outline-none focus:border-dracula-purple transition-colors disabled:opacity-50"
        />
        {error && (
          <p className="text-dracula-red text-sm mt-1">{error}</p>
        )}
      </div>
      <button
        type="submit"
        disabled={subscribeMutation.isPending}
        className="px-6 py-3 rounded-lg bg-gradient-to-r from-dracula-purple to-dracula-pink text-dracula-foreground font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {subscribeMutation.isPending ? (
          <>
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Subscribing...
          </>
        ) : (
          buttonText
        )}
      </button>
    </form>
  )
}

