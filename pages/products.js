document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('products', { render: renderProducts });
});

function renderProducts() {
  const view = document.getElementById('viewContainer');
  const rows = AppData.items.map((item) => `
    <tr>
      <td>${item.id}</td>
      <td>${item.name}</td>
      <td><input type="number" min="0" value="${item.price}" data-product="${item.id}" data-field="price" /></td>
      <td><input type="number" min="0" value="${item.stock}" data-product="${item.id}" data-field="stock" /></td>
      <td>
        <select data-product="${item.id}" data-field="status">
          <option value="available" ${item.status === 'available' ? 'selected' : ''}>Available</option>
          <option value="out_of_stock" ${item.status === 'out_of_stock' ? 'selected' : ''}>Out of Stock</option>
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

  view.innerHTML = `
    <div class="section">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h3>Menu Items</h3>
        <button class="btn btn-primary" id="addProductBtn"><i class="fas fa-plus"></i> Add Item</button>
      </div>
      ${AppData.items.length === 0
        ? AdminApp.renderEmpty('No products yet.')
        : `
          <div class="responsive-table">
            <table class="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Price (₱)</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`}
    </div>
  `;

  const inputs = document.querySelectorAll('[data-product][data-field]');
  inputs.forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-product');
      const field = input.getAttribute('data-field');
      let value = input.value;
      if (field === 'price' || field === 'stock') {
        value = parseFloat(value) || 0;
      }
      updateProductField(id, field, value);
    });
  });

  document.querySelectorAll('[data-edit]').forEach((btn) =>
    btn.addEventListener('click', () => openEditProductModal(btn.getAttribute('data-edit')))
  );
  document.querySelectorAll('[data-delete]').forEach((btn) =>
    btn.addEventListener('click', () => deleteProduct(btn.getAttribute('data-delete')))
  );
  document.getElementById('addProductBtn').addEventListener('click', openAddProductModal);
}

function updateProductField(id, field, value) {
  const product = AppData.items.find((item) => item.id === id);
  if (!product) return;
  product[field] = value;
  AdminApp.persist('items', AppData.items);
  AdminApp.showMessage('Product updated');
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
      <div class="forms-grid mb-3">
        <div class="input-group">
          <label>Price (₱)</label>
          <input type="number" id="newProductPrice" min="0" />
        </div>
        <div class="input-group">
          <label>Stock</label>
          <input type="number" id="newProductStock" min="0" />
        </div>
      </div>
      <div class="input-group mb-3">
        <label>Category</label>
        <select id="newProductCategory">${categoryOptions}</select>
      </div>
      <div class="input-group mb-3">
        <label>Description</label>
        <textarea id="newProductDescription" rows="3"></textarea>
      </div>
    `,
    `<button class="btn btn-primary" id="saveNewProductBtn">Save Item</button>`
  );
  document.getElementById('saveNewProductBtn').addEventListener('click', saveNewProduct);
}

function saveNewProduct() {
  const name = document.getElementById('newProductName').value.trim();
  if (!name) {
    AdminApp.showMessage('Name is required', 'Validation');
    return;
  }
  const price = parseFloat(document.getElementById('newProductPrice').value) || 0;
  const stock = parseInt(document.getElementById('newProductStock').value, 10) || 0;
  const category = document.getElementById('newProductCategory').value;
  const description = document.getElementById('newProductDescription').value.trim();
  const newItem = {
    id: `KOR${String(AppData.items.length + 1).padStart(3, '0')}`,
    name,
    image: '',
    category,
    price,
    description,
    nutritional_info: '',
    stock,
    status: stock > 0 ? 'available' : 'out_of_stock'
  };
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
  AdminApp.openModal(
    `Edit ${product.name}`,
    `
      <div class="input-group mb-3">
        <label>Name</label>
        <input type="text" id="editProductName" value="${product.name}" />
      </div>
      <div class="forms-grid mb-3">
        <div class="input-group">
          <label>Price (₱)</label>
          <input type="number" id="editProductPrice" value="${product.price}" />
        </div>
        <div class="input-group">
          <label>Stock</label>
          <input type="number" id="editProductStock" value="${product.stock}" />
        </div>
      </div>
      <div class="input-group mb-3">
        <label>Category</label>
        <select id="editProductCategory">${categoryOptions}</select>
      </div>
      <div class="input-group mb-3">
        <label>Description</label>
        <textarea id="editProductDescription" rows="3">${product.description}</textarea>
      </div>
    `,
    `<button class="btn btn-primary" id="saveProductChangesBtn">Save Changes</button>`
  );
  document.getElementById('saveProductChangesBtn').addEventListener('click', () => saveProductChanges(id));
}

function saveProductChanges(id) {
  const product = AppData.items.find((item) => item.id === id);
  if (!product) return;
  product.name = document.getElementById('editProductName').value.trim();
  product.price = parseFloat(document.getElementById('editProductPrice').value) || 0;
  product.stock = parseInt(document.getElementById('editProductStock').value, 10) || 0;
  product.category = document.getElementById('editProductCategory').value;
  product.description = document.getElementById('editProductDescription').value.trim();
  product.status = product.stock > 0 ? 'available' : 'out_of_stock';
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



