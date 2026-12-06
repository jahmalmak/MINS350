import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async, Empty } from '../../components/States';
import { EventForm } from '../../components/EventForm';
import { FormMessage } from '../../components/Field';

export default function EditEvent() {
  const { eventId = '' } = useParams();
  const userId = useUserId();
  const event = useAsync(() => api.event(eventId), [eventId]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  return (
    <Page title="Edit Event" section="Manage Events" back>
      <Async state={event}>
        {(e) => e.creator_user_id !== userId
          ? <Empty>Only the event's creator can edit it. <Link to={`/events/${e.event_id}`}>View event</Link></Empty>
          : (
            <>
              {msg && <FormMessage kind={msg.kind}>{msg.text}</FormMessage>}
              <EventForm
                initial={e}
                submitLabel="Save changes"
                requireFuture={false}
                busy={busy}
                onSubmit={async (input) => {
                  setBusy(true);
                  try {
                    await api.updateEvent(eventId, userId, input);
                    setMsg({ kind: 'success', text: 'Event updated.' });
                    window.scrollTo(0, 0);
                  } catch (err) {
                    setMsg({ kind: 'error', text: (err as Error).message });
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </>
          )}
      </Async>
    </Page>
  );
}
