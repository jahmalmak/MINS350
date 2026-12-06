import { Router } from 'express';
import { supabase } from '../db.js';
import { asyncHandler, unwrap, notFound } from '../errors.js';
import { EVENT_SELECT } from './events.js';
import * as v from '../validate.js';

const router = Router();
const ORG_SELECT = 'organization_id, organization_name, description, organization_type, contact_email';

router.get('/', asyncHandler(async (req, res) => {
  let query = supabase.from('organization').select(ORG_SELECT).order('organization_name');
  if (req.query.q) {
    const term = v.text(req.query.q, 'q', { max: 100 }).replace(/[%,()]/g, ' ');
    query = query.ilike('organization_name', `%${term}%`);
  }
  res.json(unwrap(await query));
}));

router.get('/:orgId', asyncHandler(async (req, res) => {
  const orgId = v.uuid(req.params.orgId, 'orgId');
  const org = unwrap(await supabase.from('organization').select(ORG_SELECT).eq('organization_id', orgId).maybeSingle());
  if (!org) throw notFound('Organization not found');
  const events = unwrap(await supabase
    .from('event').select(EVENT_SELECT)
    .eq('organization_id', orgId)
    .gte('end_time', new Date().toISOString())
    .order('start_time'));
  res.json({ ...org, events });
}));

export default router;
