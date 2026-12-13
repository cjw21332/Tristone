import { Link } from 'react-router-dom';
import { KeyRound, ShieldQuestion } from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

export default function ForgotPassword() {
  return (
    <AuthLayout title="Forgot Password" description="Choose how you want to verify it's you.">
      <div className="grid gap-3">
        <Link to="/verify-otp" className={cn(buttonVariants(), 'w-full py-3.5 text-base')}>
          <KeyRound className="h-5 w-5" /> Send one-time code
        </Link>
        <Link to="/security-question" className={cn(buttonVariants({ variant: 'outline' }), 'w-full py-3.5 text-base')}>
          <ShieldQuestion className="h-5 w-5" /> Answer security question
        </Link>
      </div>
    </AuthLayout>
  );
}
