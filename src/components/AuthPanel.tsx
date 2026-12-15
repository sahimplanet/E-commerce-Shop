import { useState } from 'react';
import {
  auth,
  createUserWithEmailAndPassword,
  googleProvider,
  mapFirebaseUserToProfile,
  metaProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from '../lib/firebase';
import { syncUserProfile } from '../lib/storeService';
import { EMOJI_AVATARS, type User } from '../types';
import { validateAuthForm } from '../utils/storeLogic';

interface AuthPanelProps {
  onSuccess: (user: User) => void;
  heading?: string;
  subheading?: string;
}

function getFriendlyFirebaseAuthError(err: unknown, providerLabel: string): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: string }).code)
      : '';

  if (code === 'auth/operation-not-allowed') {
    return `${providerLabel} sign-in is not enabled in Firebase Authentication yet. Open Firebase Console -> Authentication -> Sign-in method to enable ${providerLabel}.`;
  }
  if (code === 'auth/popup-blocked') {
    return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Sign-in window was closed before completing.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not yet allowlisted under Firebase Console -> Authentication -> Settings -> Authorized domains.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  return err instanceof Error ? err.message : 'Unable to sign in. Please try again.';
}

export function AuthPanel({
  onSuccess,
  heading = 'Sign in to Kanso Goods',
  subheading = 'Choose Continue with Google, Email and password, or Continue with Meta.',
}: AuthPanelProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarEmoji, setAvatarEmoji] = useState<string>(EMOJI_AVATARS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'google' | 'meta' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setOauthLoading('google');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const baseUser = mapFirebaseUserToProfile(result.user);
      const synced = await syncUserProfile(baseUser);
      onSuccess(synced);
    } catch (err) {
      setError(getFriendlyFirebaseAuthError(err, 'Google'));
    } finally {
      setOauthLoading(null);
    }
  };

  const handleMetaSignIn = async () => {
    setError(null);
    setOauthLoading('meta');
    try {
      const result = await signInWithPopup(auth, metaProvider);
      const baseUser = mapFirebaseUserToProfile(result.user, '🧭');
      const synced = await syncUserProfile(baseUser);
      onSuccess(synced);
    } catch (err) {
      setError(getFriendlyFirebaseAuthError(err, 'Meta (Facebook)'));
    } finally {
      setOauthLoading(null);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationError = validateAuthForm(mode, { name, email, password });
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const credential = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        await updateProfile(credential.user, {
          displayName: name.trim(),
        });
        const baseUser = mapFirebaseUserToProfile(credential.user, avatarEmoji);
        baseUser.name = name.trim();
        const synced = await syncUserProfile(baseUser, avatarEmoji);
        onSuccess(synced);
      } else {
        const credential = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password,
        );
        const baseUser = mapFirebaseUserToProfile(credential.user);
        const synced = await syncUserProfile(baseUser);
        onSuccess(synced);
      }
    } catch (err) {
      setError(getFriendlyFirebaseAuthError(err, 'Email/Password'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white border border-[#E4E1DA] rounded-lg p-6 sm:p-8 max-w-md w-full">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-medium text-[#171715] tracking-tight">
          {heading}
        </h2>
        <p className="mt-1.5 text-sm text-[#575651] leading-relaxed">{subheading}</p>
      </div>

      {/* Requested Sign-In Providers: Continue with Google & Continue with Meta */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={oauthLoading !== null || submitting}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-md border border-[#D4D0C7] bg-white text-[#171715] text-sm font-medium hover:bg-[#F9F8F6] transition-colors min-h-[44px] cursor-pointer disabled:opacity-60"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>
            {oauthLoading === 'google' ? 'Connecting to Google...' : 'Continue with Google'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleMetaSignIn}
          disabled={oauthLoading !== null || submitting}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-md border border-[#D4D0C7] bg-white text-[#171715] text-sm font-medium hover:bg-[#F9F8F6] transition-colors min-h-[44px] cursor-pointer disabled:opacity-60"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M6.897 4C4.27 4 2 6.84 2 11.45c0 4.02 1.88 6.55 4.55 6.55 2.02 0 3.37-1.26 5.45-4.8 2.08 3.54 3.43 4.8 5.45 4.8C20.12 18 22 15.47 22 11.45 22 6.84 19.73 4 17.103 4c-2.06 0-3.43 1.44-5.103 4.18C10.327 5.44 8.957 4 6.897 4Z"
              stroke="#0866FF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>
            {oauthLoading === 'meta' ? 'Connecting to Meta...' : 'Continue with Meta'}
          </span>
        </button>
      </div>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E4E1DA]" />
        <span className="text-xs text-[#73716A]">or use email and password</span>
        <div className="h-px flex-1 bg-[#E4E1DA]" />
      </div>

      {/* Email & Password Mode Switcher */}
      <div
        role="tablist"
        aria-label="Email authentication mode"
        className="grid grid-cols-2 gap-1 p-1 bg-[#F2F0EC] rounded-md mb-4"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signin'}
          onClick={() => {
            setMode('signin');
            setError(null);
          }}
          className={`py-2 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'signin'
              ? 'bg-white text-[#171715] border border-[#E4E1DA]'
              : 'text-[#575651] hover:text-[#171715]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'signup'}
          onClick={() => {
            setMode('signup');
            setError(null);
          }}
          className={`py-2 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
            mode === 'signup'
              ? 'bg-white text-[#171715] border border-[#E4E1DA]'
              : 'text-[#575651] hover:text-[#171715]'
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleEmailSubmit} className="space-y-4" noValidate>
        {mode === 'signup' && (
          <>
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-medium text-[#171715] mb-1.5"
              >
                Full name
              </label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md text-[#171715] placeholder:text-[#96938A] focus:outline-none focus:border-[#171715]"
              />
            </div>

            <div>
              <span className="block text-xs font-medium text-[#171715] mb-1.5">
                Choose your emoji avatar
              </span>
              <div className="grid grid-cols-6 gap-1.5">
                {EMOJI_AVATARS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setAvatarEmoji(emoji)}
                    aria-label={`Select avatar ${emoji}`}
                    aria-pressed={avatarEmoji === emoji}
                    className={`h-10 rounded-md text-lg flex items-center justify-center border transition-colors cursor-pointer ${
                      avatarEmoji === emoji
                        ? 'border-[#171715] bg-[#F2F0EC]'
                        : 'border-[#E4E1DA] bg-white hover:bg-[#F9F8F6]'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-medium text-[#171715] mb-1.5"
          >
            Email address
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md text-[#171715] placeholder:text-[#96938A] focus:outline-none focus:border-[#171715]"
          />
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-medium text-[#171715] mb-1.5"
          >
            Password
          </label>
          <input
            id="auth-password"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D4D0C7] rounded-md text-[#171715] placeholder:text-[#96938A] focus:outline-none focus:border-[#171715]"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="text-xs font-medium text-[#9E2A2B] bg-[#FDF4F4] border border-[#E8C5C5] rounded-md px-3 py-2.5 space-y-1"
          >
            <p>{error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full px-4 py-2.5 rounded-md bg-[#171715] text-[#F9F8F6] text-sm font-medium hover:bg-[#2E2E2A] transition-colors min-h-[44px] cursor-pointer disabled:opacity-60"
        >
          {submitting
            ? mode === 'signup'
              ? 'Creating account...'
              : 'Signing in...'
            : mode === 'signup'
              ? 'Create Account with Email'
              : 'Sign In with Email'}
        </button>
      </form>
    </div>
  );
}
