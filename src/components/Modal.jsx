import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({ isOpen, title, subtitle, children, onClose, size = 'max-w-2xl' }) {
  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-bakery-espresso/40 px-4 py-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className={`max-h-[92vh] w-full ${size} overflow-hidden rounded-lg bg-bakery-cream shadow-bakery dark:bg-[#2d211c]`}
            initial={{ y: 28, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 18, scale: 0.98, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-bakery-biscuit/70 bg-white/70 px-5 py-4 dark:bg-white/5">
              <div>
                <h2 className="font-display text-2xl font-bold text-bakery-espresso dark:text-bakery-cream">
                  {title}
                </h2>
                {subtitle ? (
                  <p className="mt-1 text-sm text-bakery-cocoa dark:text-bakery-biscuit">{subtitle}</p>
                ) : null}
              </div>
              <button className="icon-button shrink-0" onClick={onClose} aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="max-h-[calc(92vh-88px)] overflow-y-auto p-5">{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
