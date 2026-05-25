import { motion } from 'framer-motion';

export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <motion.div
      className="soft-card flex min-h-64 flex-col items-center justify-center px-6 py-10 text-center"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-lg bg-bakery-milk text-bakery-cocoa dark:bg-white/10">
        <Icon size={32} />
      </div>
      <h3 className="font-display text-2xl font-bold text-bakery-espresso dark:text-bakery-cream">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-bakery-cocoa dark:text-bakery-biscuit">
        {message}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </motion.div>
  );
}
