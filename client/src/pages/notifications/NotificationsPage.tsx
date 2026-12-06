import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { fmtDateTime, NOTIFICATION_LABELS } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import type { NotificationType } from '../../types';

const VIEWS: { to: string; label: string; type?: NotificationType }[] = [
  { to: '/notifications', label: 'All' },
  { to: '/notifications/reminders', label: 'Event Reminders', type: 'event_reminder' },
  { to: '/notifications/saved', label: 'Saved Event Reminders', type: 'saved_event_reminder' },
  { to: '/notifications/nearby', label: 'Nearby Event Alerts', type: 'nearby_event_alert' },
];

export default function NotificationsPage({ title, type }: { title: string; type?: NotificationType }) {
  const userId = useUserId();
  const list = useAsync(() => api.notifications(userId, type), [userId, type]);

  const toggleRead = async (id: string, isRead: boolean) => {
    await api.markNotification(id, !isRead).catch(() => undefined);
    list.reload();
  };

  return (
    <Page title={title} section="Notifications" back={!!type}>
      <nav className="chips" aria-label="Notification types">
        {VIEWS.map((v) => (
          <Link key={v.to} to={v.to} className={`chip-btn${v.type === type ? ' on' : ''}`}>{v.label}</Link>
        ))}
      </nav>
      <Async state={list} empty={(d) => (d.length ? null : 'You have no notifications here yet.')}>
        {(items) => (
          <ul className="notifications">
            {items.map((n) => (
              <li key={n.notification_id} className={n.is_read ? 'read' : 'unread'}>
                <div>
                  <p className="muted small">{NOTIFICATION_LABELS[n.notification_type]} · {fmtDateTime(n.created_at)}</p>
                  <p>{!n.is_read && <span className="dot" aria-label="Unread" />}{n.message}</p>
                  {n.event && <Link to={`/events/${n.event.event_id}`} className="small">Open event details ›</Link>}
                </div>
                <button className="btn link small" onClick={() => toggleRead(n.notification_id, n.is_read)}>
                  Mark {n.is_read ? 'unread' : 'read'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </Async>
    </Page>
  );
}
