import { useParams } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { ORG_TYPE_LABELS } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';

export default function OrganizationProfile() {
  const { orgId = '' } = useParams();
  const org = useAsync(() => api.organization(orgId), [orgId]);
  return (
    <Page title="Organization Profile" section="Discover · Find Clubs / Organizations" back>
      <Async state={org}>
        {(o) => (
          <>
            <h2 className="detail-title">{o.organization_name}</h2>
            <p className="muted">{ORG_TYPE_LABELS[o.organization_type]}</p>
            <p>{o.description}</p>
            {o.contact_email && <p><a href={`mailto:${o.contact_email}`}>{o.contact_email}</a></p>}
            <h2>Upcoming events</h2>
            {o.events.length ? <EventList events={o.events} /> : <p className="state empty">No upcoming events.</p>}
          </>
        )}
      </Async>
    </Page>
  );
}
