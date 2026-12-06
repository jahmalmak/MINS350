import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import type { ReactNode } from 'react';

const TABS = [
  { to: '/', label: 'Discover', icon: '⌂', end: true, match: ['/discover', '/events', '/organizations'] },
  { to: '/my-events', label: 'My Events', icon: '★', end: false, match: [] },
  { to: '/manage', label: 'Manage', icon: '+', end: false, match: [] },
  { to: '/notifications', label: 'Alerts', icon: '♪', end: false, match: [] },
  { to: '/profile', label: 'Profile', icon: '☺', end: false, match: [] },
];

export function AppLayout() {
  return (
    <div className="app">
      <main className="content">
        <Outlet />
      </main>
      <nav className="tabbar" aria-label="Main navigation">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              `tab${isActive || t.match.some((m) => window.location.pathname.startsWith(m)) ? ' active' : ''}`}
          >
            <span className="tab-icon" aria-hidden="true">{t.icon}</span>
            <span>{t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

// Every page shows a clear title that matches the site map label.
export function Page({ title, section, back, children, actions }: {
  title: string;
  section?: string;
  back?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <section className="page">
      <header className="page-header">
        {back && (
          <button className="back" onClick={() => navigate(-1)} aria-label="Go back">‹ Back</button>
        )}
        {section && <p className="section-label">{section}</p>}
        <div className="title-row">
          <h1>{title}</h1>
          {actions}
        </div>
      </header>
      {children}
    </section>
  );
}
