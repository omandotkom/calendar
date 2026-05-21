export async function calendarPage(db: D1Database, year: number, month: number): Promise<string> {
  // Get events for this month
  const startOfMonth = `${year}-${String(month).padStart(2, '0')}-01`;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  const endOfMonth = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;

  const { results: events } = await db.prepare(
    `SELECT * FROM events WHERE start_date < ? AND end_date >= ? ORDER BY start_date ASC`
  ).bind(endOfMonth, startOfMonth).all();

  // Calendar calculations
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0=Sunday

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const prevMonth = month === 1 ? 12 : month - 1;
  const prevYear = month === 1 ? year - 1 : year;
  const nextMon = month === 12 ? 1 : month + 1;
  const nextYr = month === 12 ? year + 1 : year;

  // Build calendar grid
  let calendarCells = '';
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  // Header row
  const headerRow = dayNames.map(d => 
    `<div class="text-center text-sm font-semibold text-gray-600 py-2">${d}</div>`
  ).join('');

  // Empty cells before first day
  for (let i = 0; i < startDayOfWeek; i++) {
    calendarCells += `<div class="min-h-[100px] bg-gray-50 rounded-lg border border-gray-100"></div>`;
  }

  // Day cells
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() + 1 === month;

  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isToday = isCurrentMonth && today.getDate() === day;
    const todayClass = isToday ? 'ring-2 ring-blue-500 bg-blue-50' : 'bg-white';

    // Find events for this day
    const dayEvents = (events as any[]).filter(ev => {
      const evStart = ev.start_date.slice(0, 10);
      const evEnd = ev.end_date.slice(0, 10);
      return dateStr >= evStart && dateStr <= evEnd;
    });

    const eventsHtml = dayEvents.slice(0, 3).map(ev => 
      `<div onclick="event.stopPropagation(); editEvent(${ev.id})" 
            class="text-xs px-1.5 py-0.5 rounded truncate text-white cursor-pointer hover:opacity-80 transition"
            style="background-color: ${ev.color}"
            title="${escapeHtml(ev.title)}">
        ${escapeHtml(ev.title)}
      </div>`
    ).join('');

    const moreCount = dayEvents.length > 3 ? `<div class="text-xs text-gray-500">+${dayEvents.length - 3} lagi</div>` : '';

    calendarCells += `
      <div onclick="openModal('${dateStr}')" 
           class="min-h-[100px] ${todayClass} rounded-lg border border-gray-200 p-1.5 cursor-pointer hover:border-blue-300 hover:shadow-sm transition">
        <div class="text-sm font-medium ${isToday ? 'text-blue-600' : 'text-gray-700'} mb-1">${day}</div>
        <div class="space-y-0.5">
          ${eventsHtml}
          ${moreCount}
        </div>
      </div>`;
  }

  return `
    <div class="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <!-- Header -->
      <div class="flex items-center justify-between mb-6">
        <a href="/?year=${prevYear}&month=${prevMonth}" 
           class="p-2 hover:bg-gray-100 rounded-lg transition">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </a>
        <h1 class="text-2xl font-bold text-gray-800">${monthNames[month - 1]} ${year}</h1>
        <a href="/?year=${nextYr}&month=${nextMon}" 
           class="p-2 hover:bg-gray-100 rounded-lg transition">
          <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </a>
      </div>

      <!-- Calendar Grid -->
      <div class="grid grid-cols-7 gap-1">
        ${headerRow}
        ${calendarCells}
      </div>

      <!-- Add button -->
      <div class="mt-4 text-center">
        <button onclick="openModal('${year}-${String(month).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}')"
                class="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition font-medium shadow-sm">
          + Tambah Event
        </button>
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
