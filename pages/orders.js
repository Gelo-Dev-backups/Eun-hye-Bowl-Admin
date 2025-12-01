document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('orders', { render: renderOrders });
});

function renderOrders() {
  const view = document.getElementById('viewContainer');
  const allOrders = AdminApp.getDeliveryOrders();
  
  const statusOptions = [
    '<option value="">All Status</option>',
    ...AppData.deliveryStatuses.map(status => `<option value="${status}">${status}</option>`)
  ].join('');
  
  const riderOptions = [
    '<option value="">All Riders</option>',
    '<option value="unassigned">Unassigned</option>',
    ...AppData.riders.map(rider => `<option value="${rider.id}">${rider.name}</option>`)
  ].join('');

  view.innerHTML = `
    <div class="section">
      <h3>Delivery Queue</h3>
      <div class="table-controls mb-3">
        <div class="table-search-filter">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="orderSearch" placeholder="Search by order ID, user, or total..." />
          </div>
          <div class="filter-box">
            <select id="orderStatusFilter" class="filter-select">
              ${statusOptions}
            </select>
            <select id="orderRiderFilter" class="filter-select">
              ${riderOptions}
            </select>
          </div>
        </div>
        <div id="orderResultsCount" class="results-count"></div>
      </div>
      <div id="ordersTableContainer">
        ${renderOrdersTable(allOrders)}
      </div>
    </div>
  `;

  setupOrderFilters();
}

function renderOrdersTable(orders) {
  if (orders.length === 0) {
    return AdminApp.renderEmpty('No delivery orders found.');
  }
  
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

  return `
    <div class="responsive-table">
      <table class="table" id="ordersTable">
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
    </div>
  `;
}

function setupOrderFilters() {
  const searchInput = document.getElementById('orderSearch');
  const statusFilter = document.getElementById('orderStatusFilter');
  const riderFilter = document.getElementById('orderRiderFilter');
  const resultsCount = document.getElementById('orderResultsCount');
  
  function filterOrders() {
    const searchTerm = (searchInput?.value || '').toLowerCase().trim();
    const statusValue = statusFilter?.value || '';
    const riderValue = riderFilter?.value || '';
    
    let filtered = AdminApp.getDeliveryOrders();
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(order => {
        const orderId = (order.order_id || '').toLowerCase();
        const userId = (order.user_id || '').toLowerCase();
        const total = `₱${(order.total || 0).toFixed(2)}`.toLowerCase();
        return orderId.includes(searchTerm) || userId.includes(searchTerm) || total.includes(searchTerm);
      });
    }
    
    // Filter by status
    if (statusValue) {
      filtered = filtered.filter(order => order.status === statusValue);
    }
    
    // Filter by rider
    if (riderValue) {
      if (riderValue === 'unassigned') {
        filtered = filtered.filter(order => !order.rider_id || order.rider_id === '');
      } else {
        filtered = filtered.filter(order => order.rider_id === riderValue);
      }
    }
    
    // Update table
    const container = document.getElementById('ordersTableContainer');
    if (container) {
      container.innerHTML = renderOrdersTable(filtered);
      
      // Reattach event listeners
      document.querySelectorAll('[data-order]').forEach((select) => {
        select.addEventListener('change', () => {
          const id = select.getAttribute('data-order');
          const field = select.getAttribute('data-field');
          const value = select.value;
          updateOrderField(id, field, value);
        });
      });
    }
    
    // Update results count
    if (resultsCount) {
      const total = AdminApp.getDeliveryOrders().length;
      const showing = filtered.length;
      if (showing === total) {
        resultsCount.textContent = `Showing all ${total} orders`;
      } else {
        resultsCount.textContent = `Showing ${showing} of ${total} orders`;
      }
    }
  }
  
  if (searchInput) {
    searchInput.addEventListener('input', filterOrders);
  }
  if (statusFilter) {
    statusFilter.addEventListener('change', filterOrders);
  }
  if (riderFilter) {
    riderFilter.addEventListener('change', filterOrders);
  }
  
  // Initial count
  if (resultsCount) {
    const total = AdminApp.getDeliveryOrders().length;
    resultsCount.textContent = `Showing all ${total} orders`;
  }
  
  // Initial event listeners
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

