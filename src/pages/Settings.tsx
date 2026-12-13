import { useRef, useState, type FormEvent } from 'react';
import { Building2, Database, Download, KeyRound, RotateCcw, ShieldQuestion, Upload } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { SelectField, TextField } from '@/components/ui/Field';
import { Button } from '@/components/ui/shadcn/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/shadcn/card';
import { changePassword, changeSecurityQuestion, PASSWORD_RULES } from '@/lib/auth';
import { DATA_KEYS, useSettings, type Settings as SettingsT } from '@/lib/models';
import { replaceAll, snapshot } from '@/lib/store';
import { todayISO } from '@/lib/dates';
import { useToast } from '@/lib/toast';

const CURRENCIES = ['USD', 'PHP', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD', 'AED', 'INR', 'JPY'];

function Section({ icon: Icon, title, description, children }: { icon: typeof Building2; title: string; description: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="h-4 w-4 text-primary" /> {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function Company() {
  const toast = useToast();
  const { settings, save } = useSettings();
  const [name, setName] = useState(settings.companyName);
  const [error, setError] = useState<string>();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError('Company name is required.');
    save({ companyName: name.trim() });
    toast.success('Company details saved');
  };
  return (
    <Section icon={Building2} title="Company & display" description="Used on payslips, reports and the sidebar.">
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <TextField label="Company name" value={name} onChange={(e) => { setName(e.target.value); setError(undefined); }} error={error} className="sm:col-span-2" maxLength={80} />
        <SelectField label="Currency" value={settings.currency} onChange={(e) => { save({ currency: e.target.value }); toast.success(`Currency set to ${e.target.value}`); }}>
          {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
        </SelectField>
        <SelectField label="Theme" value={settings.theme} onChange={(e) => save({ theme: e.target.value as SettingsT['theme'] })}>
          <option value="system">Match system</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </SelectField>
        <div className="sm:col-span-2">
          <Button type="submit">Save company name</Button>
        </div>
      </form>
    </Section>
  );
}

function Password() {
  const toast = useToast();
  const [f, setF] = useState({ current: '', next: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = {
      current: f.current ? undefined : 'Enter your current password.',
      next: PASSWORD_RULES.every((r) => r.test(f.next)) ? undefined : `Needs: ${PASSWORD_RULES.filter((r) => !r.test(f.next)).map((r) => r.text.toLowerCase()).join(', ')}.`,
      confirm: f.confirm === f.next ? undefined : 'Passwords do not match.',
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    if (!(await changePassword(f.current, f.next))) return setErrors({ current: 'Current password is incorrect.' });
    setF({ current: '', next: '', confirm: '' });
    toast.success('Password changed');
  };
  const field = (k: keyof typeof f, label: string, ac: string) => (
    <TextField label={label} type="password" autoComplete={ac} value={f[k]} onChange={(e) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); }} error={errors[k]} />
  );
  return (
    <Section icon={KeyRound} title="Change password" description="At least 8 characters with upper and lower case, a number and a symbol.">
      <form onSubmit={submit} noValidate className="space-y-4">
        {field('current', 'Current password', 'current-password')}
        {field('next', 'New password', 'new-password')}
        {field('confirm', 'Confirm new password', 'new-password')}
        <Button type="submit">Update password</Button>
      </form>
    </Section>
  );
}

function Security() {
  const toast = useToast();
  const [f, setF] = useState({ password: '', question: '', answer: '' });
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = {
      password: f.password ? undefined : 'Enter your current password.',
      question: f.question.trim().length >= 8 ? undefined : 'Write a question of at least 8 characters.',
      answer: f.answer.trim().length >= 2 ? undefined : 'Enter an answer.',
    };
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    if (!(await changeSecurityQuestion(f.password, f.question, f.answer))) return setErrors({ password: 'Current password is incorrect.' });
    setF({ password: '', question: '', answer: '' });
    toast.success('Security question updated');
  };
  return (
    <Section icon={ShieldQuestion} title="Security question" description="Used to recover access if you forget your password.">
      <form onSubmit={submit} noValidate className="space-y-4">
        <TextField label="Question" value={f.question} onChange={(e) => setF({ ...f, question: e.target.value })} error={errors.question} maxLength={120} placeholder="e.g. Name of our first project site?" />
        <TextField label="Answer" value={f.answer} onChange={(e) => setF({ ...f, answer: e.target.value })} error={errors.answer} maxLength={80} hint="Not case-sensitive." />
        <TextField label="Current password" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} />
        <Button type="submit">Save question</Button>
      </form>
    </Section>
  );
}

function Data() {
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Record<string, unknown[]> | null>(null);
  const [resetting, setResetting] = useState(false);

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify({ app: 'tristone', version: 1, exportedAt: new Date().toISOString(), data: snapshot(DATA_KEYS) }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tristone-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast.success('Backup downloaded');
  };

  const readBackup = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const data = parsed?.data;
      if (parsed?.app !== 'tristone' || typeof data !== 'object' || !DATA_KEYS.some((k) => Array.isArray(data[k]))) throw new Error('Not a Tri-Stone backup file.');
      const bad = DATA_KEYS.filter((k) => k in data && !Array.isArray(data[k]));
      if (bad.length) throw new Error(`Invalid sections: ${bad.join(', ')}`);
      setPending(data);
    } catch (e) {
      toast.error('Could not read backup', (e as Error).message);
    }
    if (input.current) input.current.value = '';
  };

  return (
    <Section icon={Database} title="Data & backup" description="Everything is stored in this browser. Download a backup regularly, especially before clearing browser data.">
      <div className="flex flex-wrap gap-2">
        <Button onClick={exportBackup}>
          <Download className="h-4 w-4" /> Download backup
        </Button>
        <Button variant="outline" onClick={() => input.current?.click()}>
          <Upload className="h-4 w-4" /> Restore from backup
        </Button>
        <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setResetting(true)}>
          <RotateCcw className="h-4 w-4" /> Reset to demo data
        </Button>
        <input ref={input} type="file" accept="application/json,.json" hidden onChange={(e) => readBackup(e.target.files?.[0])} />
      </div>
      <ConfirmDialog
        open={!!pending}
        title="Restore this backup?"
        message={`These sections will be replaced with the backup: ${pending ? DATA_KEYS.filter((k) => pending[k]).map((k) => `${k} (${pending[k].length})`).join(', ') : ''}. Sections not in the backup are kept.`}
        confirmLabel="Replace data"
        onConfirm={() => {
          try {
            replaceAll(DATA_KEYS, pending ?? {});
            toast.success('Backup restored');
          } catch (e) {
            toast.error('Restore failed', (e as Error).message);
          }
          setPending(null);
        }}
        onCancel={() => setPending(null)}
      />
      <ConfirmDialog
        open={resetting}
        title="Reset to demo data?"
        message="All projects, entries, files, expenses, employees, payroll history, inventory and settings in this browser will be replaced with the demo data. Download a backup first if you need it. Your login is kept."
        confirmLabel="Reset data"
        onConfirm={() => {
          try {
            replaceAll(DATA_KEYS);
            toast.success('Demo data restored');
          } catch (e) {
            toast.error('Reset failed', (e as Error).message);
          }
          setResetting(false);
        }}
        onCancel={() => setResetting(false)}
      />
    </Section>
  );
}

export default function Settings() {
  return (
    <AppShell title="Settings" subtitle="Company, security and data">
      <div className="grid gap-6 lg:grid-cols-2">
        <Company />
        <Data />
        <Password />
        <Security />
      </div>
    </AppShell>
  );
}
