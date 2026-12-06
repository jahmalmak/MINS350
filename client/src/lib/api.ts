// The only module that performs network calls. The browser talks to the local API, never to Supabase.
import type {
  AppNotification, Category, EventDetail, EventInput, EventItem, NotificationType, Organization,
  Rsvp, RsvpStatus, SavedEvent, UserProfile, UserSummary,
} from '../types';

export const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init.headers || {}) },
    });
  } catch {
    throw new ApiError(0, `Cannot reach the API at ${API_URL}. Is it running?`);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body.error || `Request failed (${res.status})`);
  return body as T;
}

const qs = (params: Record<string, string | number | undefined>) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== '') as [string, string][];
  return entries.length ? `?${new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))}` : '';
};

const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) });

export interface EventFilters {
  category_id?: string;
  q?: string;
  to?: string;
  lat?: number;
  lng?: number;
  radius_miles?: number;
}

export const api = {
  categories: () => request<Category[]>('/categories'),

  events: (filters: EventFilters = {}) => request<EventItem[]>(`/events${qs({ ...filters })}`),
  event: (id: string) => request<EventDetail>(`/events/${id}`),
  calendarUrl: (id: string) => `${API_URL}/events/${id}/calendar.ics`,
  createEvent: (creatorUserId: string, input: EventInput) =>
    request<EventItem>('/events', json('POST', { creator_user_id: creatorUserId, ...input })),
  updateEvent: (id: string, userId: string, input: Partial<EventInput>) =>
    request<EventItem>(`/events/${id}`, json('PUT', { user_id: userId, ...input })),

  organizations: (q?: string) => request<Organization[]>(`/organizations${qs({ q })}`),
  organization: (id: string) => request<Organization & { events: EventItem[] }>(`/organizations/${id}`),

  users: () => request<Omit<UserSummary, 'email'>[]>('/users'),
  user: (id: string) => request<UserProfile>(`/users/${id}`),
  createUser: (input: { name: string; email: string; role: 'student' | 'organizer' }) =>
    request<UserProfile>('/users', json('POST', input)),
  updateUser: (id: string, input: { name: string; email: string; role?: 'student' | 'organizer' }) =>
    request<UserProfile>(`/users/${id}`, json('PUT', input)),
  setInterests: (id: string, categoryIds: string[]) =>
    request<UserProfile>(`/users/${id}/interests`, json('PUT', { category_ids: categoryIds })),

  myEvents: (userId: string) => request<EventItem[]>(`/users/${userId}/events`),

  savedEvents: (userId: string) => request<SavedEvent[]>(`/users/${userId}/saved-events`),
  saveEvent: (userId: string, eventId: string) =>
    request<unknown>(`/users/${userId}/saved-events`, json('POST', { event_id: eventId })),
  unsaveEvent: (userId: string, eventId: string) =>
    request<void>(`/users/${userId}/saved-events/${eventId}`, { method: 'DELETE' }),

  rsvps: (userId: string) => request<Rsvp[]>(`/users/${userId}/rsvps`),
  setRsvp: (userId: string, eventId: string, status: RsvpStatus) =>
    request<unknown>(`/users/${userId}/rsvps/${eventId}`, json('PUT', { status })),
  cancelRsvp: (userId: string, eventId: string) =>
    request<void>(`/users/${userId}/rsvps/${eventId}`, { method: 'DELETE' }),

  notifications: (userId: string, type?: NotificationType) =>
    request<AppNotification[]>(`/users/${userId}/notifications${qs({ type })}`),
  markNotification: (id: string, isRead: boolean) =>
    request<AppNotification>(`/notifications/${id}`, json('PATCH', { is_read: isRead })),
};
