document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('settings', { render: renderSettings });
});

function renderSettings() {
  const view = document.getElementById('viewContainer');
  const categories = AppData.categories.map((cat) => `<span>${cat}<button data-remove-cat="${cat}">&times;</button></span>`).join('');
  const partySizes = (AppData.reservationSettings?.partySizes || []).map((size) => `<span>${size}<button data-remove-size="${size}">&times;</button></span>`).join('');
  const slots = (AppData.reservationSettings?.availableSlots || []).map((slot) => `<span>${slot}<button data-remove-slot="${slot}">&times;</button></span>`).join('');
  const paymentMethods = (AppData.settings?.paymentMethods || []).map((method) => `<span>${method}<button data-remove-payment="${method}">&times;</button></span>`).join('');

  view.innerHTML = `
    <div class="section">
      <h3>Categories</h3>
      <div class="list-inline mb-3">${categories || 'None yet'}</div>
      <div class="forms-grid">
        <div class="input-group">
          <label>Add Category</label>
          <input type="text" id="newCategoryInput" placeholder="e.g., Family Bundles" />
        </div>
        <button class="btn btn-primary" id="addCategoryBtn">Add</button>
      </div>
    </div>

    <div class="section">
      <h3>Reservation Settings</h3>
      <div class="mb-3">
        <h6>Party Sizes</h6>
        <div class="list-inline">${partySizes || 'No party sizes set'}</div>
      </div>
      <div class="forms-grid mb-3">
        <div class="input-group">
          <label>Add Party Size</label>
          <input type="number" min="1" id="newPartySizeInput" />
        </div>
        <button class="btn btn-secondary" id="addPartySizeBtn">Add Size</button>
      </div>
      <div class="mb-3">
        <h6>Available Slots</h6>
        <div class="list-inline">${slots || 'No slots set'}</div>
      </div>
      <div class="forms-grid">
        <div class="input-group">
          <label>Add Time Slot</label>
          <input type="time" id="newSlotInput" />
        </div>
        <button class="btn btn-secondary" id="addSlotBtn">Add Slot</button>
      </div>
    </div>

    <div class="section">
      <h3>Delivery & Payment</h3>
      <div class="forms-grid mb-3">
        <div class="input-group">
          <label>Default Delivery Fee (₱)</label>
          <input type="number" min="0" id="deliveryFeeInput" value="${AppData.settings?.deliveryFeeDefault || 0}" />
        </div>
        <button class="btn btn-primary" id="saveDeliveryFeeBtn">Save Fee</button>
      </div>
      <div class="mb-3">
        <h6>Payment Methods</h6>
        <div class="list-inline">${paymentMethods || 'No payment methods'}</div>
      </div>
      <div class="forms-grid">
        <div class="input-group">
          <label>Add Method</label>
          <input type="text" id="newPaymentInput" placeholder="e.g., Credit Card" />
        </div>
        <button class="btn btn-secondary" id="addPaymentBtn">Add Method</button>
      </div>
    </div>
  `;

  wireSettingsEvents();
}

function wireSettingsEvents() {
  document.getElementById('addCategoryBtn').addEventListener('click', () => {
    const value = document.getElementById('newCategoryInput').value.trim();
    if (!value) return;
    if (!AppData.categories.includes(value)) {
      AppData.categories.push(value);
      AdminApp.persist('categories', AppData.categories);
      AdminApp.showMessage('Category added');
      renderSettings();
    }
  });

  document.querySelectorAll('[data-remove-cat]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const item = btn.getAttribute('data-remove-cat');
      AppData.categories = AppData.categories.filter((cat) => cat !== item);
      AdminApp.persist('categories', AppData.categories);
      renderSettings();
    })
  );

  document.getElementById('addPartySizeBtn').addEventListener('click', () => {
    const value = parseInt(document.getElementById('newPartySizeInput').value, 10);
    if (!value) return;
    AppData.reservationSettings = AppData.reservationSettings || { partySizes: [], availableSlots: [] };
    if (!AppData.reservationSettings.partySizes.includes(value)) {
      AppData.reservationSettings.partySizes.push(value);
      AppData.reservationSettings.partySizes.sort((a, b) => a - b);
      AdminApp.persist('reservationSettings', AppData.reservationSettings);
      renderSettings();
    }
  });

  document.querySelectorAll('[data-remove-size]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const size = parseInt(btn.getAttribute('data-remove-size'), 10);
      AppData.reservationSettings.partySizes = AppData.reservationSettings.partySizes.filter((s) => s !== size);
      AdminApp.persist('reservationSettings', AppData.reservationSettings);
      renderSettings();
    })
  );

  document.getElementById('addSlotBtn').addEventListener('click', () => {
    const slot = document.getElementById('newSlotInput').value;
    if (!slot) return;
    AppData.reservationSettings = AppData.reservationSettings || { partySizes: [], availableSlots: [] };
    if (!AppData.reservationSettings.availableSlots.includes(slot)) {
      AppData.reservationSettings.availableSlots.push(slot);
      AppData.reservationSettings.availableSlots.sort();
      AdminApp.persist('reservationSettings', AppData.reservationSettings);
      renderSettings();
    }
  });

  document.querySelectorAll('[data-remove-slot]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const slot = btn.getAttribute('data-remove-slot');
      AppData.reservationSettings.availableSlots = AppData.reservationSettings.availableSlots.filter((s) => s !== slot);
      AdminApp.persist('reservationSettings', AppData.reservationSettings);
      renderSettings();
    })
  );

  document.getElementById('saveDeliveryFeeBtn').addEventListener('click', () => {
    AppData.settings = AppData.settings || {};
    AppData.settings.deliveryFeeDefault = parseFloat(document.getElementById('deliveryFeeInput').value) || 0;
    AdminApp.persist('settings', AppData.settings);
    AdminApp.showMessage('Delivery fee updated');
  });

  document.getElementById('addPaymentBtn').addEventListener('click', () => {
    const method = document.getElementById('newPaymentInput').value.trim();
    if (!method) return;
    AppData.settings = AppData.settings || {};
    AppData.settings.paymentMethods = AppData.settings.paymentMethods || [];
    if (!AppData.settings.paymentMethods.includes(method)) {
      AppData.settings.paymentMethods.push(method);
      AdminApp.persist('settings', AppData.settings);
      renderSettings();
    }
  });

  document.querySelectorAll('[data-remove-payment]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const method = btn.getAttribute('data-remove-payment');
      AppData.settings.paymentMethods = AppData.settings.paymentMethods.filter((m) => m !== method);
      AdminApp.persist('settings', AppData.settings);
      renderSettings();
    })
  );
}



