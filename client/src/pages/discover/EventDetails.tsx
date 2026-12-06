import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { fmtRange, RSVP_LABELS } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { FormMessage } from '../../components/Field';

export default function EventDetails() {
  const { eventId = '' } = useParams();
  const userId = useUserId();
  const data = useAsync(() => Promise.all([api.event(eventId), api.savedEvents(userId), api.rsvps(userId)]), [eventId, userId]);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const toggleSave = async (saved: boolean) => {
    try {
      if (saved) await api.unsaveEvent(userId, eventId); else await api.saveEvent(userId, eventId);
      setMsg({ kind: 'success', text: saved ? 'Removed from saved events.' : 'Saved! Find it under My Events.' });
      data.reload();
    } catch (e) {
      setMsg({ kind: 'error', text: (e as Error).message });
    }
  };

  return (
    <Page title="View Event Details" section="Discover" back>
      <Async state={data}>
        {([event, saved, rsvps]) => {
          const isSaved = saved.some((s) => s.event.event_id === eventId);
          const rsvp = rsvps.find((r) => r.event.event_id === eventId);
          return (
            <article className="detail">
              <span className="chip">{event.category?.category_name}</span>
              <h2 className="detail-title">{event.event_name}</h2>
              <dl className="facts">
                <dt>When</dt><dd>{fmtRange(event.start_time, event.end_time)}</dd>
                <dt>Where</dt><dd>{event.location_name}<br /><span className="muted small">{event.address}</span></dd>
                {event.organization && (
                  <><dt>Host</dt><dd><Link to={`/organizations/${event.organization.organization_id}`}>{event.organization.organization_name}</Link></dd></>
                )}
                <dt>Going</dt><dd>{event.going_count} going · {event.interested_count} interested</dd>
              </dl>
              <p>{event.description}</p>
              {msg && <FormMessage kind={msg.kind}>{msg.text}</FormMessage>}
              <div className="action-grid">
                <Link className="btn primary" to={`/my-events/rsvp?event=${eventId}`}>
                  {rsvp ? `RSVP: ${RSVP_LABELS[rsvp.status]}` : 'Join / RSVP'}
                </Link>
                <button className="btn secondary" onClick={() => toggleSave(isSaved)} aria-pressed={isSaved}>
                  {isSaved ? '★ Saved' : '☆ Save'}
                </button>
                <Link className="btn secondary" to={`/my-events/calendar?event=${eventId}`}>Add to Calendar</Link>
                <Link className="btn secondary" to={`/events/${eventId}/share`}>Share Event</Link>
              </div>
              <Link className="btn link" to={`/discover/map?focus=${eventId}`}>View on Browse Map</Link>
              {event.creator_user_id === userId && (
                <Link className="btn link" to={`/manage/edit/${eventId}`}>Edit this event</Link>
              )}
            </article>
          );
        }}
      </Async>
    </Page>
  );
}
