import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { BookOpen } from 'lucide-react'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/store/authStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export default function RegisterPage() {
  const navigate = useNavigate()
  const setAuth  = useAuthStore(s => s.setAuth)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setAuth(data.token, { email: data.email, fullName: data.fullName })
      toast.success('Account created!')
      navigate('/documents')
    },
    onError: (err) => {
      toast.error(err.response?.data?.error ?? 'Registration failed')
    },
  })

  return (
    <div className="min-h-dvh flex items-center justify-center bg-surface px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm animate-slide-up">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-brand/20 flex items-center justify-center mb-4 shadow-brand">
            <BookOpen size={22} className="text-brand" />
          </div>
          <h1 className="text-2xl font-semibold text-ink">Create account</h1>
          <p className="text-sm text-ink-muted mt-1">Start chatting with your documents</p>
        </div>

        <div className="card p-6 flex flex-col gap-5">
          <Input
            label="Full name"
            placeholder="Jane Smith"
            error={errors.fullName?.message}
            {...register('fullName')}
          />
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Min. 8 characters"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button
            loading={mutation.isPending}
            onClick={handleSubmit(d => mutation.mutate(d))}
            className="w-full mt-1"
          >
            Create account
          </Button>
        </div>

        <p className="text-center text-sm text-ink-muted mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-brand hover:text-brand-dim font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
