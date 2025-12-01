document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('users', { render: renderUsers });
});

function renderUsers() {
  const view = document.getElementById('viewContainer');
  const allUsers = AppData.users || [];

  view.innerHTML = `
    <div class="section">
      <h3>Diners</h3>
      <div class="table-controls mb-3">
        <div class="table-search-filter">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="userSearch" placeholder="Search by ID, name, username, contact, or address..." />
          </div>
        </div>
        <div id="userResultsCount" class="results-count"></div>
      </div>
      <div id="usersTableContainer">
        ${renderUsersTable(allUsers)}
      </div>
    </div>
  `;

  setupUserFilters();
}

function renderUsersTable(users) {
  if (users.length === 0) {
    return AdminApp.renderEmpty('No registered users found.');
  }
  
  const rows = users.map((user) => `
    <tr>
      <td>${user.id}</td>
      <td>${user.fullname}</td>
      <td>${user.username}</td>
      <td><input type="text" value="${user.contact}" data-user="${user.id}" data-field="contact" /></td>
      <td><input type="text" value="${user.address}" data-user="${user.id}" data-field="address" /></td>
    </tr>
  `).join('');

  return `
    <div class="responsive-table">
      <table class="table" id="usersTable">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Username</th>
            <th>Contact</th>
            <th>Address</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function setupUserFilters() {
  const searchInput = document.getElementById('userSearch');
  const resultsCount = document.getElementById('userResultsCount');
  
  function filterUsers() {
    const searchTerm = (searchInput?.value || '').toLowerCase().trim();
    
    let filtered = AppData.users || [];
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(user => {
        const id = (user.id || '').toLowerCase();
        const name = (user.fullname || '').toLowerCase();
        const username = (user.username || '').toLowerCase();
        const contact = (user.contact || '').toLowerCase();
        const address = (user.address || '').toLowerCase();
        return id.includes(searchTerm) || name.includes(searchTerm) || username.includes(searchTerm) || contact.includes(searchTerm) || address.includes(searchTerm);
      });
    }
    
    // Update table
    const container = document.getElementById('usersTableContainer');
    if (container) {
      container.innerHTML = renderUsersTable(filtered);
      
      // Reattach event listeners
      document.querySelectorAll('[data-user]').forEach((input) => {
        input.addEventListener('change', () => {
          const id = input.getAttribute('data-user');
          const field = input.getAttribute('data-field');
          updateUserField(id, field, input.value);
        });
      });
    }
    
    // Update results count
    if (resultsCount) {
      const total = AppData.users.length;
      const showing = filtered.length;
      if (showing === total) {
        resultsCount.textContent = `Showing all ${total} users`;
      } else {
        resultsCount.textContent = `Showing ${showing} of ${total} users`;
      }
    }
  }
  
  if (searchInput) {
    searchInput.addEventListener('input', filterUsers);
  }
  
  // Initial count
  if (resultsCount) {
    const total = AppData.users.length;
    resultsCount.textContent = `Showing all ${total} users`;
  }
  
  // Initial event listeners
  document.querySelectorAll('[data-user]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-user');
      const field = input.getAttribute('data-field');
      updateUserField(id, field, input.value);
    });
  });
}

function updateUserField(id, field, value) {
  const user = AppData.users.find((u) => u.id === id);
  if (!user) return;
  user[field] = value;
  AdminApp.persist('users', AppData.users);
  AdminApp.showMessage('User updated');
}



