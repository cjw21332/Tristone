import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/shadcn/card';

interface AuthLayoutProps {
  title: string;
  description?: ReactNode;
  children: ReactNode;
  showReturn?: boolean;
}

/** Shared frame for login and password-recovery screens. */
export default function AuthLayout({ title, description, children, showReturn = true }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-[url('/bg.jpg')] bg-cover bg-center" aria-hidden="true" />
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" aria-hidden="true" />

      <div className="relative z-10 flex w-full max-w-md flex-col items-center px-4 py-10">
        <img src="/brand/logo-login.png" alt="TRI-STONE Construction Services" className="mb-8 h-20 w-auto animate-fadeIn drop-shadow-2xl sm:h-24" />

        <Card className="w-full animate-slideUp p-7 shadow-2xl sm:p-9">
          <h1 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
          {description && <p className="mt-2 text-center text-sm text-muted-foreground">{description}</p>}
          <div className="mt-7">{children}</div>
          {showReturn && (
            <p className="mt-6 text-center">
              <Link to="/" className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-primary">
                Return to log in
              </Link>
            </p>
          )}
        </Card>

        <p className="mt-8 text-center text-sm text-white/90 drop-shadow">Tri-Stone Construction Services · All rights reserved</p>
      </div>
    </div>
  );
}
