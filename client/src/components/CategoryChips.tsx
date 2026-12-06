import type { Category } from '../types';

export function CategoryChips({ categories, selected, onSelect, allowAll = true }: {
  categories: Category[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  allowAll?: boolean;
}) {
  return (
    <div className="chips" role="group" aria-label="Categories">
      {allowAll && (
        <button type="button" className={`chip-btn${selected === null ? ' on' : ''}`} aria-pressed={selected === null} onClick={() => onSelect(null)}>
          All
        </button>
      )}
      {categories.map((c) => (
        <button
          key={c.category_id}
          type="button"
          className={`chip-btn${selected === c.category_id ? ' on' : ''}`}
          aria-pressed={selected === c.category_id}
          onClick={() => onSelect(c.category_id)}
        >
          {c.category_name}
        </button>
      ))}
    </div>
  );
}
