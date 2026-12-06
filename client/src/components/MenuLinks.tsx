import { Link } from 'react-router-dom';

export const MenuLinks = ({ items }: { items: { to: string; label: string; sub?: string }[] }) => (
  <ul className="menu">
    {items.map((i) => (
      <li key={i.to}>
        <Link to={i.to}>
          <span>
            <strong>{i.label}</strong>
            {i.sub && <span className="muted small block">{i.sub}</span>}
          </span>
          <span aria-hidden="true">›</span>
        </Link>
      </li>
    ))}
  </ul>
);
