import { Router } from 'express';
import { supabase } from '../db.js';
import { asyncHandler, unwrap, notFound, badRequest } from '../errors.js';
import * as v from '../validate.js';

const router = Router();

// Mark a notification read / unread.
router.patch('/:notificationId', asyncHandler(async (req, res) => {
  const id = v.uuid(req.params.notificationId, 'notificationId');
  if (typeof req.body?.is_read !== 'boolean') throw badRequest('is_read must be true or false');
  const rows = unwrap(await supabase
    .from('notification').update({ is_read: req.body.is_read }).eq('notification_id', id)
    .select('notification_id, user_id, event_id, notification_type, message, is_read, created_at'));
  if (!rows.length) throw notFound('Notification not found');
  res.json(rows[0]);
}));

export default router;
