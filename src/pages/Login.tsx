import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import { TextField } from '../components/ui/Field';
import { DEMO, isAuthenticated, login, usingDemoPassword } from '../lib/auth';
import { useToast } from '../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

  if (isAuthenticated()) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next = {
      username: username.trim() ? undefined : 'Enter your username.',
      password: password ? undefined : 'Enter your password.',
    };
    setErrors(next);
    if (next.username || next.password) return;

    setLoading(true);
    const ok = await login(username, password);
    setLoading(false);
    if (!ok) {
      setErrors({ password: 'Incorrect username or password.' });
      return;
    }
    toast.success('Welcome back', 'You are now signed in.');
    navigate((location.state as { from?: string } | null)?.from ?? '/dashboard', { replace: true });
  };

  return (
    <AuthLayout title="Login as Admin" showReturn={false}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <TextField
          label="Username"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your username"
          error={errors.username}
          autoFocus
        />
        <div className="relative">
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            error={errors.password}
            className="[&_input]:pr-12"
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute right-3 top-[34px] rounded p-1 text-muted-foreground hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>

        <Link to="/forgot-password" className="inline-block text-sm text-foreground/80 underline hover:text-brand">
          Forgot password?
        </Link>

        <button type="submit" disabled={loading} className={cn(buttonVariants(), 'w-full py-3.5 text-base')}>
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" /> Logging in…
            </>
          ) : (
            'Log in'
          )}
        </button>

        {usingDemoPassword() && (
          <p className="rounded-lg bg-accent px-3 py-2 text-center text-xs text-muted-foreground">
            Demo account: <b>{DEMO.username}</b> / <b>{DEMO.password}</b>
          </p>
        )}
      </form>
    </AuthLayout>
  );
}
