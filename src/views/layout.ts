export function renderPage(content: string, year: number, month: number): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Calendar App</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    .modal-overlay { display: none; }
    .modal-overlay.active { display: flex; }
  </style>
</head>
<body class="bg-gray-100 min-h-screen">
  <div class="max-w-5xl mx-auto p-4">
    ${content}
  </div>

  <!-- Modal for Add/Edit Event -->
  <div id="eventModal" class="modal-overlay fixed inset-0 bg-black/50 items-center justify-center z-50">
    <div class="bg-white rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
      <h2 id="modalTitle" class="text-xl font-bold mb-4">Tambah Event</h2>
      <form id="eventForm" class="space-y-4">
        <input type="hidden" id="eventId" />
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Judul</label>
          <input type="text" id="eventTitleInput" required
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi</label>
          <textarea id="eventDesc" rows="2"
            class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Mulai</label>
            <input type="datetime-local" id="eventStart" required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Selesai</label>
            <input type="datetime-local" id="eventEnd" required
              class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Warna</label>
          <input type="color" id="eventColor" value="#3b82f6"
            class="w-12 h-10 border border-gray-300 rounded cursor-pointer" />
        </div>
        <div class="flex gap-3 pt-2">
          <button type="submit"
            class="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium">
            Simpan
          </button>
          <button type="button" onclick="closeModal()"
            class="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition font-medium">
            Batal
          </button>
        </div>
        <button type="button" id="deleteBtn" onclick="deleteEvent()" class="hidden w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition font-medium">
          Hapus Event
        </button>
      </form>
    </div>
  </div>

  <script>
    const currentYear = ${year};
    const currentMonth = ${month};

    function openModal(date) {
      document.getElementById('modalTitle').textContent = 'Tambah Event';
      document.getElementById('eventId').value = '';
      document.getElementById('eventTitleInput').value = '';
      document.getElementById('eventDesc').value = '';
      document.getElementById('eventStart').value = date + 'T09:00';
      document.getElementById('eventEnd').value = date + 'T10:00';
      document.getElementById('eventColor').value = '#3b82f6';
      document.getElementById('deleteBtn').classList.add('hidden');
      document.getElementById('eventModal').classList.add('active');
    }

    async function editEvent(id) {
      const res = await fetch('/api/events/' + id);
      const ev = await res.json();
      document.getElementById('modalTitle').textContent = 'Edit Event';
      document.getElementById('eventId').value = ev.id;
      document.getElementById('eventTitleInput').value = ev.title;
      document.getElementById('eventDesc').value = ev.description || '';
      document.getElementById('eventStart').value = ev.start_date.slice(0, 16);
      document.getElementById('eventEnd').value = ev.end_date.slice(0, 16);
      document.getElementById('eventColor').value = ev.color || '#3b82f6';
      document.getElementById('deleteBtn').classList.remove('hidden');
      document.getElementById('eventModal').classList.add('active');
    }

    function closeModal() {
      document.getElementById('eventModal').classList.remove('active');
    }

    document.getElementById('eventForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('eventId').value;
      const data = {
        title: document.getElementById('eventTitleInput').value,
        description: document.getElementById('eventDesc').value,
        start_date: document.getElementById('eventStart').value,
        end_date: document.getElementById('eventEnd').value,
        color: document.getElementById('eventColor').value,
      };

      if (id) {
        await fetch('/api/events/' + id, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      } else {
        await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      }
      window.location.reload();
    });

    async function deleteEvent() {
      const id = document.getElementById('eventId').value;
      if (confirm('Hapus event ini?')) {
        await fetch('/api/events/' + id, { method: 'DELETE' });
        window.location.reload();
      }
    }

    // Close modal on overlay click
    document.getElementById('eventModal').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) closeModal();
    });
  </script>
</body>
</html>`;
}
