import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useAsync } from '../lib/useAsync';
import { CAMPUS_CENTER, toLocalInput } from '../lib/format';
import type { EventInput, EventItem } from '../types';
import { Field } from './Field';
import { Loading, ErrorState } from './States';

type Values = Record<keyof EventInput, string>;
type Errors = Partial<Record<keyof EventInput, string>>;

const fromEvent = (e?: Partial<EventItem>): Values => ({
  event_name: e?.event_name ?? '',
  category_id: e?.category_id ?? '',
  organization_id: e?.organization_id ?? '',
  description: e?.description ?? '',
  start_time: e?.start_time ? toLocalInput(e.start_time) : '',
  end_time: e?.end_time ? toLocalInput(e.end_time) : '',
  location_name: e?.location_name ?? '',
  address: e?.address ?? '',
  latitude: e?.latitude !== undefined ? String(e.latitude) : '',
  longitude: e?.longitude !== undefined ? String(e.longitude) : '',
});

export function validateEvent(v: Values, { requireFuture }: { requireFuture: boolean }): Errors {
  const errors: Errors = {};
  if (!v.event_name.trim()) errors.event_name = 'Event name is required.';
  else if (v.event_name.trim().length > 150) errors.event_name = 'Keep the name under 150 characters.';
  if (!v.category_id) errors.category_id = 'Pick a category.';
  if (!v.description.trim()) errors.description = 'Description is required.';
  else if (v.description.trim().length < 10) errors.description = 'Add a little more detail (10+ characters).';
  if (!v.start_time) errors.start_time = 'Start date and time are required.';
  else if (requireFuture && new Date(v.start_time) < new Date()) errors.start_time = 'Start time must be in the future.';
  if (!v.end_time) errors.end_time = 'End date and time are required.';
  else if (v.start_time && new Date(v.end_time) <= new Date(v.start_time)) errors.end_time = 'End time must be after the start time.';
  if (!v.location_name.trim()) errors.location_name = 'Location name is required.';
  if (!v.address.trim()) errors.address = 'Address is required.';
  const lat = Number(v.latitude);
  const lng = Number(v.longitude);
  if (v.latitude === '' || Number.isNaN(lat) || lat < -90 || lat > 90) errors.latitude = 'Latitude must be between -90 and 90.';
  if (v.longitude === '' || Number.isNaN(lng) || lng < -180 || lng > 180) errors.longitude = 'Longitude must be between -180 and 180.';
  return errors;
}

export const toInput = (v: Values): EventInput => ({
  event_name: v.event_name.trim(),
  category_id: v.category_id,
  organization_id: v.organization_id || null,
  description: v.description.trim(),
  start_time: new Date(v.start_time).toISOString(),
  end_time: new Date(v.end_time).toISOString(),
  location_name: v.location_name.trim(),
  address: v.address.trim(),
  latitude: Number(v.latitude),
  longitude: Number(v.longitude),
});

export function EventForm({ initial, submitLabel, requireFuture, busy, onSubmit }: {
  initial?: Partial<EventItem>;
  submitLabel: string;
  requireFuture: boolean;
  busy?: boolean;
  onSubmit: (input: EventInput) => void;
}) {
  const lookups = useAsync(() => Promise.all([api.categories(), api.organizations()]), []);
  const [values, setValues] = useState<Values>(() => fromEvent(initial));
  const [errors, setErrors] = useState<Errors>({});

  if (lookups.loading) return <Loading />;
  if (lookups.error || !lookups.data) return <ErrorState message={lookups.error || 'Could not load form'} onRetry={lookups.reload} />;
  const [categories, organizations] = lookups.data;

  const set = (k: keyof EventInput) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateEvent(values, { requireFuture });
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(toInput(values));
  };

  const input = (k: keyof EventInput, type = 'text', extra: Record<string, unknown> = {}) => (
    <input id={k} type={type} value={values[k]} onChange={set(k)} aria-invalid={!!errors[k]}
      aria-describedby={errors[k] ? `${k}-error` : undefined} {...extra} />
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="Event name *" id="event_name" error={errors.event_name}>{input('event_name', 'text', { maxLength: 150 })}</Field>
      <Field label="Category *" id="category_id" error={errors.category_id}>
        <select id="category_id" value={values.category_id} onChange={set('category_id')} aria-invalid={!!errors.category_id}>
          <option value="">Select a category</option>
          {categories.map((c) => <option key={c.category_id} value={c.category_id}>{c.category_name}</option>)}
        </select>
      </Field>
      <Field label="Host organization" id="organization_id" hint="Optional">
        <select id="organization_id" value={values.organization_id} onChange={set('organization_id')}>
          <option value="">No organization (personal event)</option>
          {organizations.map((o) => <option key={o.organization_id} value={o.organization_id}>{o.organization_name}</option>)}
        </select>
      </Field>
      <Field label="Description *" id="description" error={errors.description}>
        <textarea id="description" rows={4} value={values.description} onChange={set('description')} aria-invalid={!!errors.description} />
      </Field>
      <div className="row">
        <Field label="Starts *" id="start_time" error={errors.start_time}>{input('start_time', 'datetime-local')}</Field>
        <Field label="Ends *" id="end_time" error={errors.end_time}>{input('end_time', 'datetime-local')}</Field>
      </div>
      <Field label="Location name *" id="location_name" error={errors.location_name}>{input('location_name')}</Field>
      <Field label="Address *" id="address" error={errors.address}>{input('address')}</Field>
      <div className="row">
        <Field label="Latitude *" id="latitude" error={errors.latitude}>{input('latitude', 'number', { step: 'any' })}</Field>
        <Field label="Longitude *" id="longitude" error={errors.longitude}>{input('longitude', 'number', { step: 'any' })}</Field>
      </div>
      <button type="button" className="btn link" onClick={() => setValues((v) => ({ ...v, latitude: String(CAMPUS_CENTER.lat), longitude: String(CAMPUS_CENTER.lng) }))}>
        Use campus center for map location
      </button>
      <button type="submit" className="btn primary block" disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
}
