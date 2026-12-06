import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import { config } from './config.js';

// Server-side only: the service role key bypasses RLS and must never reach the browser.
// `ws` is passed explicitly so the client also starts on Node 18/20 (no native WebSocket).
export const supabase = createClient(config.supabaseUrl, config.serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime: { transport: ws },
});
