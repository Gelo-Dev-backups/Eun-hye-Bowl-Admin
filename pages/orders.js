document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('orders', { render: renderOrders });
});

function renderOrders() {
  const view = document.getElementById('viewContainer');
  const orders = AdminApp.getDeliveryOrders();
  const rows = orders.map((order) => `
    <tr>
      <td>${order.order_id}</td>
      <td>${order.user_id}</td>
      <td>₱${(order.total || 0).toFixed(2)}</td>
      <td>
        <select data-order="${order.order_id}" data-field="status">
          ${AppData.deliveryStatuses.map((status) => `<option value="${status}" ${order.status === status ? 'selected' : ''}>${status}</option>`).join('')}
        </select>
      </td>
      <td>
        <select data-order="${order.order_id}" data-field="rider_id">
          ${['<option value="">Unassigned</option>']
            .concat(AppData.riders.map((rider) => `<option value="${rider.id}" ${order.rider_id === rider.id ? 'selected' : ''}>${rider.name}</option>`))
            .join('')}
        </select>
      </td>
      <td>${order.created_at || ''}</td>
    </tr>
  `).join('');

  view.innerHTML = `
    <div class="section">
      <h3>Delivery Queue</h3>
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
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`}
    </div>
  `;

  document.querySelectorAll('[data-order]').forEach((select) => {
    select.addEventListener('change', () => {
      const id = select.getAttribute('data-order');
      const field = select.getAttribute('data-field');
      const value = select.value;
      updateOrderField(id, field, value);
    });
  });
}

function updateOrderField(id, field, value) {
  const order = AdminApp.getDeliveryOrders().find((o) => o.order_id === id);
  if (!order) return;
  order[field] = value;
  AdminApp.persist('orders', AppData.orders);
  AdminApp.showMessage('Order updated');
}

