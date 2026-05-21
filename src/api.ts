import { Hono } from 'hono';

type Bindings = {
  DB: D1Database;
};

export const api = new Hono<{ Bindings: Bindings }>();

// Get events for a month
api.get('/events', async (c) => {
  const year = c.req.query('year');
  const month = c.req.query('month');

  if (!year || !month) {
    return c.json({ error: 'year and month are required' }, 400);
  }

  const startOfMonth = `${year}-${month.padStart(2, '0')}-01`;
  const nextMonth = Number(month) === 12 ? 1 : Number(month) + 1;
  const nextYear = Number(month) === 12 ? Number(year) + 1 : Number(year);
  const endOfMonth = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

  const { results } = await c.env.DB.prepare(
    `SELECT * FROM events WHERE start_date < ? AND end_date >= ? ORDER BY start_date ASC`
  ).bind(endOfMonth, startOfMonth).all();

  return c.json(results);
});

// Get single event
api.get('/events/:id', async (c) => {
  const id = c.req.param('id');
  const result = await c.env.DB.prepare('SELECT * FROM events WHERE id = ?').bind(id).first();

  if (!result) {
    return c.json({ error: 'Event not found' }, 404);
  }
  return c.json(result);
});

// Create event
api.post('/events', async (c) => {
  const body = await c.req.json();
  const { title, description, start_date, end_date, color } = body;

  if (!title || !start_date || !end_date) {
    return c.json({ error: 'title, start_date, and end_date are required' }, 400);
  }

  const result = await c.env.DB.prepare(
    `INSERT INTO events (title, description, start_date, end_date, color) VALUES (?, ?, ?, ?, ?)`
  ).bind(title, description || '', start_date, end_date, color || '#3b82f6').run();

  return c.json({ id: result.meta.last_row_id, message: 'Event created' }, 201);
});

// Update event
api.put('/events/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const { title, description, start_date, end_date, color } = body;

  if (!title || !start_date || !end_date) {
    return c.json({ error: 'title, start_date, and end_date are required' }, 400);
  }

  await c.env.DB.prepare(
    `UPDATE events SET title = ?, description = ?, start_date = ?, end_date = ?, color = ?, updated_at = datetime('now') WHERE id = ?`
  ).bind(title, description || '', start_date, end_date, color || '#3b82f6', id).run();

  return c.json({ message: 'Event updated' });
});

// Delete event
api.delete('/events/:id', async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM events WHERE id = ?').bind(id).run();
  return c.json({ message: 'Event deleted' });
});
