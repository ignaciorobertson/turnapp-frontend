import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { authService } from '@/services';
import { useAuth } from '@/store/AuthContext';
import { Button, Input, Alert, Card } from '@/components/ui';
import { Clock } from 'lucide-react';

function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-4)' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', background: 'var(--color-accent)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 'var(--space-3)' }}>
            <Clock size={24} color="white" />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', marginBottom: 4 }}>{title}</h1>
          {subtitle && <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{subtitle}</p>}
        </div>
        <Card style={{ padding: 'var(--space-6)' }}>
          {children}
        </Card>
      </div>
    </div>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Requerido'),
});

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: z.infer<typeof loginSchema>) => {
    try {
      setError('');
      const res = await authService.login(data);
      login(res.accessToken, res.user);
      navigate(res.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
    } catch (e: any) {
      setError(e.response?.data?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <AuthShell title="Bienvenido" subtitle="Ingresá a tu cuenta para continuar">
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {error && <Alert type="error" message={error} />}
        <Input label="Email" type="email" placeholder="tu@email.com" error={errors.email?.message} {...register('email')} />
        <Input label="Contraseña" type="password" placeholder="••••••••" error={errors.password?.message} {...register('password')} />
        <div style={{ textAlign: 'right', marginTop: -8 }}>
          <Link to="/forgot-password" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-accent)' }}>¿Olvidaste tu contraseña?</Link>
        </div>
        <Button type="submit" loading={isSubmitting} size="lg" style={{ width: '100%', marginTop: 4 }}>
          Iniciar sesión
        </Button>
        <p style={{ textAlign: 'center', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
          ¿No tenés cuenta?{' '}
          <Link to="/register" style={{ color: 'var(--color-accent)', fontWeight: 600 }}>Registrate</Link>
        </p>
      </form>
    </AuthShell>
  );
}

// ─── Register ─────────────────────────────────────────────────────────────────
const registerSchema = z.object({
  firstName: z.string().min(2, 'Mínimo 2 caracteres'),
  lastName:  z.string().min(2, 'Mínimo 2 caracteres'),
  email:     z.string().email('Email inválido'),
  phone:     z.string().optional(),
  password:  z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Debe tener mayúscula, minúscula y número'),
});

export function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: z.infer<typeof registerSchema>) => {
    try {
      setError('');
      const res = await authService.register(data);
      login(res.accessToken, res.user);
      navigate('/dashboard', { replace: true });
    } catch (e: any) {
      setError(e.response?.data?.message || 'Error al registrarse');
    }
  };

  return (
    <AuthShell title="Crear cuenta" subtitle="Completá tus datos para registrarte">
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {error && <Alert type="error" message={error} />}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
          <Input label="Nombre" placeholder="Juan" error={errors.firstName?.message} {...register('firstName')} />
          <Input label="Apellido" placeholder="García" error={errors.lastName?.message} {...register('lastName')} />
        </div>
        <Input label="Email" type="email" placeholder="tu@email.com" error={errors.email?.message} {...register('email')} />
        <Input label="Teléfono" type="tel" placeholder="2615000000" hint="Opcional" {...register('phone')} />
        <Input label="Contraseña" type="password" placeholder="Mínimo 8 caracteres" error={errors.password?.message} hint="Debe tener mayúscula, minúscula y número" {...register('password')} />
        <Button type="submit" loading={isSubmitting} size="lg" style={{ width: '100%', marginTop: 4 }}>
          Crear cuenta
        </Button>
        <p style={{ textAlign: 'center', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          ¿Ya tenés cuenta?{' '}
          <Link to="/login" style={{ color: 'var(--color-accent)', fontWeight: 600 }}>Iniciá sesión</Link>
        </p>
      </form>
    </AuthShell>
  );
}

// ─── Forgot Password ──────────────────────────────────────────────────────────
export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(z.object({ email: z.string().email() })),
  });

  const onSubmit = async ({ email }: { email: string }) => {
    try {
      setError('');
      await authService.forgotPassword(email);
      setSent(true);
    } catch {
      setError('Error al procesar la solicitud');
    }
  };

  return (
    <AuthShell title="Recuperar contraseña" subtitle="Ingresá tu email y te enviaremos un enlace">
      {sent ? (
        <Alert type="success" message="Si el email existe en nuestro sistema, recibirás un enlace para restablecer tu contraseña." />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {error && <Alert type="error" message={error} />}
          <Input label="Email" type="email" placeholder="tu@email.com" error={errors.email?.message} {...register('email')} />
          <Button type="submit" loading={isSubmitting} size="lg" style={{ width: '100%' }}>Enviar enlace</Button>
          <p style={{ textAlign: 'center', fontSize: 'var(--text-sm)' }}>
            <Link to="/login" style={{ color: 'var(--color-accent)' }}>Volver al login</Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}

// ─── Reset Password ───────────────────────────────────────────────────────────
const resetSchema = z.object({
  newPassword: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Debe tener mayúscula, minúscula y número'),
});

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const token = searchParams.get('token') || '';
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async ({ newPassword }: { newPassword: string }) => {
    try {
      setError('');
      await authService.resetPassword(token, newPassword);
      navigate('/login?reset=ok');
    } catch (e: any) {
      setError(e.response?.data?.message || 'Token inválido o expirado');
    }
  };

  return (
    <AuthShell title="Nueva contraseña" subtitle="Elegí una contraseña segura">
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        {error && <Alert type="error" message={error} />}
        <Input label="Nueva contraseña" type="password" placeholder="Mínimo 8 caracteres" error={errors.newPassword?.message} hint="Debe tener mayúscula, minúscula y número" {...register('newPassword')} />
        <Button type="submit" loading={isSubmitting} size="lg" style={{ width: '100%' }}>Guardar contraseña</Button>
      </form>
    </AuthShell>
  );
}
