import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';

export default function SavedEvents() {
  const userId = useUserId();
  const saved = useAsync(() => api.savedEvents(userId), [userId]);
  const remove = async (eventId: string) => {
    await api.unsaveEvent(userId, eventId).catch(() => undefined);
    saved.reload();
  };
  return (
    <Page title="View Saved Events" section="My Events" back>
      <Async state={saved} empty={(d) => (d.length ? null : <>No saved events yet. <Link to="/discover/browse">Browse events</Link></>)}>
        {(list) => (
          <EventList events={list.map((s) => s.event)} render={(e) => (
            <>
              <Link className="btn secondary small" to={`/my-events/calendar?event=${e.event_id}`}>Add to Calendar</Link>
              <button className="btn link small" onClick={() => remove(e.event_id)}>Remove</button>
            </>
          )} />
        )}
      </Async>
    </Page>
  );
}
