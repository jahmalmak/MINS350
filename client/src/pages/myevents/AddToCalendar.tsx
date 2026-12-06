import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventCard } from '../../components/EventCard';
import type { EventItem } from '../../types';

const gcal = (e: EventItem) => {
  const f = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const p = new URLSearchParams({
    action: 'TEMPLATE', text: e.event_name, dates: `${f(e.start_time)}/${f(e.end_time)}`,
    details: e.description, location: `${e.location_name}, ${e.address}`,
  });
  return `https://calendar.google.com/calendar/render?${p}`;
};

export default function AddToCalendar() {
  const userId = useUserId();
  const focus = useSearchParams()[0].get('event');
  const data = useAsync(async () => {
    const [rsvps, saved, focused] = await Promise.all([
      api.rsvps(userId), api.savedEvents(userId), focus ? api.event(focus) : Promise.resolve(null),
    ]);
    const map = new Map<string, EventItem>();
    if (focused) map.set(focused.event_id, focused);
    rsvps.filter((r) => r.status !== 'not_going').forEach((r) => map.set(r.event.event_id, r.event));
    saved.forEach((s) => map.set(s.event.event_id, s.event));
    return [...map.values()];
  }, [userId, focus]);

  return (
    <Page title="Add Event to Calendar" section="My Events" back>
      <p className="lead">Add your RSVP'd and saved events to your phone's calendar.</p>
      <Async state={data} empty={(d) => (d.length ? null : 'RSVP to or save an event to add it to your calendar.')}>
        {(list) => (
          <div className="list">
            {list.map((e) => (
              <EventCard key={e.event_id} event={e} highlight={e.event_id === focus}>
                <a className="btn primary small" href={api.calendarUrl(e.event_id)} download>Download .ics</a>
                <a className="btn secondary small" href={gcal(e)} target="_blank" rel="noreferrer">Google Calendar</a>
              </EventCard>
            ))}
          </div>
        )}
      </Async>
    </Page>
  );
}
