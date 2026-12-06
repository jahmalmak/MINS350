import { useNavigate } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { Page } from '../../components/Layout';
import { Loading } from '../../components/States';
import { MenuLinks } from '../../components/MenuLinks';

export default function ProfileHome() {
  const { user, signOut } = useSession();
  const navigate = useNavigate();
  if (!user) return <Loading />;
  return (
    <Page title="Profile">
      <div className="card profile-card">
        <div className="avatar" aria-hidden="true">{user.name.split(' ').map((p) => p[0]).join('').slice(0, 2)}</div>
        <div>
          <h2 className="detail-title">{user.name}</h2>
          <p className="muted small">{user.email}</p>
          <p className="small">Role: {user.role}</p>
        </div>
      </div>
      <h2>Interests</h2>
      <div className="chips">
        {user.interests.length
          ? user.interests.map((i) => <span key={i.user_interest_id} className="chip">{i.category.category_name}</span>)
          : <span className="muted">No interests selected yet.</span>}
      </div>
      <MenuLinks items={[
        { to: '/profile/create', label: 'Create Profile', sub: 'Add another student profile' },
        { to: '/profile/edit', label: 'Edit Profile', sub: 'Name, email and role' },
        { to: '/profile/interests', label: 'Select Interests', sub: 'Categories you care about' },
        { to: '/profile/preferences', label: 'Profile Preferences', sub: 'Distance and notifications' },
      ]} />
      <button className="btn secondary block" onClick={() => { signOut(); navigate('/welcome'); }}>Log Out</button>
    </Page>
  );
}
