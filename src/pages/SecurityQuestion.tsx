import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/layout/AuthLayout';
import { TextField } from '../components/ui/Field';
import { checkSecurityAnswer, DEMO, getSecurityQuestion } from '../lib/auth';
import { buttonVariants } from '@/components/ui/shadcn/button';
import { cn } from '@/lib/utils';

export default function SecurityQuestion() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    getSecurityQuestion().then(setQuestion);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!answer.trim()) return setError('Enter your answer.');
    setChecking(true);
    const ok = await checkSecurityAnswer(answer);
    setChecking(false);
    if (!ok) return setError("That answer doesn't match our records.");
    navigate('/create-new-password', { replace: true });
  };

  return (
    <AuthLayout title="Security Question" description={question || '…'}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <TextField
          label="Your answer"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setError(undefined);
          }}
          placeholder="Type your answer"
          error={error}
          hint={`Demo answer: ${DEMO.answer}`}
          autoFocus
        />
        <button type="submit" disabled={checking} className={cn(buttonVariants(), 'w-full py-3.5 text-base')}>
          Continue
        </button>
      </form>
    </AuthLayout>
  );
}
