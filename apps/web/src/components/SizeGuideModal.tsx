'use client';

import { Ruler, X } from 'lucide-react';

interface SizeGuideModalProps {
  open: boolean;
  onClose: () => void;
  category: string;
  sizeChart?: string;
}

const TOP_SIZES = [
  { size: '2XL', chest: '48–50"', shoulder: '20.5"', length: '30.5"' },
  { size: '3XL', chest: '51–53"', shoulder: '21.5"', length: '31.5"' },
  { size: '4XL', chest: '54–56"', shoulder: '22.5"', length: '32.5"' },
  { size: '5XL', chest: '57–59"', shoulder: '23.5"', length: '33.5"' },
  { size: '6XL', chest: '60–62"', shoulder: '24.5"', length: '34.5"' },
];

const JEANS_SIZES = [
  { size: '38', waist: '38"', hip: '46"', thigh: '27"', inseam: '31"' },
  { size: '40', waist: '40"', hip: '48"', thigh: '28"', inseam: '31.5"' },
  { size: '42', waist: '42"', hip: '50"', thigh: '29"', inseam: '32"' },
  { size: '44', waist: '44"', hip: '52"', thigh: '30"', inseam: '32"' },
  { size: '46', waist: '46"', hip: '54"', thigh: '31"', inseam: '32"' },
  { size: '48', waist: '48"', hip: '56"', thigh: '32"', inseam: '32"' },
  { size: '50', waist: '50"', hip: '58"', thigh: '33"', inseam: '32"' },
];

export function SizeGuideModal({
  open,
  onClose,
  category,
  sizeChart,
}: SizeGuideModalProps) {
  if (!open) return null;

  const isJeans = category.toLowerCase() === 'jeans';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 backdrop-blur-xs">
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#7E818C] hover:bg-[#F5F4F1] hover:text-[#111114]"
          aria-label="Close size guide"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <Ruler className="h-5 w-5 text-[#111114]" />
          <h2 className="text-lg font-extrabold text-[#111114]">
            {sizeChart ? 'Product Size Chart' : 'Big & Tall Size Guide'}
          </h2>
        </div>

        {sizeChart ? (
          <div className="mt-4 overflow-hidden rounded-xl border border-[#EAE6DF] bg-[#FAF9F7] p-2">
            <img
              src={sizeChart}
              alt="Product Size Chart"
              className="mx-auto max-h-[65vh] w-full rounded-lg object-contain"
            />
          </div>
        ) : (
          <>
            <p className="mt-1 text-xs text-[#696B79]">
              {isJeans
                ? 'Measured flat in inches — generous thigh & flex-waist room.'
                : 'Measured in inches — relaxed shoulder & anti-cling torso length.'}
            </p>

            <div className="mt-5 overflow-hidden rounded-xl border border-[#EAE6DF]">
              {isJeans ? (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F7] font-bold uppercase text-[#535766]">
                    <tr>
                      <th className="px-4 py-2.5">Size</th>
                      <th className="px-4 py-2.5">Waist</th>
                      <th className="px-4 py-2.5">Hip</th>
                      <th className="px-4 py-2.5">Thigh</th>
                      <th className="px-4 py-2.5">Inseam</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F2]">
                    {JEANS_SIZES.map((row) => (
                      <tr key={row.size}>
                        <td className="px-4 py-2.5 font-extrabold">{row.size}</td>
                        <td className="px-4 py-2.5">{row.waist}</td>
                        <td className="px-4 py-2.5">{row.hip}</td>
                        <td className="px-4 py-2.5">{row.thigh}</td>
                        <td className="px-4 py-2.5">{row.inseam}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F7] font-bold uppercase text-[#535766]">
                    <tr>
                      <th className="px-4 py-2.5">Size</th>
                      <th className="px-4 py-2.5">Chest</th>
                      <th className="px-4 py-2.5">Shoulder</th>
                      <th className="px-4 py-2.5">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0F2]">
                    {TOP_SIZES.map((row) => (
                      <tr key={row.size}>
                        <td className="px-4 py-2.5 font-extrabold">{row.size}</td>
                        <td className="px-4 py-2.5">{row.chest}</td>
                        <td className="px-4 py-2.5">{row.shoulder}</td>
                        <td className="px-4 py-2.5">{row.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
