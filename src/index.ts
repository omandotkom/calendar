import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { api } from './api';
import { renderPage } from './views/layout';
import { calendarPage } from './views/calendar';

type Bindings = {
  DB: D1Database;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('/*', cors());

// Serve the calendar UI
app.get('/', async (c) => {
  const now = new Date();
  const year = Number(c.req.query('year') || now.getFullYear());
  const month = Number(c.req.query('month') || now.getMonth() + 1);
  
  const html = await calendarPage(c.env.DB, year, month);
  return c.html(renderPage(html, year, month));
});

// API routes
app.route('/api', api);

export default app;
