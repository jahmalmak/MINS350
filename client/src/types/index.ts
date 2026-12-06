// Shapes returned by the local API; column names match db/01_schema.sql.
export interface Category {
  category_id: string;
  category_name: string;
  description: string | null;
  is_active: boolean;
}

export interface Organization {
  organization_id: string;
  organization_name: string;
  description: string | null;
  organization_type: 'club' | 'school_department' | 'business' | 'community';
  contact_email: string | null;
}

export interface EventItem {
  event_id: string;
  creator_user_id: string;
  organization_id: string | null;
  category_id: string;
  event_name: string;
  description: string;
  start_time: string;
  end_time: string;
  location_name: string;
  address: string;
  latitude: number;
  longitude: number;
  category: { category_id: string; category_name: string } | null;
  organization: { organization_id: string; organization_name: string; organization_type: string } | null;
  creator: { user_id: string; name: string } | null;
  distance_miles?: number;
}

export interface EventDetail extends EventItem {
  going_count: number;
  interested_count: number;
  saved_count: number;
}

export type Role = 'student' | 'organizer' | 'admin';

export interface UserSummary {
  user_id: string;
  name: string;
  email: string;
  role: Role;
}

export interface UserProfile extends UserSummary {
  created_at: string;
  interests: { user_interest_id: string; category: { category_id: string; category_name: string } }[];
}

export interface SavedEvent {
  saved_event_id: string;
  saved_at: string;
  event: EventItem;
}

export type RsvpStatus = 'going' | 'interested' | 'not_going';

export interface Rsvp {
  rsvp_id: string;
  status: RsvpStatus;
  responded_at: string;
  event: EventItem;
}

export type NotificationType = 'event_reminder' | 'saved_event_reminder' | 'nearby_event_alert';

export interface AppNotification {
  notification_id: string;
  user_id: string;
  event_id: string | null;
  notification_type: NotificationType;
  message: string;
  is_read: boolean;
  created_at: string;
  event: { event_id: string; event_name: string; start_time: string; location_name: string } | null;
}

export interface EventInput {
  category_id: string;
  organization_id: string | null;
  event_name: string;
  description: string;
  start_time: string;
  end_time: string;
  location_name: string;
  address: string;
  latitude: number;
  longitude: number;
}
