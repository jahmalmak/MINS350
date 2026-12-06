import { Router } from 'express';
import { supabase } from '../db.js';
import { asyncHandler, unwrap, notFound, badRequest, HttpError } from '../errors.js';
import * as v from '../validate.js';

const router = Router();

export const EVENT_SELECT = `
  event_id, creator_user_id, organization_id, category_id, event_name, description,
  start_time, end_time, location_name, address, latitude, longitude,
  category:category_id ( category_id, category_name ),
  organization:organization_id ( organization_id, organization_name, organization_type ),
  creator:creator_user_id ( user_id, name )
`;

const toNumber = (e) => ({ ...e, latitude: Number(e.latitude), longitude: Number(e.longitude) });

function milesBetween(lat1, lng1, lat2, lng2) {
  const rad = (d) => (d * Math.PI) / 180;
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(a));
}

// GET /api/events?category_id=&q=&from=&to=&lat=&lng=&radius_miles=
router.get('/', asyncHandler(async (req, res) => {
  const { category_id, q, from, to, lat, lng, radius_miles } = req.query;
  let query = supabase.from('event').select(EVENT_SELECT).order('start_time');

  if (category_id) query = query.eq('category_id', v.uuid(category_id, 'category_id'));
  query = query.gte('end_time', from ? v.timestamp(from, 'from') : new Date().toISOString());
  if (to) query = query.lte('start_time', v.timestamp(to, 'to'));
  if (q) {
    const term = v.text(q, 'q', { max: 100 }).replace(/[%,()]/g, ' ');
    query = query.or(`event_name.ilike.%${term}%,description.ilike.%${term}%,location_name.ilike.%${term}%`);
  }

  let events = unwrap(await query).map(toNumber);

  if (lat !== undefined || lng !== undefined || radius_miles !== undefined) {
    const la = v.number(lat, 'lat', { min: -90, max: 90 });
    const ln = v.number(lng, 'lng', { min: -180, max: 180 });
    const r = v.number(radius_miles ?? 5, 'radius_miles', { min: 0.1, max: 500 });
    events = events
      .map((e) => ({ ...e, distance_miles: Number(milesBetween(la, ln, e.latitude, e.longitude).toFixed(2)) }))
      .filter((e) => e.distance_miles <= r)
      .sort((a, b) => a.distance_miles - b.distance_miles);
  }
  res.json(events);
}));

async function loadEvent(eventId) {
  const event = unwrap(await supabase.from('event').select(EVENT_SELECT).eq('event_id', eventId).maybeSingle());
  if (!event) throw notFound('Event not found');
  return toNumber(event);
}

router.get('/:eventId', asyncHandler(async (req, res) => {
  const eventId = v.uuid(req.params.eventId, 'eventId');
  const event = await loadEvent(eventId);
  const rsvps = unwrap(await supabase.from('rsvp').select('status').eq('event_id', eventId));
  const { count: savedCount, error } = await supabase
    .from('saved_event').select('saved_event_id', { count: 'exact', head: true }).eq('event_id', eventId);
  if (error) throw new HttpError(500, 'Database error', error.message);
  res.json({
    ...event,
    going_count: rsvps.filter((r) => r.status === 'going').length,
    interested_count: rsvps.filter((r) => r.status === 'interested').length,
    saved_count: savedCount ?? 0,
  });
}));

// Add to Calendar: returns a single-event iCalendar file.
router.get('/:eventId/calendar.ics', asyncHandler(async (req, res) => {
  const event = await loadEvent(v.uuid(req.params.eventId, 'eventId'));
  const fmt = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, (m) => `\\${m}`).replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Student Event App//EN', 'BEGIN:VEVENT',
    `UID:${event.event_id}@student-event-app`, `DTSTAMP:${fmt(new Date().toISOString())}`,
    `DTSTART:${fmt(event.start_time)}`, `DTEND:${fmt(event.end_time)}`,
    `SUMMARY:${esc(event.event_name)}`, `DESCRIPTION:${esc(event.description)}`,
    `LOCATION:${esc(`${event.location_name}, ${event.address}`)}`,
    `GEO:${event.latitude};${event.longitude}`, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  res.type('text/calendar').set('Content-Disposition', `attachment; filename="event-${event.event_id}.ics"`).send(ics);
}));

function eventFields(body, { partial }) {
  const out = {};
  const has = (k) => body[k] !== undefined;
  const need = (k) => !partial || has(k);
  if (need('category_id')) out.category_id = v.uuid(body.category_id, 'category_id');
  if (has('organization_id')) out.organization_id = v.optionalUuid(body.organization_id, 'organization_id');
  if (need('event_name')) out.event_name = v.text(body.event_name, 'event_name', { max: 150 });
  if (need('description')) out.description = v.text(body.description, 'description', { max: 5000 });
  if (need('start_time')) out.start_time = v.timestamp(body.start_time, 'start_time');
  if (need('end_time')) out.end_time = v.timestamp(body.end_time, 'end_time');
  if (need('location_name')) out.location_name = v.text(body.location_name, 'location_name', { max: 150 });
  if (need('address')) out.address = v.text(body.address, 'address', { max: 255 });
  if (need('latitude')) out.latitude = v.number(body.latitude, 'latitude', { min: -90, max: 90 });
  if (need('longitude')) out.longitude = v.number(body.longitude, 'longitude', { min: -180, max: 180 });
  if (out.start_time && out.end_time && new Date(out.end_time) <= new Date(out.start_time)) {
    throw badRequest('end_time must be after start_time');
  }
  return out;
}

// Create / Post Event
router.post('/', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const row = { creator_user_id: v.uuid(body.creator_user_id, 'creator_user_id'), ...eventFields(body, { partial: false }) };
  const created = unwrap(await supabase.from('event').insert(row).select(EVENT_SELECT).single());
  res.status(201).json(toNumber(created));
}));

// Edit Event — only the event's creator may edit it (business rule "Editing Events").
router.put('/:eventId', asyncHandler(async (req, res) => {
  const eventId = v.uuid(req.params.eventId, 'eventId');
  const body = req.body || {};
  const actingUser = v.uuid(body.user_id, 'user_id');
  const existing = await loadEvent(eventId);
  if (existing.creator_user_id !== actingUser) throw new HttpError(403, 'Only the event creator can edit this event');

  const changes = eventFields(body, { partial: true });
  if (!Object.keys(changes).length) throw badRequest('No fields to update');
  const start = changes.start_time || existing.start_time;
  const end = changes.end_time || existing.end_time;
  if (new Date(end) <= new Date(start)) throw badRequest('end_time must be after start_time');

  const updated = unwrap(await supabase.from('event').update(changes).eq('event_id', eventId).select(EVENT_SELECT).single());
  res.json(toNumber(updated));
}));

export default router;
