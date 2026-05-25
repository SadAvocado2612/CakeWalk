import { motion } from 'framer-motion';
import { CakeSlice, Package, Wheat } from 'lucide-react';

const cards = [
  { key: 'ingredients', label: 'Ingredients', icon: Wheat, accent: 'bg-bakery-mint/20 text-bakery-mint' },
  { key: 'containers', label: 'Containers', icon: Package, accent: 'bg-bakery-caramel/25 text-bakery-cocoa' },
  { key: 'recipes', label: 'Recipes', icon: CakeSlice, accent: 'bg-bakery-rose/20 text-bakery-rose' },
];

export default function SummaryCards({ counts }) {
  return (
    <section className="grid gap-3 sm:grid-cols-3">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.key}
            className="soft-card flex items-center gap-4 p-4"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${card.accent}`}>
              <Icon size={24} />
            </div>
            <div>
              <p className="text-sm font-semibold text-bakery-cocoa dark:text-bakery-biscuit">
                Total {card.label}
              </p>
              <p className="text-3xl font-extrabold text-bakery-espresso dark:text-bakery-cream">
                {counts[card.key]}
              </p>
            </div>
          </motion.div>
        );
      })}
    </section>
  );
}
