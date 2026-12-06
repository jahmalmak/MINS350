import type { EventInput } from '../../types';

// The Create Event draft is handed to Post Event through sessionStorage.
const KEY = 'sea.eventDraft';
export const saveDraft = (d: EventInput) => sessionStorage.setItem(KEY, JSON.stringify(d));
export const clearDraft = () => sessionStorage.removeItem(KEY);
export function loadDraft(): EventInput | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
}
