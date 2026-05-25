import { CakeSlice, Moon, Package, Sun, Wheat } from 'lucide-react';

const navItems = [
  { id: 'ingredients', label: 'Ingredients', icon: Wheat },
  { id: 'containers', label: 'Containers', icon: Package },
  { id: 'recipes', label: 'Recipes', icon: CakeSlice },
];

export default function AppShell({ activeTab, onTabChange, isDark, onToggleDark, children }) {
  return (
    <div className="min-h-screen bg-bakery-cream bg-sprinkle text-bakery-ink transition-colors dark:bg-[#2d211c]">
      <header className="sticky top-0 z-30 border-b border-bakery-biscuit/70 bg-bakery-cream/90 backdrop-blur-xl dark:bg-[#2d211c]/90">
        <div className="page-shell flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-bakery-cocoa text-white shadow-soft">
              <CakeSlice size={25} />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-bakery-espresso dark:text-bakery-cream sm:text-3xl">
                CAKEWALK
              </h1>
              <p className="text-sm font-semibold text-bakery-cocoa dark:text-bakery-biscuit">
                Cost Calculator
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-1 rounded-lg border border-bakery-biscuit bg-white/75 p-1 shadow-soft dark:bg-white/5 sm:flex-none">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    className={`flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-bold transition sm:flex-none ${
                      isActive
                        ? 'bg-bakery-cocoa text-white shadow-soft'
                        : 'text-bakery-espresso hover:bg-bakery-milk dark:text-bakery-cream dark:hover:bg-white/10'
                    }`}
                    onClick={() => onTabChange(item.id)}
                  >
                    <Icon size={17} />
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button className="icon-button" onClick={onToggleDark} aria-label="Toggle dark mode">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>
      <main className="page-shell">{children}</main>
    </div>
  );
}
