document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('reservations', { render: renderReservations });
});

function renderReservations() {
  const view = document.getElementById('viewContainer');
  const reservations = AdminApp.getReservations();
  const rows = reservations.map((res) => `
    <tr>
      <td>${res.order_id}</td>
      <td>${res.user_id}</td>
      <td><input type="date" value="${res.reservation_date || ''}" data-reservation="${res.order_id}" data-field="reservation_date" /></td>
      <td><input type="time" value="${res.reservation_time || ''}" data-reservation="${res.order_id}" data-field="reservation_time" /></td>
      <td><input type="number" min="1" value="${res.party_size || 2}" data-reservation="${res.order_id}" data-field="party_size" /></td>
      <td>
        <select data-reservation="${res.order_id}" data-field="status">
          ${['Confirmed', 'Seated', 'Completed', 'Cancelled'].map((status) => `<option value="${status}" ${res.status === status ? 'selected' : ''}>${status}</option>`).join('')}
        </select>
      </td>
      <td><textarea rows="1" data-reservation="${res.order_id}" data-field="notes">${res.notes || ''}</textarea></td>
    </tr>
  `).join('');

  view.innerHTML = `
    <div class="section">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Dine-in Reservations</h3>
        <button class="btn btn-primary" id="addReservationBtn"><i class="fas fa-plus"></i> Add Reservation</button>
      </div>
      ${reservations.length === 0
        ? AdminApp.renderEmpty('No reservations captured yet.')
        : `
          <div class="responsive-table">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Party</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`}
    </div>
  `;

  document.querySelectorAll('[data-reservation]').forEach((el) => {
    el.addEventListener('change', () => {
      const id = el.getAttribute('data-reservation');
      const field = el.getAttribute('data-field');
      const value = field === 'party_size' ? parseInt(el.value, 10) || 2 : el.value;
      updateReservationField(id, field, value);
    });
  });

  document.getElementById('addReservationBtn').addEventListener('click', openReservationModal);
}

function updateReservationField(id, field, value) {
  const reservation = AdminApp.getReservations().find((res) => res.order_id === id);
  if (!reservation) return;
  reservation[field] = value;
  AdminApp.persist('orders', AppData.orders);
  AdminApp.showMessage('Reservation updated');
}

function openReservationModal() {
  const userOptions = AppData.users.map((user) => `<option value="${user.id}">${user.fullname} (${user.username})</option>`).join('');
  AdminApp.openModal(
    'New Reservation',
    `
      <div class="input-group mb-3">
        <label>User</label>
        <select id="modalResUser">${userOptions}</select>
      </div>
      <div class="forms-grid mb-3">
        <div class="input-group">
          <label>Date</label>
          <input type="date" id="modalResDate" />
        </div>
        <div class="input-group">
          <label>Time</label>
          <input type="time" id="modalResTime" />
        </div>
      </div>
      <div class="forms-grid mb-3">
        <div class="input-group">
          <label>Party Size</label>
          <input type="number" id="modalResParty" min="1" value="2" />
        </div>
        <div class="input-group">
          <label>Status</label>
          <select id="modalResStatus">
            <option value="Confirmed">Confirmed</option>
            <option value="Seated">Seated</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      <div class="input-group">
        <label>Notes</label>
        <textarea id="modalResNotes" rows="3" placeholder="Special request..."></textarea>
      </div>
    `,
    `<button class="btn btn-primary" id="saveReservationBtn">Save Reservation</button>`
  );

  document.getElementById('saveReservationBtn').addEventListener('click', saveReservation);
}

function saveReservation() {
  const user = document.getElementById('modalResUser').value;
  const date = document.getElementById('modalResDate').value;
  const time = document.getElementById('modalResTime').value;
  if (!date || !time) {
    AdminApp.showMessage('Date and time are required.', 'Validation');
    return;
  }
  const newReservation = {
    order_id: `RES${Date.now()}`,
    user_id: user,
    type: 'reservation',
    reservation_date: date,
    reservation_time: time,
    party_size: parseInt(document.getElementById('modalResParty').value, 10) || 2,
    status: document.getElementById('modalResStatus').value,
    notes: document.getElementById('modalResNotes').value.trim(),
    created_at: new Date().toLocaleString()
  };
  AppData.orders.push(newReservation);
  AdminApp.persist('orders', AppData.orders);
  AdminApp.closeModal();
  AdminApp.showMessage('Reservation added');
  renderReservations();
}



