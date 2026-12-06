import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { fmtDateTime, RSVP_LABELS } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';
import { Field, FormMessage } from '../../components/Field';
import type { RsvpStatus } from '../../types';

export default function RsvpEvent() {
  const userId = useUserId();
  const [params] = useSearchParams();
  const data = useAsync(() => Promise.all([api.events(), api.rsvps(userId)]), [userId]);
  const [eventId, setEventId] = useState(params.get('event') || '');
  const [status, setStatus] = useState<RsvpStatus>('going');
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!data.data) return;
    const [events, rsvps] = data.data;
    if (eventId && !events.some((e) => e.event_id === eventId)) return setEventId('');
    setStatus(rsvps.find((r) => r.event.event_id === eventId)?.status ?? 'going');
  }, [eventId, data.data]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!eventId) return setError('Choose an event.');
    setError(null);
    try {
      await api.setRsvp(userId, eventId, status);
      setMsg({ kind: 'success', text: `RSVP saved: ${RSVP_LABELS[status]}.` });
      data.reload();
    } catch (err) {
      setMsg({ kind: 'error', text: (err as Error).message });
    }
  };

  const cancel = async (id: string) => {
    await api.cancelRsvp(userId, id).catch(() => undefined);
    setMsg({ kind: 'success', text: 'RSVP canceled.' });
    data.reload();
  };

  return (
    <Page title="Join / RSVP to Event" section="My Events" back>
      <Async state={data}>
        {([events, rsvps]) => (
          <>
            <form className="form" onSubmit={submit} noValidate>
              <Field label="Event *" id="rsvp-event" error={error ?? undefined}>
                <select id="rsvp-event" value={eventId} aria-invalid={!!error} onChange={(e) => { setEventId(e.target.value); setError(null); }}>
                  <option value="">Select an upcoming event</option>
                  {events.map((ev) => <option key={ev.event_id} value={ev.event_id}>{ev.event_name} — {fmtDateTime(ev.start_time)}</option>)}
                </select>
              </Field>
              <fieldset className="field">
                <legend>Your response</legend>
                <div className="segmented">
                  {(Object.keys(RSVP_LABELS) as RsvpStatus[]).map((s) => (
                    <label key={s} className={status === s ? 'on' : ''}>
                      <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} />
                      {RSVP_LABELS[s]}
                    </label>
                  ))}
                </div>
              </fieldset>
              {msg && <FormMessage kind={msg.kind}>{msg.text}</FormMessage>}
              <button className="btn primary block" type="submit">Save RSVP</button>
            </form>
            <h2>My RSVPs</h2>
            {rsvps.length
              ? <EventList events={rsvps.map((r) => r.event)} render={(e) => (
                  <>
                    <span className="chip">{RSVP_LABELS[rsvps.find((r) => r.event.event_id === e.event_id)!.status]}</span>
                    <button className="btn link small" onClick={() => cancel(e.event_id)}>Cancel RSVP</button>
                  </>
                )} />
              : <p className="state empty">No RSVPs yet.</p>}
          </>
        )}
      </Async>
    </Page>
  );
}
