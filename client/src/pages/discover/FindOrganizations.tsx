import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { ORG_TYPE_LABELS } from '../../lib/format';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';

export default function FindOrganizations() {
  const [q, setQ] = useState('');
  const orgs = useAsync(() => api.organizations(q.trim() || undefined), [q]);
  return (
    <Page title="Find Clubs / Organizations" section="Discover" back>
      <label htmlFor="org-search" className="sr-only">Search organizations</label>
      <input id="org-search" type="search" className="search" placeholder="Search clubs and organizations" value={q} onChange={(e) => setQ(e.target.value)} />
      <Async state={orgs} empty={(d) => (d.length ? null : 'No organizations match your search.')}>
        {(list) => (
          <ul className="menu">
            {list.map((o) => (
              <li key={o.organization_id}>
                <Link to={`/organizations/${o.organization_id}`}>
                  <span>
                    <strong>{o.organization_name}</strong>
                    <span className="muted small block">{ORG_TYPE_LABELS[o.organization_type]}</span>
                  </span>
                  <span aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Async>
    </Page>
  );
}
