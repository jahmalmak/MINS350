import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { useSession } from './lib/session';
import { AppLayout } from './components/Layout';
import { Loading } from './components/States';
import Welcome from './pages/Welcome';
import DiscoverHome from './pages/discover/DiscoverHome';
import BrowseEvents from './pages/discover/BrowseEvents';
import FilterEvents from './pages/discover/FilterEvents';
import EventDetails from './pages/discover/EventDetails';
import BrowseMap from './pages/discover/BrowseMap';
import ShareEvent from './pages/discover/ShareEvent';
import FindOrganizations from './pages/discover/FindOrganizations';
import OrganizationProfile from './pages/discover/OrganizationProfile';
import ProfileHome from './pages/profile/ProfileHome';
import CreateProfile from './pages/profile/CreateProfile';
import EditProfile from './pages/profile/EditProfile';
import SelectInterests from './pages/profile/SelectInterests';
import ProfilePreferences from './pages/profile/ProfilePreferences';
import MyEventsHome from './pages/myevents/MyEventsHome';
import SaveEvent from './pages/myevents/SaveEvent';
import SavedEvents from './pages/myevents/SavedEvents';
import RsvpEvent from './pages/myevents/RsvpEvent';
import AddToCalendar from './pages/myevents/AddToCalendar';
import ManageHome from './pages/manage/ManageHome';
import CreateEvent from './pages/manage/CreateEvent';
import PostEvent from './pages/manage/PostEvent';
import EditEvent from './pages/manage/EditEvent';
import NotificationsPage from './pages/notifications/NotificationsPage';

function RequireProfile() {
  const { userId, user, loading } = useSession();
  const location = useLocation();
  if (!userId) return <Navigate to="/welcome" replace state={{ from: location.pathname + location.search }} />;
  if (loading && !user) return <Loading />;
  return <Outlet />;
}

// Routes map 1:1 to the Specification 2 site map (see README for the table).
export default function App() {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />
      <Route element={<AppLayout />}>
        <Route path="/profile/create" element={<CreateProfile />} />
        <Route element={<RequireProfile />}>
          <Route path="/" element={<DiscoverHome />} />
          <Route path="/discover/browse" element={<BrowseEvents />} />
          <Route path="/discover/filter" element={<FilterEvents />} />
          <Route path="/events/:eventId" element={<EventDetails />} />
          <Route path="/discover/map" element={<BrowseMap />} />
          <Route path="/events/:eventId/share" element={<ShareEvent />} />
          <Route path="/discover/organizations" element={<FindOrganizations />} />
          <Route path="/organizations/:orgId" element={<OrganizationProfile />} />

          <Route path="/profile" element={<ProfileHome />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/profile/interests" element={<SelectInterests />} />
          <Route path="/profile/preferences" element={<ProfilePreferences />} />

          <Route path="/my-events" element={<MyEventsHome />} />
          <Route path="/my-events/save" element={<SaveEvent />} />
          <Route path="/my-events/saved" element={<SavedEvents />} />
          <Route path="/my-events/rsvp" element={<RsvpEvent />} />
          <Route path="/my-events/calendar" element={<AddToCalendar />} />

          <Route path="/manage" element={<ManageHome />} />
          <Route path="/manage/create" element={<CreateEvent />} />
          <Route path="/manage/post" element={<PostEvent />} />
          <Route path="/manage/edit/:eventId" element={<EditEvent />} />

          <Route path="/notifications" element={<NotificationsPage title="Notification Center" />} />
          <Route path="/notifications/reminders" element={<NotificationsPage title="Event Reminder" type="event_reminder" />} />
          <Route path="/notifications/saved" element={<NotificationsPage title="Saved Event Reminders" type="saved_event_reminder" />} />
          <Route path="/notifications/nearby" element={<NotificationsPage title="Nearby Event Alerts" type="nearby_event_alert" />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
