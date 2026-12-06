import { Router } from 'express';
import { supabase } from '../db.js';
import { asyncHandler, unwrap, notFound, badRequest } from '../errors.js';
import { EVENT_SELECT } from './events.js';
import * as v from '../validate.js';

const router = Router();
const ROLES = ['student', 'organizer', 'admin'];
const RSVP_STATUSES = ['going', 'interested', 'not_going'];
const NOTIFICATION_TYPES = ['event_reminder', 'saved_event_reminder', 'nearby_event_alert'];
const USER_SELECT = `user_id, name, email, role, created_at,
  interests:user_interest ( user_interest_id, category:category_id ( category_id, category_name ) )`;

async function requireUser(userId) {
  const user = unwrap(await supabase.from('user_profile').select(USER_SELECT).eq('user_id', userId).maybeSingle());
  if (!user) throw notFound('User not found');
  return user;
}

const userParam = (req) => v.uuid(req.params.userId, 'userId');

// Demo "log in as" list; no auth in Prototype 2.
router.get('/', asyncHandler(async (req, res) => {
  res.json(unwrap(await supabase.from('user_profile').select('user_id, name, role').order('name')));
}));

// Create Profile
router.post('/', asyncHandler(async (req, res) => {
  const body = req.body || {};
  const row = {
    name: v.text(body.name, 'name', { max: 120 }),
    email: v.email(body.email),
    role: body.role === undefined ? 'student' : v.oneOf(body.role, 'role', ROLES.filter((r) => r !== 'admin')),
  };
  const created = unwrap(await supabase.from('user_profile').insert(row).select('user_id').single());
  res.status(201).json(await requireUser(created.user_id));
}));

router.get('/:userId', asyncHandler(async (req, res) => {
  res.json(await requireUser(userParam(req)));
}));

// Edit Profile
router.put('/:userId', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  const body = req.body || {};
  const changes = {};
  if (body.name !== undefined) changes.name = v.text(body.name, 'name', { max: 120 });
  if (body.email !== undefined) changes.email = v.email(body.email);
  if (body.role !== undefined) changes.role = v.oneOf(body.role, 'role', ['student', 'organizer']);
  if (!Object.keys(changes).length) throw badRequest('No fields to update');
  unwrap(await supabase.from('user_profile').update(changes).eq('user_id', userId));
  res.json(await requireUser(userId));
}));

// Select Interests: replaces the user's interest list.
router.put('/:userId/interests', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  const ids = req.body?.category_ids;
  if (!Array.isArray(ids)) throw badRequest('category_ids must be an array of UUIDs');
  const unique = [...new Set(ids.map((id) => v.uuid(id, 'category_ids[]')))];
  if (unique.length) {
    const found = unwrap(await supabase.from('category').select('category_id').in('category_id', unique));
    if (found.length !== unique.length) throw badRequest('category_ids contains an unknown category');
  }
  unwrap(await supabase.from('user_interest').delete().eq('user_id', userId));
  if (unique.length) {
    unwrap(await supabase.from('user_interest').insert(unique.map((category_id) => ({ user_id: userId, category_id }))));
  }
  res.json(await requireUser(userId));
}));

// My Posted Events
router.get('/:userId/events', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  res.json(unwrap(await supabase.from('event').select(EVENT_SELECT).eq('creator_user_id', userId).order('start_time')));
}));

// Saved events
router.get('/:userId/saved-events', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  res.json(unwrap(await supabase
    .from('saved_event')
    .select(`saved_event_id, saved_at, event:event_id ( ${EVENT_SELECT} )`)
    .eq('user_id', userId)
    .order('saved_at', { ascending: false })));
}));

router.post('/:userId/saved-events', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  const eventId = v.uuid(req.body?.event_id, 'event_id');
  const created = unwrap(await supabase
    .from('saved_event').insert({ user_id: userId, event_id: eventId })
    .select('saved_event_id, user_id, event_id, saved_at').single());
  res.status(201).json(created);
}));

router.delete('/:userId/saved-events/:eventId', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  const eventId = v.uuid(req.params.eventId, 'eventId');
  const deleted = unwrap(await supabase.from('saved_event').delete().eq('user_id', userId).eq('event_id', eventId).select('saved_event_id'));
  if (!deleted.length) throw notFound('Saved event not found');
  res.status(204).end();
}));

// RSVPs
router.get('/:userId/rsvps', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  res.json(unwrap(await supabase
    .from('rsvp')
    .select(`rsvp_id, status, responded_at, event:event_id ( ${EVENT_SELECT} )`)
    .eq('user_id', userId)
    .order('responded_at', { ascending: false })));
}));

// Join / RSVP: creates or updates the user's single RSVP for the event.
router.put('/:userId/rsvps/:eventId', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  const eventId = v.uuid(req.params.eventId, 'eventId');
  await requireUser(userId);
  const status = v.oneOf(req.body?.status ?? 'going', 'status', RSVP_STATUSES);
  const row = unwrap(await supabase
    .from('rsvp')
    .upsert({ user_id: userId, event_id: eventId, status, responded_at: new Date().toISOString() }, { onConflict: 'user_id,event_id' })
    .select('rsvp_id, user_id, event_id, status, responded_at').single());
  res.json(row);
}));

router.delete('/:userId/rsvps/:eventId', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  const eventId = v.uuid(req.params.eventId, 'eventId');
  const deleted = unwrap(await supabase.from('rsvp').delete().eq('user_id', userId).eq('event_id', eventId).select('rsvp_id'));
  if (!deleted.length) throw notFound('RSVP not found');
  res.status(204).end();
}));

// Notification Center
router.get('/:userId/notifications', asyncHandler(async (req, res) => {
  const userId = userParam(req);
  await requireUser(userId);
  let query = supabase
    .from('notification')
    .select('notification_id, user_id, event_id, notification_type, message, is_read, created_at, event:event_id ( event_id, event_name, start_time, location_name )')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (req.query.type) query = query.eq('notification_type', v.oneOf(req.query.type, 'type', NOTIFICATION_TYPES));
  res.json(unwrap(await query));
}));

export default router;
