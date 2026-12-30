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
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export default function LoginPage() {
  const navigate = useNavigate()
  const setAuth  = useAuthStore(s => s.setAuth)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setAuth(data.token, { email: data.email, fullName: data.fullName })
      toast.success(`Welcome back, ${data.fullName.split(' ')[0]}!`)
      navigate('/documents')
    },
    onError: (err) => {
      toast.error(err.response?.data?.error ?? 'Login failed')
    },
  })

  return (
    <div className="min-h-dvh flex items-center justify-center bg-surface px-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm animate-slide-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-brand/20 flex items-center justify-center mb-4 shadow-brand">
            <BookOpen size={22} className="text-brand" />
          </div>
          <h1 className="text-2xl font-semibold text-ink">Welcome back</h1>
          <p className="text-sm text-ink-muted mt-1">Sign in to your account</p>
        </div>

        {/* Form */}
        <div className="card p-6 flex flex-col gap-5">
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
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          <Button
            loading={mutation.isPending}
            onClick={handleSubmit(d => mutation.mutate(d))}
            className="w-full mt-1"
          >
            Sign in
          </Button>
        </div>

        <p className="text-center text-sm text-ink-muted mt-5">
          No account?{' '}
          <Link to="/register" className="text-brand hover:text-brand-dim font-medium transition-colors">
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}
