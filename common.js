// Shared admin helpers
(function () {
  const STORAGE_KEYS = ['items', 'orders', 'users', 'categories', 'reservationSettings', 'settings'];
  let currentAdmin = null;
  let adminModal = null;
  let messageModal = null;

  hydrateFromStorage();

  const AdminApp = {
    init(view, options = {}) {
      const adminStr = window.localStorage.getItem('currentAdmin');
      if (!adminStr) {
        window.location.href = 'index.html';
        return;
      }
      currentAdmin = JSON.parse(adminStr);
      adminModal = new bootstrap.Modal(document.getElementById('adminModal'));
      messageModal = new bootstrap.Modal(document.getElementById('messageModal'));
      document.getElementById('sidebarAdminName').textContent = currentAdmin.fullname;
      setupNav(view);
      setupGlobalActions(options.render);
      if (typeof options.render === 'function') {
        options.render();
      }
    },
    getCurrentAdmin() {
      return currentAdmin;
    },
    getReservations() {
      return (AppData.orders || []).filter((order) => order.type === 'reservation' || order.reservation_date);
    },
    getDeliveryOrders() {
      return (AppData.orders || []).filter((order) => !(order.type === 'reservation' || order.reservation_date));
    },
    persist(key, data) {
      window.localStorage.setItem(`admin_${key}`, JSON.stringify(data));
    },
    openModal(title, bodyHtml, footerHtml) {
      document.getElementById('adminModalTitle').textContent = title;
      document.getElementById('adminModalBody').innerHTML = bodyHtml;
      const footer = document.getElementById('adminModalFooter');
      footer.innerHTML =
        (footerHtml || '') +
        `<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>`;
      footer.style.display = 'flex';
      adminModal.show();
    },
    closeModal() {
      adminModal.hide();
    },
    showMessage(message, title = 'Notice') {
      document.getElementById('messageModalLabel').textContent = title;
      document.getElementById('messageModalBody').innerHTML = `<p class="mb-0">${message}</p>`;
      messageModal.show();
    },
    renderEmpty(text) {
      return `<div class="empty-state"><i class="fas fa-layer-group"></i><p>${text}</p></div>`;
    }
  };

  function hydrateFromStorage() {
    STORAGE_KEYS.forEach((key) => {
      const stored = window.localStorage.getItem(`admin_${key}`);
      if (stored && AppData[key] !== undefined) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(AppData[key])) {
          AppData[key] = parsed;
        } else {
          AppData[key] = { ...AppData[key], ...parsed };
        }
      }
    });
  }

  function setupNav(currentView) {
    document.querySelectorAll('.sidebar-nav a').forEach((link) => {
      link.classList.toggle('active', link.dataset.view === currentView);
    });
  }

  function setupGlobalActions(renderFn) {
    const refreshBtn = document.getElementById('refreshDataBtn');
    if (refreshBtn && typeof renderFn === 'function') {
      refreshBtn.addEventListener('click', () => {
        hydrateFromStorage();
        renderFn();
        AdminApp.showMessage('View refreshed with latest in-memory data.', 'Refreshed');
      });
    }
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        window.localStorage.removeItem('currentAdmin');
        window.location.href = 'index.html';
      });
    }
  }

  window.AdminApp = AdminApp;
})();

