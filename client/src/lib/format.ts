import type { NotificationType, RsvpStatus } from '../types';

export const CAMPUS_CENTER = { lat: 37.3352, lng: -121.8811 };

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

export const fmtRange = (start: string, end: string) => `${fmtDateTime(start)} – ${fmtTime(end)}`;

// <input type="datetime-local"> works in local time without a zone suffix.
export const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const RSVP_LABELS: Record<RsvpStatus, string> = {
  going: 'Going',
  interested: 'Interested',
  not_going: 'Not going',
};

export const NOTIFICATION_LABELS: Record<NotificationType, string> = {
  event_reminder: 'Event Reminder',
  saved_event_reminder: 'Saved Event Reminder',
  nearby_event_alert: 'Nearby Event Alert',
};

export const ORG_TYPE_LABELS: Record<string, string> = {
  club: 'Student club',
  school_department: 'School department',
  business: 'Local business',
  community: 'Community group',
};

export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
