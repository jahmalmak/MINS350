import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { RSVP_LABELS } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';
import { MenuLinks } from '../../components/MenuLinks';

export default function MyEventsHome() {
  const userId = useUserId();
  const data = useAsync(() => Promise.all([api.savedEvents(userId), api.rsvps(userId)]), [userId]);
  return (
    <Page title="My Events">
      <Async state={data}>
        {([saved, rsvps]) => {
          const going = rsvps.filter((r) => r.status !== 'not_going');
          return (
            <>
              <div className="stats">
                <div className="stat"><strong>{saved.length}</strong><span>Saved</span></div>
                <div className="stat"><strong>{rsvps.filter((r) => r.status === 'going').length}</strong><span>Going</span></div>
                <div className="stat"><strong>{rsvps.filter((r) => r.status === 'interested').length}</strong><span>Interested</span></div>
              </div>
              <MenuLinks items={[
                { to: '/my-events/save', label: 'Save / Bookmark Event' },
                { to: '/my-events/saved', label: 'View Saved Events' },
                { to: '/my-events/rsvp', label: 'Join / RSVP to Event' },
                { to: '/my-events/calendar', label: 'Add Event to Calendar' },
              ]} />
              <h2>My RSVPs</h2>
              {going.length
                ? <EventList events={going.map((r) => r.event)} render={(e) => (
                    <span className="chip">{RSVP_LABELS[going.find((r) => r.event.event_id === e.event_id)!.status]}</span>
                  )} />
                : <p className="state empty">You haven't joined any events yet.</p>}
            </>
          );
        }}
      </Async>
    </Page>
  );
}
