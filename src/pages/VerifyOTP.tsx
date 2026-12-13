import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import { Otp } from '../components/ui/bencho/Otp';
import { issueOtp, verifyOtp } from '../lib/auth';
import { useToast } from '../lib/toast';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const toast = useToast();
  const [attempt, setAttempt] = useState(0);
  const sent = useRef(-1);

  useEffect(() => {
    if (sent.current === attempt) return; // StrictMode double-run guard
    sent.current = attempt;
    // demo mode: no mail server, so the code is shown in a notification instead of emailed
    toast.info(`Your code is ${issueOtp()}`, 'Demo mode — in production this is emailed. Expires in 5 minutes.');
  }, [attempt, toast]);

  return (
    <AuthLayout title="Verify Code" description="Enter the 6-digit code we sent to the admin email.">
      <div className="flex justify-center">
        <Otp
          key={attempt}
          length={6}
          verify={(code) => {
            const ok = verifyOtp(code);
            if (!ok) toast.error('Incorrect or expired code', 'Check the code and try again, or resend a new one.');
            return ok;
          }}
          onVerified={() => navigate('/create-new-password', { replace: true })}
        />
      </div>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Didn't get it?{' '}
        <button type="button" onClick={() => setAttempt((a) => a + 1)} className="font-semibold text-brand underline hover:text-brand-dark">
          Resend code
        </button>
      </p>
    </AuthLayout>
  );
}
