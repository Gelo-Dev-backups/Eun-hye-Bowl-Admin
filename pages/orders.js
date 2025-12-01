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
      <td>
        <button class="btn btn-secondary btn-sm" data-view-order="${order.order_id}" title="View Details">
          <i class="fas fa-eye"></i> 
        </button>
      </td>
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
            <th>Actions</th>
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
      
      // Reattach view details buttons
      document.querySelectorAll('[data-view-order]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const orderId = btn.getAttribute('data-view-order');
          viewOrderDetails(orderId);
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
  
  // View details buttons
  document.querySelectorAll('[data-view-order]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const orderId = btn.getAttribute('data-view-order');
      viewOrderDetails(orderId);
    });
  });
}

function viewOrderDetails(orderId) {
  const order = AdminApp.getDeliveryOrders().find((o) => o.order_id === orderId);
  if (!order) {
    AdminApp.showMessage('Order not found', 'Error');
    return;
  }
  
  // Get user info
  const user = AppData.users.find((u) => u.id === order.user_id);
  const userName = user ? user.fullname : order.user_id;
  
  // Get rider info
  const rider = order.rider_id ? AppData.riders.find((r) => r.id === order.rider_id) : null;
  const riderName = rider ? rider.name : 'Unassigned';
  
  // Format items
  const itemsHtml = order.items && order.items.length > 0
    ? order.items.map(item => `
        <tr>
          <td>${item.name || item.id}</td>
          <td>${item.qty || 1}</td>
          <td>₱${(item.price || 0).toFixed(2)}</td>
          <td>₱${((item.price || 0) * (item.qty || 1)).toFixed(2)}</td>
        </tr>
      `).join('')
    : '<tr><td colspan="4" class="text-muted text-center">No items in this order</td></tr>';
  
  const subtotal = order.subtotal || 0;
  const deliveryFee = order.delivery_fee || 0;
  const total = order.total || 0;
  
  AdminApp.openModal(
    `Order Details - ${order.order_id}`,
    `
      <div class="order-details">
        <div class="mb-4">
          <h5 style="margin-bottom: 1rem; color: var(--textLight);">Order Information</h5>
          <div class="details-grid">
            <div><strong>Order ID:</strong> ${order.order_id}</div>
            <div><strong>Customer:</strong> ${userName}</div>
            <div><strong>Status:</strong> <span class="badge ${order.status === 'Delivered' ? 'badge-success' : 'badge-warning'}">${order.status}</span></div>
            <div><strong>Rider:</strong> ${riderName}</div>
            <div><strong>Created:</strong> ${order.created_at || 'N/A'}</div>
            ${order.payment_method ? `<div><strong>Payment:</strong> ${order.payment_method}</div>` : ''}
          </div>
        </div>
        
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
                ${itemsHtml}
              </tbody>
            </table>
          </div>
        </div>
        
        <div class="order-summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>₱${subtotal.toFixed(2)}</span>
          </div>
          <div class="summary-row">
            <span>Delivery Fee:</span>
            <span>₱${deliveryFee.toFixed(2)}</span>
          </div>
          <div class="summary-row" style="border-top: 2px solid #444; padding-top: 0.75rem; margin-top: 0.5rem; font-size: 1.1rem; font-weight: 600;">
            <span>Total:</span>
            <span style="color: var(--primary);">₱${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    `,
    ''
  );
}

function updateOrderField(id, field, value) {
  const order = AdminApp.getDeliveryOrders().find((o) => o.order_id === id);
  if (!order) return;
  order[field] = value;
  AdminApp.persist('orders', AppData.orders);
  AdminApp.showMessage('Order updated');
}

