import React from "react";
import { ChecklistCategory, ChecklistItem } from "../lib/deal-defaults";

const CATEGORY_ORDER: ChecklistCategory[] = ["Compliance", "Title & HOA", "Financing"];

interface ClosingChecklistProps {
  items: ChecklistItem[];
  onToggle: (id: string) => void;
}

export function ClosingChecklist({ items, onToggle }: ClosingChecklistProps) {
  const done = items.filter((i) => i.completed).length;
  const groups = CATEGORY_ORDER.map((category) => ({
    category,
    items: items.filter((i) => i.category === category),
  })).filter((g) => g.items.length > 0);

  return (
    <section
      aria-labelledby="checklist-heading"
      className="rounded-[10px] border border-rule bg-paper"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 pt-4">
        <h2 id="checklist-heading" className="text-[17px] font-semibold">
          Contract-to-close checklist
        </h2>
        <p className="text-[14px] tabular-nums text-ink-soft">
          {done} of {items.length} done
        </p>
      </div>
      <div className="mx-5 mt-3 h-1 overflow-hidden rounded-full bg-shell">
        <div
          className="h-full rounded-full bg-gulf transition-[width] duration-300"
          style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }}
        />
      </div>

      <div className="mt-2 pb-2">
        {groups.map((group) => (
          <fieldset key={group.category} className="px-5 pt-3">
            <legend className="pt-1 text-[13px] font-semibold text-ink-soft">
              {group.category}
            </legend>
            <ul className="mt-1">
              {group.items.map((item) => (
                <li key={item.id}>
                  <label className="-mx-2 flex cursor-pointer items-start gap-3 rounded-md px-2 py-2 transition-colors hover:bg-shell">
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => onToggle(item.id)}
                      className="mt-[3px] h-[18px] w-[18px] shrink-0 cursor-pointer accent-gulf"
                    />
                    <span
                      className={`text-[15px] leading-snug ${
                        item.completed ? "text-ink-faint line-through decoration-ink-faint/60" : "text-ink"
                      }`}
                    >
                      {item.label}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
