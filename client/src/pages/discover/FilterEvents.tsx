import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';
import { CategoryChips } from '../../components/CategoryChips';

const RANGES: Record<string, { label: string }> = {
  any: { label: 'Any date' },
  today: { label: 'Today' },
  week: { label: 'This week' },
  month: { label: 'This month' },
};

// End of the current calendar day, week (through Sunday) or month.
function rangeEnd(key: string): string | undefined {
  const d = new Date();
  if (key === 'week') d.setDate(d.getDate() + ((7 - d.getDay()) % 7));
  else if (key === 'month') d.setMonth(d.getMonth() + 1, 0);
  else if (key !== 'today') return undefined;
  d.setHours(23, 59, 59, 999);
  return d.toISOString();
}

export default function FilterEvents() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category');
  const range = params.get('range') || 'any';
  const categories = useAsync(() => api.categories(), []);
  const events = useAsync(() => api.events({ category_id: category || undefined, to: rangeEnd(range) }), [category, range]);

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };
  const active = (category ? 1 : 0) + (range !== 'any' ? 1 : 0);

  return (
    <Page title="Filter Events" section="Discover · by category" back>
      <Async state={categories}>
        {(cats) => <CategoryChips categories={cats} selected={category} onSelect={(id) => update('category', id)} />}
      </Async>
      <div className="row filter-row">
        <label htmlFor="range">When</label>
        <select id="range" value={range} onChange={(e) => update('range', e.target.value === 'any' ? null : e.target.value)}>
          {Object.entries(RANGES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
        </select>
        {active > 0 && <button className="btn link" onClick={() => setParams({}, { replace: true })}>Clear filters ({active})</button>}
      </div>
      <Async state={events} empty={(d) => (d.length ? null : 'No events match these filters.')}>
        {(list) => <><p className="muted small">{list.length} event{list.length === 1 ? '' : 's'}</p><EventList events={list} /></>}
      </Async>
    </Page>
  );
}
