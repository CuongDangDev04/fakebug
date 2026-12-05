'use client';

import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  children,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-gray-950/50 p-3 backdrop-blur-sm sm:p-6">
      <div role="dialog" aria-modal="true" className="relative max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/30 bg-white p-4 shadow-2xl dark:border-dark-border dark:bg-dark-card sm:p-6">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-dark-hover dark:text-gray-300 dark:hover:bg-dark-active"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
