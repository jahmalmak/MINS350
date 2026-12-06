import { Router } from 'express';
import { supabase } from '../db.js';
import { asyncHandler, unwrap } from '../errors.js';

const router = Router();

router.get('/health', asyncHandler(async (req, res) => {
  unwrap(await supabase.from('category').select('category_id').limit(1));
  res.json({ status: 'ok', database: 'connected' });
}));

router.get('/categories', asyncHandler(async (req, res) => {
  const data = unwrap(await supabase
    .from('category')
    .select('category_id, category_name, description, is_active')
    .eq('is_active', true)
    .order('category_name'));
  res.json(data);
}));

export default router;
