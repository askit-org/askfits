'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, X } from 'lucide-react';
import { loginWithGoogleApi } from '@/lib/api';
import { useStore } from '@/store/useStore';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, unknown>
          ) => void;
        };
      };
    };
  }
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
}

export function AuthModal({ open, onClose }: AuthModalProps) {
  const router = useRouter();
  const buttonRef = useRef<HTMLDivElement>(null);
  const setAuth = useStore((s) => s.setAuth);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!open || !googleClientId) return;

    const initGoogle = () => {
      if (!window.google || !buttonRef.current) return;
      buttonRef.current.innerHTML = '';
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (!response.credential) {
            setError('Google sign-in did not return a credential.');
            return;
          }
          setError('');
          setLoading(true);
          try {
            const { token, user } = await loginWithGoogleApi(response.credential);
            setAuth(user, token);
            onClose();
            if (user.role === 'admin') {
              router.push('/admin');
            }
          } catch {
            setError('Unable to sign in right now. Please ensure the backend is online.');
          } finally {
            setLoading(false);
          }
        },
      });
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with',
        shape: 'rectangular',
      });
    };

    if (window.google) {
      initGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.body.appendChild(script);
  }, [open, googleClientId, setAuth, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#7E818C] hover:bg-[#F5F5F6] hover:text-[#111114]"
          aria-label="Close sign in"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111114] text-xs font-black tracking-tight text-white">
            AF
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111114]">
              Sign in or Sign up
            </h2>
            <p className="text-xs text-[#696B79]">
              Access your AskFits Thrift &amp; Design Fashion account
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#EAEAEC] bg-[#FAF9F7] p-5 text-center">
          {googleClientId ? (
            <>
              <div ref={buttonRef} className="flex justify-center" />
              {loading && (
                <p className="mt-3 text-xs font-semibold text-[#535766]">
                  Signing you in...
                </p>
              )}
            </>
          ) : (
            <div className="text-left text-xs text-[#535766]">
              <p className="font-bold text-[#111114]">
                Google Client ID not configured yet
              </p>
              <p className="mt-1 leading-relaxed">
                Add{' '}
                <code className="rounded bg-[#EAEAEC] px-1.5 py-0.5 font-mono text-[11px]">
                  NEXT_PUBLIC_GOOGLE_CLIENT_ID
                </code>{' '}
                to{' '}
                <code className="rounded bg-[#EAEAEC] px-1.5 py-0.5 font-mono text-[11px]">
                  apps/web/.env.local
                </code>{' '}
                and{' '}
                <code className="rounded bg-[#EAEAEC] px-1.5 py-0.5 font-mono text-[11px]">
                  GOOGLE_CLIENT_ID
                </code>{' '}
                to{' '}
                <code className="rounded bg-[#EAEAEC] px-1.5 py-0.5 font-mono text-[11px]">
                  apps/api/.env
                </code>{' '}
                to enable one-click Google Sign-In.
              </p>
            </div>
          )}

          {error && (
            <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>
          )}
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#7E818C]">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>Verified via Google OAuth 2.0 &amp; AskFits MongoDB</span>
        </div>
      </div>
    </div>
  );
}
