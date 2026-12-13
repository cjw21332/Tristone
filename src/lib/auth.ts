// shortcut: single admin account checked in the browser. This gates the UI only — it is not real
// security. Move to server-side auth (e.g. Supabase Auth) before storing anything sensitive.

const CRED_KEY = 'tristone:admin';
const SESSION_KEY = 'tristone:session';
const OTP_KEY = 'tristone:otp';
const RESET_KEY = 'tristone:reset';
const CHANGED_KEY = 'tristone:pw-changed';

export const DEMO = {
  username: 'admin',
  password: 'Tristone@2025',
  question: 'What city is the Tri-Stone head office in?',
  answer: 'manila',
};

interface Credentials {
  username: string;
  passwordHash: string;
  question: string;
  answerHash: string;
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

const normalize = (s: string) => s.trim().toLowerCase();

async function getCredentials(): Promise<Credentials> {
  const raw = localStorage.getItem(CRED_KEY);
  if (raw) return JSON.parse(raw) as Credentials;
  const seeded: Credentials = {
    username: DEMO.username,
    passwordHash: await sha256(DEMO.password),
    question: DEMO.question,
    answerHash: await sha256(normalize(DEMO.answer)),
  };
  localStorage.setItem(CRED_KEY, JSON.stringify(seeded));
  return seeded;
}

export async function login(username: string, password: string) {
  const c = await getCredentials();
  const ok = normalize(username) === normalize(c.username) && (await sha256(password)) === c.passwordHash;
  if (ok) sessionStorage.setItem(SESSION_KEY, c.username);
  return ok;
}

export const logout = () => sessionStorage.removeItem(SESSION_KEY);
export const isAuthenticated = () => !!sessionStorage.getItem(SESSION_KEY);
export const currentUser = () => sessionStorage.getItem(SESSION_KEY) ?? '';

export async function getSecurityQuestion() {
  return (await getCredentials()).question;
}

export async function checkSecurityAnswer(answer: string) {
  const ok = (await sha256(normalize(answer))) === (await getCredentials()).answerHash;
  if (ok) sessionStorage.setItem(RESET_KEY, '1');
  return ok;
}

/** No mail server: the code is returned so the UI can show it (demo mode). */
export function issueOtp() {
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
  sessionStorage.setItem(OTP_KEY, JSON.stringify({ code, expires: Date.now() + 5 * 60_000 }));
  return code;
}

export function verifyOtp(code: string) {
  const raw = sessionStorage.getItem(OTP_KEY);
  if (!raw) return false;
  const { code: expected, expires } = JSON.parse(raw) as { code: string; expires: number };
  const ok = code === expected && Date.now() < expires;
  if (ok) {
    sessionStorage.removeItem(OTP_KEY);
    sessionStorage.setItem(RESET_KEY, '1');
  }
  return ok;
}

/** True until the seeded demo password has been changed — controls the login hint. */
export const usingDemoPassword = () => !localStorage.getItem(CHANGED_KEY);

export const canResetPassword = () => sessionStorage.getItem(RESET_KEY) === '1';

export async function setNewPassword(password: string) {
  if (!canResetPassword()) throw new Error('Password reset not verified');
  const c = await getCredentials();
  localStorage.setItem(CRED_KEY, JSON.stringify({ ...c, passwordHash: await sha256(password) }));
  localStorage.setItem(CHANGED_KEY, '1');
  sessionStorage.removeItem(RESET_KEY);
}

export async function changePassword(current: string, next: string) {
  const c = await getCredentials();
  if ((await sha256(current)) !== c.passwordHash) return false;
  localStorage.setItem(CRED_KEY, JSON.stringify({ ...c, passwordHash: await sha256(next) }));
  localStorage.setItem(CHANGED_KEY, '1');
  return true;
}

export async function changeSecurityQuestion(currentPassword: string, question: string, answer: string) {
  const c = await getCredentials();
  if ((await sha256(currentPassword)) !== c.passwordHash) return false;
  localStorage.setItem(CRED_KEY, JSON.stringify({ ...c, question: question.trim(), answerHash: await sha256(normalize(answer)) }));
  return true;
}

export const PASSWORD_RULES: { test: (p: string) => boolean; text: string }[] = [
  { test: (p) => p.length >= 8, text: 'At least 8 characters' },
  { test: (p) => /[A-Z]/.test(p), text: 'One uppercase letter' },
  { test: (p) => /[a-z]/.test(p), text: 'One lowercase letter' },
  { test: (p) => /\d/.test(p), text: 'One number' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), text: 'One special character' },
];
