import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';
import { MenuLinks } from '../../components/MenuLinks';

export default function ManageHome() {
  const userId = useUserId();
  const mine = useAsync(() => api.myEvents(userId), [userId]);
  return (
    <Page title="Manage Events">
      <MenuLinks items={[
        { to: '/manage/create', label: 'Create Event', sub: 'Fill in the event details' },
        { to: '/manage/post', label: 'Post Event', sub: 'Preview and publish your draft' },
      ]} />
      <h2>My posted events</h2>
      <Async state={mine} empty={(d) => (d.length ? null : <>You haven't posted any events. <Link to="/manage/create">Create one</Link></>)}>
        {(list) => <EventList events={list} render={(e) => <Link className="btn secondary small" to={`/manage/edit/${e.event_id}`}>Edit Event</Link>} />}
      </Async>
    </Page>
  );
}
