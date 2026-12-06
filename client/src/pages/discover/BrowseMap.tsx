import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup } from 'react-leaflet';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/useAsync';
import { CAMPUS_CENTER, fmtDateTime } from '../../lib/format';
import { loadPreferences } from '../../lib/preferences';
import { Page } from '../../components/Layout';
import { Async } from '../../components/States';
import { EventCard } from '../../components/EventCard';

export default function BrowseMap() {
  const [params] = useSearchParams();
  const focus = params.get('focus');
  const [center, setCenter] = useState(CAMPUS_CENTER);
  const [usingGps, setUsingGps] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [radius, setRadius] = useState(() => loadPreferences().radiusMiles);
  useEffect(() => {
    if (!focus) return;
    api.event(focus).then((e) => setCenter({ lat: e.latitude, lng: e.longitude })).catch(() => undefined);
  }, [focus]);
  const events = useAsync(() => api.events({ lat: center.lat, lng: center.lng, radius_miles: radius }), [center.lat, center.lng, radius]);

  // Location is requested only when the student taps the button; campus center is the fallback.
  const useMyLocation = () => {
    if (!navigator.geolocation) return setGeoError('Location is not available on this device.');
    navigator.geolocation.getCurrentPosition(
      (p) => { setCenter({ lat: p.coords.latitude, lng: p.coords.longitude }); setUsingGps(true); setGeoError(null); },
      () => setGeoError('Location permission denied. Showing events near campus.'),
    );
  };

  return (
    <Page title="Browse Map" section="Discover" back>
      <div className="row filter-row">
        <label htmlFor="radius">Within</label>
        <select id="radius" value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
          {[1, 5, 10, 25].map((r) => <option key={r} value={r}>{r} mile{r > 1 ? 's' : ''}</option>)}
        </select>
        <button className="btn link" onClick={useMyLocation}>{usingGps ? 'Using your location' : 'Use my location'}</button>
      </div>
      {geoError && <p className="muted small">{geoError}</p>}
      <div className="map" aria-label="Map of nearby events">
        <MapContainer center={[center.lat, center.lng]} zoom={14} scrollWheelZoom={false} key={`${center.lat},${center.lng}`}>
          <TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <Circle center={[center.lat, center.lng]} radius={radius * 1609.34} pathOptions={{ color: '#2B5797', fillOpacity: 0.05 }} />
          {events.data?.map((e) => (
            <CircleMarker key={e.event_id} center={[e.latitude, e.longitude]} radius={focus === e.event_id ? 12 : 9}
              pathOptions={{ color: '#fff', weight: 2, fillColor: focus === e.event_id ? '#C2410C' : '#2B5797', fillOpacity: 1 }}>
              <Popup>
                <strong>{e.event_name}</strong><br />{fmtDateTime(e.start_time)}<br />
                <Link to={`/events/${e.event_id}`}>View details</Link>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <Async state={events} empty={(d) => (d.length ? null : `No events within ${radius} miles.`)}>
        {(list) => (
          <div className="list">
            {list.map((e) => <EventCard key={e.event_id} event={e} highlight={focus === e.event_id} />)}
          </div>
        )}
      </Async>
    </Page>
  );
}
