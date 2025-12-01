document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('products', { render: renderProducts });
});

function formatPrice(price) {
  if (typeof price === 'number') {
    return `₱${price}`;
  }
  if (typeof price === 'object' && price !== null) {
    return Object.entries(price).map(([key, val]) => `${key}: ₱${val}`).join(', ');
  }
  return 'N/A';
}

function renderProducts() {
  const view = document.getElementById('viewContainer');
  const allItems = AppData.items || [];
  
  // Create filter controls
  const categoryOptions = ['All Categories', ...AppData.categories].map((cat) => 
    `<option value="${cat === 'All Categories' ? '' : cat}">${cat}</option>`
  ).join('');
  
  const statusOptions = [
    '<option value="">All Status</option>',
    '<option value="available">Available</option>',
    '<option value="out_of_stock">Not Available</option>'
  ].join('');

  view.innerHTML = `
    <div class="section">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Menu Items</h3>
        <button class="btn btn-primary" id="addProductBtn"><i class="fas fa-plus"></i> Add Item</button>
      </div>
      <div class="table-controls mb-3">
        <div class="table-search-filter">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="productSearch" placeholder="Search by ID, name, or price..." />
          </div>
          <div class="filter-box">
            <select id="productCategoryFilter" class="filter-select">
              ${categoryOptions}
            </select>
            <select id="productStatusFilter" class="filter-select">
              ${statusOptions}
            </select>
          </div>
        </div>
        <div id="productResultsCount" class="results-count"></div>
      </div>
      <div id="productsTableContainer">
        ${renderProductsTable(allItems)}
      </div>
    </div>
  `;

  // Setup search and filter event listeners
  setupProductFilters();
  
  // Setup existing functionality
  setupProductEventListeners();
}

function renderProductsTable(items) {
  if (items.length === 0) {
    return AdminApp.renderEmpty('No products found.');
  }
  
  const rows = items.map((item) => `
    <tr>
      <td>${item.id}</td>
      <td>${item.name}</td>
      <td>${formatPrice(item.price)}</td>
      <td>
        <select data-product="${item.id}" data-field="status">
          <option value="available" ${item.status === 'available' ? 'selected' : ''}>Available</option>
          <option value="out_of_stock" ${item.status === 'out_of_stock' ? 'selected' : ''}>Not Available</option>
        </select>
      </td>
      <td>
        <div class="table-actions">
          <button class="btn btn-secondary btn-sm" data-edit="${item.id}"><i class="fas fa-pen"></i></button>
          <button class="btn btn-outline btn-sm" data-delete="${item.id}"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');

  return `
    <div class="responsive-table">
      <table class="table" id="productsTable">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Price</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function setupProductFilters() {
  const searchInput = document.getElementById('productSearch');
  const categoryFilter = document.getElementById('productCategoryFilter');
  const statusFilter = document.getElementById('productStatusFilter');
  const resultsCount = document.getElementById('productResultsCount');
  
  function filterProducts() {
    const searchTerm = (searchInput?.value || '').toLowerCase().trim();
    const categoryValue = categoryFilter?.value || '';
    const statusValue = statusFilter?.value || '';
    
    let filtered = AppData.items || [];
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item => {
        const id = (item.id || '').toLowerCase();
        const name = (item.name || '').toLowerCase();
        const priceStr = formatPrice(item.price).toLowerCase();
        return id.includes(searchTerm) || name.includes(searchTerm) || priceStr.includes(searchTerm);
      });
    }
    
    // Filter by category
    if (categoryValue) {
      filtered = filtered.filter(item => item.category === categoryValue);
    }
    
    // Filter by status
    if (statusValue) {
      filtered = filtered.filter(item => item.status === statusValue);
    }
    
    // Update table
    const container = document.getElementById('productsTableContainer');
    if (container) {
      container.innerHTML = renderProductsTable(filtered);
      setupProductEventListeners();
    }
    
    // Update results count
    if (resultsCount) {
      const total = AppData.items.length;
      const showing = filtered.length;
      if (showing === total) {
        resultsCount.textContent = `Showing all ${total} items`;
      } else {
        resultsCount.textContent = `Showing ${showing} of ${total} items`;
      }
    }
  }
  
  if (searchInput) {
    searchInput.addEventListener('input', filterProducts);
  }
  if (categoryFilter) {
    categoryFilter.addEventListener('change', filterProducts);
  }
  if (statusFilter) {
    statusFilter.addEventListener('change', filterProducts);
  }
  
  // Initial count
  if (resultsCount) {
    resultsCount.textContent = `Showing all ${AppData.items.length} items`;
  }
}

function setupProductEventListeners() {

  const inputs = document.querySelectorAll('[data-product][data-field]');
  inputs.forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-product');
      const field = input.getAttribute('data-field');
      const value = input.value;
      updateProductField(id, field, value);
    });
  });

  document.querySelectorAll('[data-edit]').forEach((btn) =>
    btn.addEventListener('click', () => openEditProductModal(btn.getAttribute('data-edit')))
  );
  document.querySelectorAll('[data-delete]').forEach((btn) =>
    btn.addEventListener('click', () => deleteProduct(btn.getAttribute('data-delete')))
  );
  
  const addBtn = document.getElementById('addProductBtn');
  if (addBtn) {
    addBtn.addEventListener('click', openAddProductModal);
  }
}

function updateProductField(id, field, value) {
  const product = AppData.items.find((item) => item.id === id);
  if (!product) return;
  product[field] = value;
  AdminApp.persist('items', AppData.items);
  AdminApp.showMessage('Product updated');
  
  // Re-apply filters
  const searchInput = document.getElementById('productSearch');
  const categoryFilter = document.getElementById('productCategoryFilter');
  const statusFilter = document.getElementById('productStatusFilter');
  if (searchInput || categoryFilter || statusFilter) {
    // Trigger filter function by dispatching events
    if (searchInput) searchInput.dispatchEvent(new Event('input'));
    if (categoryFilter) categoryFilter.dispatchEvent(new Event('change'));
    if (statusFilter) statusFilter.dispatchEvent(new Event('change'));
  } else {
    renderProducts();
  }
}

function openAddProductModal() {
  const categoryOptions = AppData.categories.map((cat) => `<option value="${cat}">${cat}</option>`).join('');
  AdminApp.openModal(
    'Add Product',
    `
      <div class="input-group mb-3">
        <label>Name</label>
        <input type="text" id="newProductName" />
      </div>
      <div class="input-group mb-3">
        <label>Category</label>
        <select id="newProductCategory">${categoryOptions}</select>
      </div>
      <div class="input-group mb-3">
        <label>Price Type</label>
        <select id="newProductPriceType">
          <option value="simple">Simple Price</option>
          <option value="multiple">Multiple Prices (Size/Options)</option>
        </select>
      </div>
      <div id="newProductPriceContainer" class="mb-3">
        <div class="input-group">
          <label>Price (₱)</label>
          <input type="number" id="newProductPrice" min="0" step="0.01" />
        </div>
      </div>
      <div class="input-group mb-3">
        <label>Status</label>
        <select id="newProductStatus">
          <option value="available">Available</option>
          <option value="out_of_stock">Not Available</option>
        </select>
      </div>
      <div class="input-group mb-3">
        <label>Options (one per line, leave empty if none)</label>
        <textarea id="newProductOptions" rows="3" placeholder="Pork&#10;Beef&#10;Chicken"></textarea>
        <small class="text-muted">Enter each option on a new line</small>
      </div>
    `,
    `<button class="btn btn-primary" id="saveNewProductBtn">Save Item</button>`
  );
  
  document.getElementById('newProductPriceType').addEventListener('change', function() {
    const container = document.getElementById('newProductPriceContainer');
    if (this.value === 'simple') {
      container.innerHTML = `
        <div class="input-group">
          <label>Price (₱)</label>
          <input type="number" id="newProductPrice" min="0" step="0.01" />
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="mb-2">
          <label>Price Entries</label>
          <button type="button" class="btn btn-secondary btn-sm" id="addPriceEntryBtn"><i class="fas fa-plus"></i> Add Price</button>
        </div>
        <div id="priceEntriesContainer">
          <div class="price-entry mb-2 d-flex gap-2">
            <input type="text" class="form-control" placeholder="Label (e.g., regular, large)" data-price-label />
            <input type="number" class="form-control" placeholder="Price (₱)" min="0" step="0.01" data-price-value />
            <button type="button" class="btn btn-outline btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
          </div>
        </div>
      `;
      document.getElementById('addPriceEntryBtn').addEventListener('click', function() {
        const container = document.getElementById('priceEntriesContainer');
        const entry = document.createElement('div');
        entry.className = 'price-entry mb-2 d-flex gap-2';
        entry.innerHTML = `
          <input type="text" class="form-control" placeholder="Label (e.g., regular, large)" data-price-label />
          <input type="number" class="form-control" placeholder="Price (₱)" min="0" step="0.01" data-price-value />
          <button type="button" class="btn btn-outline btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
        `;
        container.appendChild(entry);
      });
    }
  });
  
  document.getElementById('saveNewProductBtn').addEventListener('click', saveNewProduct);
}

function generateItemId(category) {
  const prefixMap = {
    'Eunhye Specials': 'SPECIAL',
    'Noodles/Sides': 'NOODLE',
    'Unli': 'UNLI',
    'Drinks': 'DRINK'
  };
  const prefix = prefixMap[category] || 'ITEM';
  const existingIds = AppData.items.filter(item => item.id.startsWith(prefix)).map(item => {
    const num = parseInt(item.id.replace(prefix, '')) || 0;
    return num;
  });
  const nextNum = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;
  return `${prefix}${String(nextNum).padStart(3, '0')}`;
}

function saveNewProduct() {
  const name = document.getElementById('newProductName').value.trim();
  if (!name) {
    AdminApp.showMessage('Name is required', 'Validation');
    return;
  }
  const category = document.getElementById('newProductCategory').value;
  const priceType = document.getElementById('newProductPriceType').value;
  let price;
  
  if (priceType === 'simple') {
    const priceValue = parseFloat(document.getElementById('newProductPrice').value);
    if (isNaN(priceValue) || priceValue < 0) {
      AdminApp.showMessage('Please enter a valid price', 'Validation');
      return;
    }
    price = priceValue;
  } else {
    const priceEntries = document.querySelectorAll('#priceEntriesContainer .price-entry');
    if (priceEntries.length === 0) {
      AdminApp.showMessage('Please add at least one price entry', 'Validation');
      return;
    }
    price = {};
    let hasError = false;
    priceEntries.forEach(entry => {
      const label = entry.querySelector('[data-price-label]').value.trim();
      const value = parseFloat(entry.querySelector('[data-price-value]').value);
      if (!label || isNaN(value) || value < 0) {
        hasError = true;
      } else {
        price[label] = value;
      }
    });
    if (hasError || Object.keys(price).length === 0) {
      AdminApp.showMessage('Please fill all price entries with valid labels and values', 'Validation');
      return;
    }
  }
  
  const status = document.getElementById('newProductStatus').value;
  const optionsText = document.getElementById('newProductOptions').value.trim();
  const options = optionsText ? optionsText.split('\n').map(opt => opt.trim()).filter(opt => opt) : [];
  
  const newItem = {
    id: generateItemId(category),
    name,
    image: '',
    category,
    price,
    options,
    status
  };
  AppData.items.push(newItem);
  AppData.items.push(newItem);
  AdminApp.persist('items', AppData.items);
  AdminApp.closeModal();
  AdminApp.showMessage('Product added');
  renderProducts();
}

function openEditProductModal(id) {
  const product = AppData.items.find((item) => item.id === id);
  if (!product) return;
  const categoryOptions = AppData.categories
    .map((cat) => `<option value="${cat}" ${product.category === cat ? 'selected' : ''}>${cat}</option>`).join('');
  
  const isPriceObject = typeof product.price === 'object' && product.price !== null;
  const priceType = isPriceObject ? 'multiple' : 'simple';
  
  let priceFieldsHtml = '';
  if (isPriceObject) {
    const priceEntries = Object.entries(product.price).map(([label, value]) => `
      <div class="price-entry mb-2 d-flex gap-2">
        <input type="text" class="form-control" placeholder="Label" value="${label}" data-price-label />
        <input type="number" class="form-control" placeholder="Price (₱)" value="${value}" min="0" step="0.01" data-price-value />
        <button type="button" class="btn btn-outline btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
      </div>
    `).join('');
    priceFieldsHtml = `
      <div class="mb-2">
        <label>Price Entries</label>
        <button type="button" class="btn btn-secondary btn-sm" id="editAddPriceEntryBtn"><i class="fas fa-plus"></i> Add Price</button>
      </div>
      <div id="editPriceEntriesContainer">
        ${priceEntries}
      </div>
    `;
  } else {
    priceFieldsHtml = `
      <div class="input-group">
        <label>Price (₱)</label>
        <input type="number" id="editProductPrice" value="${product.price}" min="0" step="0.01" />
      </div>
    `;
  }
  
  const optionsText = (product.options || []).join('\n');
  
  AdminApp.openModal(
    `Edit ${product.name}`,
    `
      <div class="input-group mb-3">
        <label>Name</label>
        <input type="text" id="editProductName" value="${product.name}" />
      </div>
      <div class="input-group mb-3">
        <label>Category</label>
        <select id="editProductCategory">${categoryOptions}</select>
      </div>
      <div class="input-group mb-3">
        <label>Price Type</label>
        <select id="editProductPriceType">
          <option value="simple" ${priceType === 'simple' ? 'selected' : ''}>Simple Price</option>
          <option value="multiple" ${priceType === 'multiple' ? 'selected' : ''}>Multiple Prices (Size/Options)</option>
        </select>
      </div>
      <div id="editProductPriceContainer" class="mb-3">
        ${priceFieldsHtml}
      </div>
      <div class="input-group mb-3">
        <label>Status</label>
        <select id="editProductStatus">
          <option value="available" ${product.status === 'available' ? 'selected' : ''}>Available</option>
          <option value="out_of_stock" ${product.status === 'out_of_stock' ? 'selected' : ''}>Not Available</option>
        </select>
      </div>
      <div class="input-group mb-3">
        <label>Options (one per line, leave empty if none)</label>
        <textarea id="editProductOptions" rows="3" placeholder="Pork&#10;Beef&#10;Chicken">${optionsText}</textarea>
        <small class="text-muted">Enter each option on a new line</small>
      </div>
    `,
    `<button class="btn btn-primary" id="saveProductChangesBtn">Save Changes</button>`
  );
  
  document.getElementById('editProductPriceType').addEventListener('change', function() {
    const container = document.getElementById('editProductPriceContainer');
    if (this.value === 'simple') {
      const currentPrice = isPriceObject ? Object.values(product.price)[0] || 0 : product.price;
      container.innerHTML = `
        <div class="input-group">
          <label>Price (₱)</label>
          <input type="number" id="editProductPrice" value="${currentPrice}" min="0" step="0.01" />
        </div>
      `;
    } else {
      const currentPrices = isPriceObject ? product.price : { regular: product.price };
      const priceEntries = Object.entries(currentPrices).map(([label, value]) => `
        <div class="price-entry mb-2 d-flex gap-2">
          <input type="text" class="form-control" placeholder="Label" value="${label}" data-price-label />
          <input type="number" class="form-control" placeholder="Price (₱)" value="${value}" min="0" step="0.01" data-price-value />
          <button type="button" class="btn btn-outline btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
        </div>
      `).join('');
      container.innerHTML = `
        <div class="mb-2">
          <label>Price Entries</label>
          <button type="button" class="btn btn-secondary btn-sm" id="editAddPriceEntryBtn"><i class="fas fa-plus"></i> Add Price</button>
        </div>
        <div id="editPriceEntriesContainer">
          ${priceEntries}
        </div>
      `;
      document.getElementById('editAddPriceEntryBtn').addEventListener('click', function() {
        const container = document.getElementById('editPriceEntriesContainer');
        const entry = document.createElement('div');
        entry.className = 'price-entry mb-2 d-flex gap-2';
        entry.innerHTML = `
          <input type="text" class="form-control" placeholder="Label (e.g., regular, large)" data-price-label />
          <input type="number" class="form-control" placeholder="Price (₱)" min="0" step="0.01" data-price-value />
          <button type="button" class="btn btn-outline btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
        `;
        container.appendChild(entry);
      });
    }
  });
  
  // Setup add button if multiple prices
  if (priceType === 'multiple') {
    const addBtn = document.getElementById('editAddPriceEntryBtn');
    if (addBtn) {
      addBtn.addEventListener('click', function() {
        const container = document.getElementById('editPriceEntriesContainer');
        const entry = document.createElement('div');
        entry.className = 'price-entry mb-2 d-flex gap-2';
        entry.innerHTML = `
          <input type="text" class="form-control" placeholder="Label (e.g., regular, large)" data-price-label />
          <input type="number" class="form-control" placeholder="Price (₱)" min="0" step="0.01" data-price-value />
          <button type="button" class="btn btn-outline btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-times"></i></button>
        `;
        container.appendChild(entry);
      });
    }
  }
  
  document.getElementById('saveProductChangesBtn').addEventListener('click', () => saveProductChanges(id));
}

function saveProductChanges(id) {
  const product = AppData.items.find((item) => item.id === id);
  if (!product) return;
  
  product.name = document.getElementById('editProductName').value.trim();
  if (!product.name) {
    AdminApp.showMessage('Name is required', 'Validation');
    return;
  }
  
  product.category = document.getElementById('editProductCategory').value;
  const priceType = document.getElementById('editProductPriceType').value;
  
  if (priceType === 'simple') {
    const priceInput = document.getElementById('editProductPrice');
    if (!priceInput) {
      AdminApp.showMessage('Price field not found', 'Error');
      return;
    }
    const priceValue = parseFloat(priceInput.value);
    if (isNaN(priceValue) || priceValue < 0) {
      AdminApp.showMessage('Please enter a valid price', 'Validation');
      return;
    }
    product.price = priceValue;
  } else {
    const priceEntries = document.querySelectorAll('#editPriceEntriesContainer .price-entry');
    if (priceEntries.length === 0) {
      AdminApp.showMessage('Please add at least one price entry', 'Validation');
      return;
    }
    const price = {};
    let hasError = false;
    priceEntries.forEach(entry => {
      const label = entry.querySelector('[data-price-label]').value.trim();
      const value = parseFloat(entry.querySelector('[data-price-value]').value);
      if (!label || isNaN(value) || value < 0) {
        hasError = true;
      } else {
        price[label] = value;
      }
    });
    if (hasError || Object.keys(price).length === 0) {
      AdminApp.showMessage('Please fill all price entries with valid labels and values', 'Validation');
      return;
    }
    product.price = price;
  }
  
  product.status = document.getElementById('editProductStatus').value;
  const optionsText = document.getElementById('editProductOptions').value.trim();
  product.options = optionsText ? optionsText.split('\n').map(opt => opt.trim()).filter(opt => opt) : [];
  
  AdminApp.persist('items', AppData.items);
  AdminApp.closeModal();
  AdminApp.showMessage('Product updated');
  renderProducts();
}

function deleteProduct(id) {
  AppData.items = AppData.items.filter((item) => item.id !== id);
  AdminApp.persist('items', AppData.items);
  AdminApp.showMessage('Product removed');
  renderProducts();
}



