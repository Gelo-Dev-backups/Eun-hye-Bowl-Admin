document.addEventListener('DOMContentLoaded', () => {
  AdminApp.init('users', { render: renderUsers });
});

function renderUsers() {
  const view = document.getElementById('viewContainer');
  const rows = AppData.users.map((user) => `
    <tr>
      <td>${user.id}</td>
      <td>${user.fullname}</td>
      <td>${user.username}</td>
      <td><input type="text" value="${user.contact}" data-user="${user.id}" data-field="contact" /></td>
      <td><input type="text" value="${user.address}" data-user="${user.id}" data-field="address" /></td>
    </tr>
  `).join('');

  view.innerHTML = `
    <div class="section">
      <h3>Diners</h3>
      ${AppData.users.length === 0
        ? AdminApp.renderEmpty('No registered users yet.')
        : `
          <div class="responsive-table">
            <table class="table">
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
          </div>`}
    </div>
  `;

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



