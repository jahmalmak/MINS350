import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useSession } from '../../lib/session';
import { useAsync } from '../../lib/useAsync';
import { loadPreferences } from '../../lib/preferences';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventList } from '../../components/EventCard';
import { CategoryChips } from '../../components/CategoryChips';
import { MenuLinks } from '../../components/MenuLinks';

export default function DiscoverHome() {
  const { user } = useSession();
  const navigate = useNavigate();
  const data = useAsync(() => Promise.all([api.categories(), api.events()]), []);
  const interestIds = new Set(user?.interests.map((i) => i.category.category_id));
  const recommendedFirst = loadPreferences().showRecommendedFirst;

  return (
    <Page title="Discover / Home">
      <p className="lead">Hi {user?.name.split(' ')[0]}, here is what's happening around campus.</p>
      <Async state={data}>
        {([categories, events]) => {
          const picks = events.filter((e) => interestIds.has(e.category_id));
          const upcoming = recommendedFirst ? [...picks, ...events.filter((e) => !interestIds.has(e.category_id))] : events;
          return (
            <>
              <CategoryChips categories={categories} selected={null}
                onSelect={(id) => navigate(id ? `/discover/filter?category=${id}` : '/discover/browse')} />
              <MenuLinks items={[
                { to: '/discover/browse', label: 'Browse Events', sub: `${events.length} upcoming events` },
                { to: '/discover/filter', label: 'Filter Events', sub: 'By category and date' },
                { to: '/discover/map', label: 'Browse Map', sub: 'See events near you' },
                { to: '/discover/organizations', label: 'Find Clubs / Organizations' },
              ]} />
              <h2>{picks.length && recommendedFirst ? 'Recommended for you' : 'Coming up'}</h2>
              {upcoming.length ? <EventList events={upcoming.slice(0, 3)} /> : <p className="state empty">No upcoming events yet.</p>}
              <Link to="/discover/browse" className="btn secondary block">See all events</Link>
            </>
          );
        }}
      </Async>
    </Page>
  );
}
