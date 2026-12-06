import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { useAsync } from '../lib/useAsync';
import { Async } from '../components/States';

export default function Welcome() {
  const { userId, signIn } = useSession();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from || '/';
  const users = useAsync(() => api.users(), []);
  if (userId) return <Navigate to="/" replace />;

  return (
    <div className="welcome">
      <div className="hero">
        <p className="section-label light">Prototype 2</p>
        <h1>Student Event App</h1>
        <p>Find events, clubs and activities on campus and around town.</p>
      </div>
      <div className="page">
        <Link to="/profile/create" className="btn primary block">Create Profile</Link>
        <h2>Or continue as a demo student</h2>
        <Async state={users} empty={(d) => (d.length ? null : 'No profiles yet. Create one above.')}>
          {(list) => (
            <ul className="menu">
              {list.map((u) => (
                <li key={u.user_id}>
                  <button className="menu-btn" onClick={() => { signIn(u.user_id); navigate(from); }}>
                    <span>
                      <strong>{u.name}</strong>
                      <span className="muted small block">{u.role}</span>
                    </span>
                    <span aria-hidden="true">›</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Async>
      </div>
    </div>
  );
}
