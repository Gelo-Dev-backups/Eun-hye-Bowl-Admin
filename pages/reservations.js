document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('reservations', { render: renderReservations });
});

function renderReservations() {
  const view = document.getElementById('viewContainer');
  const allReservations = AdminApp.getReservations();
  
  const statusOptions = [
    '<option value="">All Status</option>',
    ...['Confirmed', 'Seated', 'Completed', 'Cancelled'].map(status => `<option value="${status}">${status}</option>`)
  ].join('');

  view.innerHTML = `
    <div class="section">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Dine-in Reservations</h3>
        <button class="btn btn-primary" id="addReservationBtn"><i class="fas fa-plus"></i> Add Reservation</button>
      </div>
      <div class="table-controls mb-3">
        <div class="table-search-filter">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="reservationSearch" placeholder="Search by ID, user, date, or notes..." />
          </div>
          <div class="filter-box">
            <select id="reservationStatusFilter" class="filter-select">
              ${statusOptions}
            </select>
          </div>
        </div>
        <div id="reservationResultsCount" class="results-count"></div>
      </div>
      <div id="reservationsTableContainer">
        ${renderReservationsTable(allReservations)}
      </div>
    </div>
  `;

  setupReservationFilters();
  
  const addBtn = document.getElementById('addReservationBtn');
  if (addBtn) {
    addBtn.addEventListener('click', openReservationModal);
  }
}

function renderReservationsTable(reservations) {
  if (reservations.length === 0) {
    return AdminApp.renderEmpty('No reservations found.');
  }
  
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
      <td>
        <button class="btn btn-secondary btn-sm" data-view-reservation="${res.order_id}" title="View Details">
          <i class="fas fa-eye"></i>
        </button>
      </td>
    </tr>
  `).join('');

  return `
    <div class="responsive-table">
      <table class="table" id="reservationsTable">
        <thead>
          <tr>
            <th>ID</th>
            <th>User</th>
            <th>Date</th>
            <th>Time</th>
            <th>Party</th>
            <th>Status</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function setupReservationFilters() {
  const searchInput = document.getElementById('reservationSearch');
  const statusFilter = document.getElementById('reservationStatusFilter');
  const resultsCount = document.getElementById('reservationResultsCount');
  
  function filterReservations() {
    const searchTerm = (searchInput?.value || '').toLowerCase().trim();
    const statusValue = statusFilter?.value || '';
    
    let filtered = AdminApp.getReservations();
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(res => {
        const orderId = (res.order_id || '').toLowerCase();
        const userId = (res.user_id || '').toLowerCase();
        const date = (res.reservation_date || '').toLowerCase();
        const notes = (res.notes || '').toLowerCase();
        return orderId.includes(searchTerm) || userId.includes(searchTerm) || date.includes(searchTerm) || notes.includes(searchTerm);
      });
    }
    
    // Filter by status
    if (statusValue) {
      filtered = filtered.filter(res => res.status === statusValue);
    }
    
    // Update table
    const container = document.getElementById('reservationsTableContainer');
    if (container) {
      container.innerHTML = renderReservationsTable(filtered);
      
      // Reattach event listeners
      document.querySelectorAll('[data-reservation]').forEach((el) => {
        el.addEventListener('change', () => {
          const id = el.getAttribute('data-reservation');
          const field = el.getAttribute('data-field');
          const value = field === 'party_size' ? parseInt(el.value, 10) || 2 : el.value;
          updateReservationField(id, field, value);
        });
      });
      
      // Reattach view details buttons
      document.querySelectorAll('[data-view-reservation]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const reservationId = btn.getAttribute('data-view-reservation');
          viewReservationDetails(reservationId);
        });
      });
    }
    
    // Update results count
    if (resultsCount) {
      const total = AdminApp.getReservations().length;
      const showing = filtered.length;
      if (showing === total) {
        resultsCount.textContent = `Showing all ${total} reservations`;
      } else {
        resultsCount.textContent = `Showing ${showing} of ${total} reservations`;
      }
    }
  }
  
  if (searchInput) {
    searchInput.addEventListener('input', filterReservations);
  }
  if (statusFilter) {
    statusFilter.addEventListener('change', filterReservations);
  }
  
  // Initial count
  if (resultsCount) {
    const total = AdminApp.getReservations().length;
    resultsCount.textContent = `Showing all ${total} reservations`;
  }
  
  // Initial event listeners
  document.querySelectorAll('[data-reservation]').forEach((el) => {
    el.addEventListener('change', () => {
      const id = el.getAttribute('data-reservation');
      const field = el.getAttribute('data-field');
      const value = field === 'party_size' ? parseInt(el.value, 10) || 2 : el.value;
      updateReservationField(id, field, value);
    });
  });
  
  // View details buttons
  document.querySelectorAll('[data-view-reservation]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const reservationId = btn.getAttribute('data-view-reservation');
      viewReservationDetails(reservationId);
    });
  });
}

function viewReservationDetails(reservationId) {
  const reservation = AdminApp.getReservations().find((r) => r.order_id === reservationId);
  if (!reservation) {
    AdminApp.showMessage('Reservation not found', 'Error');
    return;
  }
  
  // Get user info
  const user = AppData.users.find((u) => u.id === reservation.user_id);
  const userName = user ? user.fullname : reservation.user_id;
  const userContact = user ? user.contact : 'N/A';
  
  // Format items if any
  let itemsHtml = '';
  if (reservation.items && reservation.items.length > 0) {
    itemsHtml = `
      <div class="mb-4">
        <h5 style="margin-bottom: 1rem; color: var(--textLight);">Order Items</h5>
        <div class="responsive-table">
          <table class="table" style="margin-bottom: 0;">
            <thead>
              <tr>
                <th>Item</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              ${reservation.items.map(item => `
                <tr>
                  <td>${item.name || item.id}</td>
                  <td>${item.qty || 1}</td>
                  <td>₱${(item.price || 0).toFixed(2)}</td>
                  <td>₱${((item.price || 0) * (item.qty || 1)).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }
  
  AdminApp.openModal(
    `Reservation Details - ${reservation.order_id}`,
    `
      <div class="reservation-details">
        <div class="mb-4">
          <h5 style="margin-bottom: 1rem; color: var(--textLight);">Reservation Information</h5>
          <div class="details-grid">
            <div><strong>Reservation ID:</strong> ${reservation.order_id}</div>
            <div><strong>Customer:</strong> ${userName}</div>
            <div><strong>Contact:</strong> ${userContact}</div>
            <div><strong>Date:</strong> ${reservation.reservation_date || 'N/A'}</div>
            <div><strong>Time:</strong> ${reservation.reservation_time || 'N/A'}</div>
            <div><strong>Party Size:</strong> ${reservation.party_size || 2} people</div>
            <div><strong>Status:</strong> <span class="badge ${reservation.status === 'Confirmed' ? 'badge-success' : reservation.status === 'Completed' ? 'badge-success' : reservation.status === 'Cancelled' ? 'badge-warning' : 'badge-warning'}">${reservation.status}</span></div>
            <div><strong>Created:</strong> ${reservation.created_at || 'N/A'}</div>
          </div>
        </div>
        
        ${reservation.notes ? `
          <div class="mb-4">
            <h5 style="margin-bottom: 1rem; color: var(--textLight);">Special Notes</h5>
            <div style="background-color: #2a2a2a; padding: 1rem; border-radius: 0.75rem; border: 1px solid #444;">
              ${reservation.notes}
            </div>
          </div>
        ` : ''}
        
        ${itemsHtml}
      </div>
    `,
    ''
  );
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



