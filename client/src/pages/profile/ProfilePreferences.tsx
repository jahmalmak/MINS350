import { useState, type FormEvent } from 'react';
import { loadPreferences, savePreferences, type Preferences } from '../../lib/preferences';
import { Page } from '../../components/Layout';
import { Field, FormMessage } from '../../components/Field';

export default function ProfilePreferences() {
  const [p, setP] = useState<Preferences>(loadPreferences);
  const [radius, setRadius] = useState(String(p.radiusMiles));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const toggle = (k: keyof Preferences) => (e: { target: { checked: boolean } }) => {
    setP({ ...p, [k]: e.target.checked });
    setSaved(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const r = Number(radius);
    if (!Number.isInteger(r) || r < 1 || r > 50) {
      setError('Distance must be a whole number from 1 to 50 miles.');
      return;
    }
    setError(null);
    const next = { ...p, radiusMiles: r };
    savePreferences(next);
    setP(next);
    setSaved(true);
  };

  const check = (k: keyof Preferences, label: string) => (
    <label className="toggle">
      <input type="checkbox" checked={p[k] as boolean} onChange={toggle(k)} />
      {label}
    </label>
  );

  return (
    <Page title="Profile Preferences" section="Profile" back>
      <form className="form" onSubmit={submit} noValidate>
        <Field label="Nearby distance (miles) *" id="radius" error={error ?? undefined} hint="Used by Browse Map and Nearby Event Alerts">
          <input id="radius" type="number" min={1} max={50} value={radius} aria-invalid={!!error}
            onChange={(e) => { setRadius(e.target.value); setSaved(false); }} />
        </Field>
        <fieldset className="field">
          <legend>Discover</legend>
          {check('showRecommendedFirst', 'Show events matching my interests first')}
        </fieldset>
        <fieldset className="field">
          <legend>Notifications</legend>
          {check('eventReminders', 'Event reminders for RSVPs')}
          {check('savedEventReminders', 'Reminders for saved events')}
          {check('nearbyAlerts', 'Nearby event alerts')}
        </fieldset>
        {saved && <FormMessage kind="success">Preferences saved on this device.</FormMessage>}
        <button className="btn primary block" type="submit">Save preferences</button>
      </form>
    </Page>
  );
}
