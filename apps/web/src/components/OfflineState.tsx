'use client';

import { RefreshCw, WifiOff } from 'lucide-react';

interface OfflineStateProps {
  onRetry?: () => void;
  title?: string;
  message?: string;
}

export function OfflineState({
  onRetry,
  title = "We're offline — we'll be back soon",
  message = 'Unable to connect to the AskFits backend right now. Please check back in a moment.',
}: OfflineStateProps) {
  return (
    <div className="mx-auto my-12 max-w-lg rounded-xl border border-dashed border-[#D4D5D9] bg-[#F5F5F6]/70 px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF3F6C]/10 text-[#FF3F6C]">
        <WifiOff className="h-7 w-7" />
      </div>
      <h2 className="mt-5 text-xl font-extrabold text-[#282C3F]">{title}</h2>
      <p className="mt-2 text-sm text-[#696B79] leading-relaxed">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded bg-[#FF3F6C] px-6 py-2.5 text-xs font-extrabold tracking-wider text-white uppercase shadow-sm transition hover:bg-[#e7335e]"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      )}
    </div>
  );
}
