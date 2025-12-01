document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('dashboard', { render: renderDashboard });
});

function renderDashboard() {
  const view = document.getElementById('viewContainer');
  const reservations = AdminApp.getReservations();
  const orders = AdminApp.getDeliveryOrders();
  const pendingOrders = orders.filter((o) => o.status !== 'Delivered').length;

  view.innerHTML = `
    <div class="card-grid mb-4">
      <div class="stat-card">
        <h4>Total Menu Items</h4>
        <div class="value">${AppData.items.length}</div>
        <p class="text-muted mb-0">${AppData.categories.length} categories</p>
      </div>
      <div class="stat-card">
        <h4>Delivery Orders</h4>
        <div class="value">${orders.length}</div>
        <p class="text-muted mb-0">${pendingOrders} in progress</p>
      </div>
      <div class="stat-card">
        <h4>Reservations</h4>
        <div class="value">${reservations.length}</div>
        <p class="text-muted mb-0">${reservations.filter((r) => r.status !== 'Completed').length} upcoming</p>
      </div>
      <div class="stat-card">
        <h4>Registered Users</h4>
        <div class="value">${AppData.users.length}</div>
        <p class="text-muted mb-0">${AppData.riders.length} riders available</p>
      </div>
    </div>

    <div class="section">
      <h3>Newest Reservations</h3>
      ${reservations.length === 0
        ? AdminApp.renderEmpty('No reservations recorded yet.')
        : `
          <div class="responsive-table">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Date & Time</th>
                  <th>Party Size</th>
                  <th>Status</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                ${reservations.slice(-5).map((res) => `
                  <tr>
                    <td>${res.order_id}</td>
                    <td>${res.reservation_date || '-'} ${res.reservation_time || ''}</td>
                    <td>${res.party_size || '-'}</td>
                    <td><span class="badge ${res.status === 'Confirmed' ? 'badge-success' : 'badge-warning'}">${res.status}</span></td>
                    <td>${res.notes || '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>`}
    </div>

    <div class="section">
      <h3>Active Delivery Orders</h3>
      ${orders.length === 0
        ? AdminApp.renderEmpty('No delivery orders yet.')
        : `
          <div class="responsive-table">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Rider</th>
                </tr>
              </thead>
              <tbody>
                ${orders.slice(-5).map((order) => `
                  <tr>
                    <td>${order.order_id}</td>
                    <td>${order.user_id}</td>
                    <td>₱${(order.total || 0).toFixed(2)}</td>
                    <td>${order.status}</td>
                    <td>${formatRider(order.rider_id)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>`}
    </div>
  `;
}

function formatRider(id) {
  if (!id) return 'Unassigned';
  const rider = AppData.riders.find((r) => r.id === id);
  return rider ? rider.name : 'Unassigned';
}



