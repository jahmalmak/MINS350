import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { EventItem } from '../types';
import { fmtRange } from '../lib/format';

export function EventCard({ event, children, highlight }: { event: EventItem; children?: ReactNode; highlight?: boolean }) {
  return (
    <article className={`card event-card${highlight ? ' highlight' : ''}`}>
      <Link to={`/events/${event.event_id}`} className="card-link">
        <div className="card-top">
          <span className="chip">{event.category?.category_name}</span>
          {event.distance_miles !== undefined && <span className="muted small">{event.distance_miles} mi away</span>}
        </div>
        <h3>{event.event_name}</h3>
        <p className="muted small">{fmtRange(event.start_time, event.end_time)}</p>
        <p className="small">{event.location_name}</p>
        {event.organization && <p className="muted small">Hosted by {event.organization.organization_name}</p>}
      </Link>
      {children && <div className="card-actions">{children}</div>}
    </article>
  );
}

export const EventList = ({ events, render }: { events: EventItem[]; render?: (e: EventItem) => ReactNode }) => (
  <div className="list">
    {events.map((e) => (
      <EventCard key={e.event_id} event={e}>{render?.(e)}</EventCard>
    ))}
  </div>
);
