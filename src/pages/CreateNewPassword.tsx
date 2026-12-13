import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import { TextField } from '../components/ui/Field';
import { canResetPassword, PASSWORD_RULES, setNewPassword } from '../lib/auth';
import { useToast } from '../lib/toast';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

export default function CreateNewPassword() {
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});

  if (!canResetPassword()) return <Navigate to="/forgot-password" replace />;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next = {
      password: PASSWORD_RULES.every((r) => r.test(password)) ? undefined : 'Password does not meet all requirements.',
      confirm: confirm === password ? undefined : 'Passwords do not match.',
    };
    setErrors(next);
    if (next.password || next.confirm) return;
    await setNewPassword(password);
    toast.success('Password updated', 'Log in with your new password.');
    navigate('/', { replace: true });
  };

  return (
    <AuthLayout title="Create New Password" description="Choose a strong password you haven't used before.">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          autoFocus
        />
        <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2" aria-label="Password requirements">
          {PASSWORD_RULES.map((r) => {
            const met = r.test(password);
            return (
              <li key={r.text} className={`flex items-center gap-1.5 text-xs ${met ? 'text-success' : 'text-muted-foreground'}`}>
                {met ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />} {r.text}
              </li>
            );
          })}
        </ul>
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <button type="submit" className={cn(buttonVariants(), 'w-full py-3.5 text-base')}>
          Save password
        </button>
      </form>
    </AuthLayout>
  );
}
