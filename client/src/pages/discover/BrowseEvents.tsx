import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';

export default function BrowseEvents() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);
  const events = useAsync(() => api.events({ q: q || undefined }), [q]);

  return (
    <Page title="Browse Events" section="Discover" back>
      <label htmlFor="search" className="sr-only">Search events</label>
      <input id="search" type="search" className="search" placeholder="Search by name, description or place"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      <Async state={events} empty={(d) => (d.length ? null : q ? `No events match "${q}".` : 'No upcoming events yet.')}>
        {(list) => <EventList events={list} />}
      </Async>
    </Page>
  );
}
