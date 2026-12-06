import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useUserId } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { fmtRange } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Empty } from '../../components/States';
import { FormMessage } from '../../components/Field';
import type { EventItem } from '../../types';
import { clearDraft, loadDraft } from './draft';

export default function PostEvent() {
  const userId = useUserId();
  const [draft] = useState(loadDraft);
  const lookups = useAsync(() => Promise.all([api.categories(), api.organizations()]), []);
  const [posted, setPosted] = useState<EventItem | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (posted) {
    return (
      <Page title="Post Event" section="Manage Events">
        <FormMessage kind="success">Your event is live! Students can now find "{posted.event_name}" on Discover.</FormMessage>
        <div className="action-grid">
          <Link className="btn primary" to={`/events/${posted.event_id}`}>View event</Link>
          <Link className="btn secondary" to="/manage">Back to Manage Events</Link>
        </div>
      </Page>
    );
  }

  if (!draft) {
    return (
      <Page title="Post Event" section="Manage Events" back>
        <Empty>No draft to post. <Link to="/manage/create">Create an event</Link> first.</Empty>
      </Page>
    );
  }

  const cat = lookups.data?.[0].find((c) => c.category_id === draft.category_id)?.category_name;
  const org = lookups.data?.[1].find((o) => o.organization_id === draft.organization_id)?.organization_name;

  const post = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await api.createEvent(userId, draft);
      clearDraft();
      setPosted(created);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Post Event" section="Manage Events · Preview" back>
      <article className="card detail">
        {cat && <span className="chip">{cat}</span>}
        <h2 className="detail-title">{draft.event_name}</h2>
        <dl className="facts">
          <dt>When</dt><dd>{fmtRange(draft.start_time, draft.end_time)}</dd>
          <dt>Where</dt><dd>{draft.location_name}<br /><span className="muted small">{draft.address}</span></dd>
          {org && <><dt>Host</dt><dd>{org}</dd></>}
          <dt>Map</dt><dd className="small">{draft.latitude.toFixed(4)}, {draft.longitude.toFixed(4)}</dd>
        </dl>
        <p>{draft.description}</p>
      </article>
      {error && <FormMessage kind="error">{error}</FormMessage>}
      <div className="action-grid">
        <Link className="btn secondary" to="/manage/create">Edit draft</Link>
        <button className="btn primary" onClick={post} disabled={busy}>{busy ? 'Posting…' : 'Post Event'}</button>
      </div>
    </Page>
  );
}
