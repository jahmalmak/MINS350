import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventCard } from '../../components/EventCard';
import { FormMessage } from '../../components/Field';

export default function SaveEvent() {
  const userId = useUserId();
  const focus = useSearchParams()[0].get('event');
  const data = useAsync(() => Promise.all([api.events(), api.savedEvents(userId)]), [userId]);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const toggle = async (eventId: string, name: string, saved: boolean) => {
    setBusyId(eventId);
    try {
      if (saved) await api.unsaveEvent(userId, eventId); else await api.saveEvent(userId, eventId);
      setMsg({ kind: 'success', text: saved ? `Removed "${name}" from saved.` : `Saved "${name}".` });
      data.reload();
    } catch (e) {
      setMsg({ kind: 'error', text: (e as Error).message });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Page title="Save / Bookmark Event" section="My Events" back>
      <p className="lead">Bookmark events to come back to later.</p>
      {msg && <FormMessage kind={msg.kind}>{msg.text}</FormMessage>}
      <Async state={data} empty={([events]) => (events.length ? null : 'No upcoming events to save.')}>
        {([events, saved]) => {
          const savedIds = new Set(saved.map((s) => s.event.event_id));
          const ordered = focus ? [...events].sort((a, b) => Number(b.event_id === focus) - Number(a.event_id === focus)) : events;
          return (
            <div className="list">
              {ordered.map((e) => {
                const isSaved = savedIds.has(e.event_id);
                return (
                  <EventCard key={e.event_id} event={e} highlight={e.event_id === focus}>
                    <button className={`btn ${isSaved ? 'secondary' : 'primary'} small`} disabled={busyId === e.event_id}
                      aria-pressed={isSaved} onClick={() => toggle(e.event_id, e.event_name, isSaved)}>
                      {isSaved ? '★ Saved' : '☆ Save'}
                    </button>
                  </EventCard>
                );
              })}
            </div>
          );
        }}
      </Async>
    </Page>
  );
}
