'use client';

import { StoreSection } from '@/lib/types';

interface InfinitySectionToggleProps {
  activeSection: StoreSection;
  onSwitch: (section: StoreSection) => void;
}

export function InfinitySectionToggle({
  activeSection,
  onSwitch,
}: InfinitySectionToggleProps) {
  const isThrift = activeSection === 'thrift';

  return (
    <div
      className={`w-full border-t transition-colors duration-500 ease-out ${
        isThrift
          ? 'border-[#DFD6C5] bg-[#EAE3D3]'
          : 'border-[#EAE6DF] bg-[#F3F1ED]'
      }`}
    >
      <div className="relative grid w-full grid-cols-2 overflow-hidden">
        {/* Silky GPU-Composited Glide Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg will-change-transform"
          style={{
            transform: isThrift ? 'translate3d(100%, 0, 0)' : 'translate3d(0%, 0, 0)',
            transition:
              'transform 450ms cubic-bezier(0.22, 1, 0.36, 1), background-color 450ms ease',
            backgroundColor: isThrift ? '#1B2A22' : '#111114',
            boxShadow: '0 4px 14px rgba(0, 0, 0, 0.12)',
          }}
        >
          <div
            className="mx-auto mt-0.5 h-[2px] w-16 rounded-full transition-colors duration-500"
            style={{
              backgroundColor: isThrift ? '#C46D3B' : '#9A7B4F',
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => onSwitch('shop')}
          className={`relative z-10 flex flex-col items-center justify-center py-3 text-center transition-colors duration-300 ${
            !isThrift ? 'text-white' : 'text-[#535766] hover:text-[#111114]'
          }`}
        >
          <span className="text-xs font-black tracking-[0.22em] uppercase sm:text-sm">
            Design Fashion
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-wider opacity-75">
            Big &amp; Tall Luxury • 2XL–6XL
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSwitch('thrift')}
          className={`relative z-10 flex flex-col items-center justify-center py-3 text-center transition-colors duration-300 ${
            isThrift ? 'text-[#F4EFE6]' : 'text-[#535766] hover:text-[#1B2A22]'
          }`}
        >
          <span className="text-xs font-black tracking-[0.22em] uppercase sm:text-sm">
            Thrift Store
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-wider opacity-75">
            1-of-1 Curated Archive Finds
          </span>
        </button>
      </div>
    </div>
  );
}
