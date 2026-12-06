import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { errorMiddleware } from './errors.js';
import meta from './routes/meta.js';
import events from './routes/events.js';
import organizations from './routes/organizations.js';
import users from './routes/users.js';
import notifications from './routes/notifications.js';

export const app = express();
app.use(cors({ origin: config.corsOrigin.split(',').map((o) => o.trim()) }));
app.use(express.json());

app.use('/api', meta);
app.use('/api/events', events);
app.use('/api/organizations', organizations);
app.use('/api/users', users);
app.use('/api/notifications', notifications);

app.use((req, res) => res.status(404).json({ error: `No route for ${req.method} ${req.path}` }));
app.use(errorMiddleware);
