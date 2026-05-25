import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ isOpen, title, message, confirmLabel, onConfirm, onCancel }) {
  return (
    <Modal isOpen={isOpen} title={title} onClose={onCancel} size="max-w-md">
      <div className="flex gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-bakery-rose/20 text-bakery-rose">
          <AlertTriangle size={22} />
        </div>
        <p className="text-sm leading-6 text-bakery-espresso dark:text-bakery-biscuit">{message}</p>
      </div>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="secondary-button" onClick={onCancel}>
          Keep It
        </button>
        <button className="primary-button bg-bakery-rose hover:bg-[#b9657d]" onClick={onConfirm}>
          {confirmLabel || 'Delete'}
        </button>
      </div>
    </Modal>
  );
}
