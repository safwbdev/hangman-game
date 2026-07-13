import { forwardRef, type ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose?: () => void;
  children: ReactNode;
}

/** A centered glass modal overlay used for the win/lose message area. */
export const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  { open, onClose, children },
  ref
) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(31, 41, 55, 0.4)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        ref={ref}
        className="glass-panel-strong rounded-card px-6 py-8 sm:px-10 sm:py-10 max-w-sm w-full text-center relative"
        style={{ background: 'rgba(255, 255, 255, 0.88)' }}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
});
