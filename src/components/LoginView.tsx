import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

type AuthMode = 'signin' | 'signup' | 'forgot' | 'sso' | 'authenticated';
type InfoTopic = 'privacy' | 'terms' | 'help' | null;

interface SessionUser {
  name: string;
  email: string;
  method: string;
  remembered: boolean;
}

interface LoginViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginView({ isDark, onToggleTheme }: LoginViewProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ssoDomain, setSsoDomain] = useState('');
  const [rememberDevice, setRememberDevice] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    ssoDomain?: string;
  }>({});
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [infoTopic, setInfoTopic] = useState<InfoTopic>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const clearErrors = () => {
    setErrorMsg(null);
    setFieldErrors({});
  };

  const switchMode = (nextMode: AuthMode) => {
    clearErrors();
    setShowPassword(false);
    setResetSent(false);
    setMode(nextMode);
  };

  const handlePasswordKeyEvent = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    const errors: typeof fieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Enter your work email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address (for example, name@studio.com).';
    }

    if (!password) {
      errors.password = 'Enter your password.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      const inferredName = trimmedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

      setSessionUser({
        name: inferredName || 'Workspace Member',
        email: trimmedEmail,
        method: 'Email & Password',
        remembered: rememberDevice,
      });
      setMode('authenticated');
    }, 450);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    const errors: typeof fieldErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.name = 'Enter your full name.';
    }
    if (!trimmedEmail) {
      errors.email = 'Enter your work email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Create a password.';
    } else if (password.length < 8 || !/\d/.test(password)) {
      errors.password = 'Use at least 8 characters including a number.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSessionUser({
        name: trimmedName,
        email: trimmedEmail,
        method: 'New Account Registration',
        remembered: rememberDevice,
      });
      setMode('authenticated');
    }, 450);
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setFieldErrors({ email: 'Enter the email address associated with your account.' });
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setResetSent(true);
      setResendCooldown(30);
    }, 400);
  };

  const handleSsoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearErrors();

    const cleanedDomain = ssoDomain.trim().toLowerCase().replace(/^https?:\/\//, '');
    if (!cleanedDomain || !cleanedDomain.includes('.')) {
      setFieldErrors({ ssoDomain: 'Enter your organization domain (for example, studio.dk).' });
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSessionUser({
        name: 'Studio Member',
        email: `member@${cleanedDomain}`,
        method: `SAML SSO (${cleanedDomain})`,
        remembered: true,
      });
      setMode('authenticated');
    }, 450);
  };

  const handleGoogleContinue = () => {
    clearErrors();
    setIsSubmitting(true);
    window.setTimeout(() => {
      setIsSubmitting(false);
      setSessionUser({
        name: 'Claire Bennett',
        email: email.trim() && EMAIL_PATTERN.test(email.trim()) ? email.trim() : 'claire@alderstudio.co',
        method: 'Google Workspace OAuth',
        remembered: true,
      });
      setMode('authenticated');
    }, 400);
  };

  const handleSignOut = () => {
    setSessionUser(null);
    setPassword('');
    clearErrors();
    setMode('signin');
  };

  const hasMinLength = password.length >= 8;
  const hasNumber = /\d/.test(password);

  return (
    <div className="flex min-h-screen flex-col justify-between px-6 py-6 sm:px-10 lg:px-14 lg:py-8">
      {/* Top Row */}
      <header className="flex items-center justify-between gap-4">
        <BrandMark />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setInfoTopic('help')}
            className="inline-flex min-h-[40px] items-center px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Support
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light appearance' : 'Switch to dark appearance'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Main Centered Form Container */}
      <main className="mx-auto my-10 w-full max-w-[400px]">
        {mode === 'signin' && (
          <div>
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                Sign in to Alder
              </h1>
              <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                Enter your studio credentials to access active projects and specifications.
              </p>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSignIn} noValidate className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="signin-email"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Work email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  />
                  <input
                    id="signin-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="name@studio.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'signin-email-error' : undefined}
                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                      fieldErrors.email
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p
                    id="signin-email-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="signin-password"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  />
                  <input
                    id="signin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onKeyUp={handlePasswordKeyEvent}
                    onKeyDown={handlePasswordKeyEvent}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder="Enter your password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'signin-password-error' : undefined}
                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-11 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                      fieldErrors.password
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p
                    id="signin-password-error"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.password}</span>
                  </p>
                )}
                {capsLockOn && !fieldErrors.password && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>Caps Lock is on</span>
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-blue-600 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <span>Keep me signed in for 14 days</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 active:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Or continue with
              </span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleGoogleContinue}
                disabled={isSubmitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Google</span>
              </button>

              <button
                type="button"
                onClick={() => switchMode('sso')}
                disabled={isSubmitting}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <Building2 className="h-4 w-4 shrink-0 text-slate-600 dark:text-slate-400" />
                <span>SSO</span>
              </button>
            </div>

            <p className="mt-7 text-center text-sm text-slate-600 dark:text-slate-400">
              New to Alder?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-900 dark:text-slate-100 dark:decoration-slate-700 dark:hover:decoration-slate-100 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Create an account
              </button>
            </p>
          </div>
        )}

        {mode === 'signup' && (
          <div>
            <div className="space-y-2">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                Create your workspace account
              </h1>
              <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                Set up your studio profile to collaborate on drawings, specifications, and reviews.
              </p>
            </div>

            <form onSubmit={handleSignUp} noValidate className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Full name
                </label>
                <div className="relative mt-1.5">
                  <User
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (fieldErrors.name) {
                        setFieldErrors((prev) => ({ ...prev, name: undefined }));
                      }
                    }}
                    placeholder="Claire Bennett"
                    aria-invalid={Boolean(fieldErrors.name)}
                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                      fieldErrors.name
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                </div>
                {fieldErrors.name && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Work email
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  />
                  <input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({ ...prev, email: undefined }));
                      }
                    }}
                    placeholder="name@studio.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                      fieldErrors.email
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.email}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  />
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                      }
                    }}
                    placeholder="Create a strong password"
                    aria-invalid={Boolean(fieldErrors.password)}
                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-11 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                      fieldErrors.password
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 transition-colors hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <div className="mt-2.5 flex items-center gap-4 text-xs">
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      hasMinLength
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>8+ characters</span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 ${
                      hasNumber
                        ? 'font-medium text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Includes a number</span>
                  </span>
                </div>

                {fieldErrors.password && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.password}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Creating account</span>
                  </>
                ) : (
                  <>
                    <span>Create account</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-7 text-center text-sm text-slate-600 dark:text-slate-400">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('signin')}
                className="font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition-colors hover:decoration-slate-900 dark:text-slate-100 dark:decoration-slate-700 dark:hover:decoration-slate-100 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Sign in
              </button>
            </p>
          </div>
        )}

        {mode === 'forgot' && (
          <div>
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="mb-6 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to sign in</span>
            </button>

            {!resetSent ? (
              <>
                <div className="space-y-2">
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                    Reset your password
                  </h1>
                  <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                    Enter your work email and we will send a single-use link to choose a new password.
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} noValidate className="mt-7 space-y-5">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                    >
                      Work email
                    </label>
                    <div className="relative mt-1.5">
                      <Mail
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                      />
                      <input
                        id="reset-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) {
                            setFieldErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        placeholder="name@studio.com"
                        className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                          fieldErrors.email
                            ? 'border-red-500 dark:border-red-500'
                            : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                        }`}
                      />
                    </div>
                    {fieldErrors.email && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{fieldErrors.email}</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending link</span>
                      </>
                    ) : (
                      <span>Send reset link</span>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div className="space-y-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                    Check your inbox
                  </h1>
                  <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                    We sent password reset instructions to{' '}
                    <span className="font-medium text-slate-900 dark:text-slate-100">{email}</span>.
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-2">
                  <button
                    type="button"
                    disabled={resendCooldown > 0}
                    onClick={() => setResendCooldown(30)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    {resendCooldown > 0
                      ? `Resend email in ${resendCooldown}s`
                      : 'Resend reset email'}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchMode('signin')}
                    className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    Return to sign in
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {mode === 'sso' && (
          <div>
            <button
              type="button"
              onClick={() => switchMode('signin')}
              className="mb-6 inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to sign in</span>
            </button>

            <div className="space-y-2">
              <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
                Sign in with SSO
              </h1>
              <p className="text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
                Enter your organization domain to authenticate through your identity provider.
              </p>
            </div>

            <form onSubmit={handleSsoSubmit} noValidate className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="sso-domain"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  Organization domain
                </label>
                <div className="relative mt-1.5">
                  <Building2
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  />
                  <input
                    id="sso-domain"
                    type="text"
                    value={ssoDomain}
                    onChange={(e) => {
                      setSsoDomain(e.target.value);
                      if (fieldErrors.ssoDomain) {
                        setFieldErrors((prev) => ({ ...prev, ssoDomain: undefined }));
                      }
                    }}
                    placeholder="lindholm-arch.dk"
                    className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
                      fieldErrors.ssoDomain
                        ? 'border-red-500 dark:border-red-500'
                        : 'border-slate-300 hover:border-slate-400 dark:border-slate-700 dark:hover:border-slate-600'
                    }`}
                  />
                </div>
                {fieldErrors.ssoDomain && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{fieldErrors.ssoDomain}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:opacity-60 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Connecting provider</span>
                  </>
                ) : (
                  <>
                    <span>Continue with SAML SSO</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {mode === 'authenticated' && sessionUser && (
          <div className="rounded-xl border border-slate-200 bg-white p-7 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Check className="h-5 w-5" />
            </div>

            <div className="mt-5 space-y-1.5">
              <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Signed in as {sessionUser.name}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Your studio session is ready.
              </p>
            </div>

            <dl className="mt-6 divide-y divide-slate-200 border-y border-slate-200 text-sm dark:divide-slate-800 dark:border-slate-800">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500 dark:text-slate-400">Account</dt>
                <dd className="truncate font-medium text-slate-900 dark:text-slate-100">
                  {sessionUser.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500 dark:text-slate-400">Method</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {sessionUser.method}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-500 dark:text-slate-400">Persistence</dt>
                <dd className="font-medium text-slate-900 dark:text-slate-100">
                  {sessionUser.remembered ? '14-day trusted device' : 'Current browser session'}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleSignOut}
              className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Sign out and switch account
            </button>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span>© {new Date().getFullYear()} Alder Systems Inc.</span>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setInfoTopic('privacy')}
            className="transition-colors hover:text-slate-900 dark:hover:text-slate-200 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Privacy
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setInfoTopic('terms')}
            className="transition-colors hover:text-slate-900 dark:hover:text-slate-200 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Terms
          </button>
        </div>
      </footer>

      {/* Accessible Info Dialog for Privacy / Terms / Support */}
      {infoTopic && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
          onClick={() => setInfoTopic(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h2
                id="info-dialog-title"
                className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                {infoTopic === 'privacy' && 'Privacy & Data Protection'}
                {infoTopic === 'terms' && 'Workspace Terms of Service'}
                {infoTopic === 'help' && 'Sign-in Support'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoTopic(null)}
                aria-label="Close dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {infoTopic === 'privacy' &&
                'Studio credentials and project files are encrypted in transit and at rest. Session tokens expire automatically after inactivity or when you sign out.'}
              {infoTopic === 'terms' &&
                'Access to Alder Workspace is governed by your studio organization agreement. Authorized collaborators must maintain individual credentials and never share access tokens.'}
              {infoTopic === 'help' &&
                'If your studio uses corporate Single Sign-On, choose SSO on the sign-in screen and enter your organization domain. Otherwise, use Forgot password to receive a single-use reset link.'}
            </p>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoTopic(null)}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
