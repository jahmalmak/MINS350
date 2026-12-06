-- Student Event App — seed data (fake people only). Run after 01_schema.sql.
-- Fixed UUIDs keep relationships readable; event times are relative to now()
-- so the events stay "upcoming" whenever the script is run.

BEGIN;

TRUNCATE notification, rsvp, saved_event, event, organization, user_interest, category, user_profile;

INSERT INTO user_profile (user_id, name, email, role) VALUES
 ('a0000000-0000-4000-8000-000000000001', 'Maya Thompson',  'maya.thompson@student.example.edu',  'student'),
 ('a0000000-0000-4000-8000-000000000002', 'Jordan Rivera',  'jordan.rivera@student.example.edu',  'organizer'),
 ('a0000000-0000-4000-8000-000000000003', 'Priya Patel',    'priya.patel@student.example.edu',    'student'),
 ('a0000000-0000-4000-8000-000000000004', 'Marcus Lee',     'marcus.lee@student.example.edu',     'organizer'),
 ('a0000000-0000-4000-8000-000000000005', 'Dana Brooks',    'dana.brooks@staff.example.edu',      'admin');

INSERT INTO category (category_id, category_name, description) VALUES
 ('c0000000-0000-4000-8000-000000000001', 'Social',            'Mixers, game nights and hangouts'),
 ('c0000000-0000-4000-8000-000000000002', 'Sports',            'Intramurals, pickup games and fitness'),
 ('c0000000-0000-4000-8000-000000000003', 'Clubs',             'Student club meetings and showcases'),
 ('c0000000-0000-4000-8000-000000000004', 'Volunteer',         'Service projects and community clean-ups'),
 ('c0000000-0000-4000-8000-000000000005', 'Career/Networking', 'Career fairs, workshops and employer panels');

INSERT INTO user_interest (user_interest_id, user_id, category_id) VALUES
 ('80000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001'),
 ('80000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000005'),
 ('80000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000002'),
 ('80000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000004'),
 ('80000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000003');

INSERT INTO organization (organization_id, organization_name, description, organization_type, contact_email) VALUES
 ('b0000000-0000-4000-8000-000000000001', 'Transfer Student Association', 'Helps new and transfer students meet people and find their way around campus.', 'club',              'tsa@student.example.edu'),
 ('b0000000-0000-4000-8000-000000000002', 'Campus Recreation',            'Runs intramural leagues, pickup games and fitness classes.',                    'school_department', 'rec@example.edu'),
 ('b0000000-0000-4000-8000-000000000003', 'Career Center',                'Career fairs, resume reviews and employer networking nights.',                  'school_department', 'careers@example.edu'),
 ('b0000000-0000-4000-8000-000000000004', 'Green Spartans Volunteers',    'Student volunteers for park clean-ups and food drives.',                        'club',              'green@student.example.edu'),
 ('b0000000-0000-4000-8000-000000000005', 'Downtown Coffee Collective',   'Local cafe that hosts open-mic and study nights for students.',                 'business',          'hello@coffee.example.com');

INSERT INTO event (event_id, creator_user_id, organization_id, category_id, event_name, description,
                   start_time, end_time, location_name, address, latitude, longitude) VALUES
 ('e0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'c0000000-0000-4000-8000-000000000001',
  'Transfer Student Welcome Mixer', 'Meet other transfer students, grab free snacks and learn about clubs on campus.',
  date_trunc('day', now()) + interval '2 days 18 hours', date_trunc('day', now()) + interval '2 days 20 hours',
  'Student Union Ballroom', '211 S 9th St, San Jose, CA 95112', 37.336350, -121.880810),
 ('e0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000002', 'c0000000-0000-4000-8000-000000000002',
  'Intramural Basketball Pickup Night', 'Open pickup games for all skill levels. Bring your student ID.',
  date_trunc('day', now()) + interval '3 days 19 hours', date_trunc('day', now()) + interval '3 days 21 hours',
  'Spartan Recreation Center', '290 S 7th St, San Jose, CA 95112', 37.334050, -121.880150),
 ('e0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000004', 'b0000000-0000-4000-8000-000000000003', 'c0000000-0000-4000-8000-000000000005',
  'Fall Career & Internship Fair', 'Talk with 40+ local employers about internships and entry-level jobs. Business casual.',
  date_trunc('day', now()) + interval '5 days 10 hours', date_trunc('day', now()) + interval '5 days 15 hours',
  'Event Center Arena', '290 S 7th St, San Jose, CA 95112', 37.335180, -121.879050),
 ('e0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000004', 'c0000000-0000-4000-8000-000000000004',
  'Guadalupe River Park Clean-Up', 'Help clean up the river trail. Gloves, bags and water provided.',
  date_trunc('day', now()) + interval '6 days 9 hours', date_trunc('day', now()) + interval '6 days 12 hours',
  'Guadalupe River Park', '438 Coleman Ave, San Jose, CA 95110', 37.341200, -121.902300),
 ('e0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000005', 'c0000000-0000-4000-8000-000000000003',
  'Open Mic & Study Night', 'Acoustic sets, poetry and quiet study tables. Students get 20% off drinks.',
  date_trunc('day', now()) + interval '8 days 19 hours', date_trunc('day', now()) + interval '8 days 22 hours',
  'Downtown Coffee Collective', '55 S 1st St, San Jose, CA 95113', 37.334800, -121.889300);

INSERT INTO saved_event (saved_event_id, user_id, event_id) VALUES
 ('f0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000003'),
 ('f0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000005'),
 ('f0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000002'),
 ('f0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000004');

INSERT INTO rsvp (rsvp_id, user_id, event_id, status) VALUES
 ('90000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'going'),
 ('90000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000003', 'interested'),
 ('90000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000002', 'going'),
 ('90000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000004', 'going');

INSERT INTO notification (notification_id, user_id, event_id, notification_type, message, is_read) VALUES
 ('d0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000001', 'event_reminder',       'Reminder: Transfer Student Welcome Mixer starts in 2 days.', FALSE),
 ('d0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000003', 'saved_event_reminder', 'Your saved event Fall Career & Internship Fair is coming up this week.', FALSE),
 ('d0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000002', 'nearby_event_alert',   'Intramural Basketball Pickup Night is happening 0.2 miles from you.', TRUE),
 ('d0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000003', 'e0000000-0000-4000-8000-000000000004', 'event_reminder',       'Reminder: Guadalupe River Park Clean-Up starts at 9:00 AM.', FALSE),
 ('d0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000001', 'e0000000-0000-4000-8000-000000000005', 'saved_event_reminder', 'Open Mic & Study Night is next week. Still interested?', FALSE);

COMMIT;
