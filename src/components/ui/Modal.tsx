import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  width = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: 'sm' | 'md' | 'lg';
}) {
  if (!open) return null;

  const widthClass = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' }[width];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-paper-950/40" onClick={onClose} />
      <div
        className={`relative w-full ${widthClass} rounded-xl bg-white shadow-[var(--shadow-popover)]`}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-paper-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-paper-900">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-paper-400 hover:bg-paper-100 hover:text-paper-700"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="flex justify-end gap-2 border-t border-paper-200 px-5 py-3">{footer}</div> : null}
      </div>
    </div>
  );
}