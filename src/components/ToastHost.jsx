import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

export default function ToastHost({ toasts }) {
  return (
    <div className="fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            className="flex items-center gap-3 rounded-lg border border-bakery-biscuit bg-white px-4 py-3 text-sm font-semibold text-bakery-espresso shadow-bakery dark:bg-[#3c2b23] dark:text-bakery-cream"
            initial={{ opacity: 0, x: 24, y: 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 24 }}
          >
            <CheckCircle2 className="text-bakery-mint" size={20} />
            {toast.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
