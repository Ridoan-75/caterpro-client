import Image from "next/image";
import { Coffee, CakeSlice, Salad, Soup, UtensilsCrossed } from "lucide-react";
import { MENU_CATEGORIES, type MenuItem } from "@/types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Appetizer: Salad,
  "Main Course": UtensilsCrossed,
  "Side Dish": Soup,
  Dessert: CakeSlice,
  Beverage: Coffee,
};

/** Menu grouped by course, styled like a printed restaurant menu. */
export function MenuList({ items }: { items: MenuItem[] }) {
  const groups = MENU_CATEGORIES.map((cat) => ({ cat, items: items.filter((i) => i.category === cat) })).filter((g) => g.items.length);

  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">
      {groups.map(({ cat, items }) => {
        const Icon = ICONS[cat] ?? UtensilsCrossed;
        return (
          <div key={cat}>
            <h3 className="mb-4 flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-[0.18em] text-ember">
              <Icon className="size-4" /> {cat}
              <span className="text-cocoa">({items.length})</span>
            </h3>
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item._id} className="flex gap-3.5">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl border border-line bg-muted">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                    ) : (
                      <div className="grid size-full place-items-center text-cocoa/50">
                        <Icon className="size-6" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="menu-leader">
                      <span className="font-display text-[1.05rem] font-medium text-ink">{item.name}</span>
                      <span className="leader" />
                      <span className="shrink-0 text-[0.7rem] font-semibold uppercase tracking-wider text-cocoa">{item.category}</span>
                    </div>
                    <p className="mt-0.5 text-sm leading-relaxed text-cocoa">{item.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
