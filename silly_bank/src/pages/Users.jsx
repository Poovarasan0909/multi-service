import { useState } from 'react';
import './Users.css';

const USERS_STORAGE_KEY = 'silly-bank-demo-users-v1';
const DEFAULT_USERS = [
  { id: 'USR-1001', name: 'Jordan Lee', email: 'jordan.lee@example.test', role: 'ADMIN', status: 'ACTIVE' },
  { id: 'USR-1002', name: 'Sam Rivera', email: 'sam.rivera@example.test', role: 'CUSTOMER', status: 'ACTIVE' },
  { id: 'USR-1003', name: 'Casey Morgan', email: 'casey.morgan@example.test', role: 'CUSTOMER', status: 'INACTIVE' },
];
const EMPTY_FORM = { name: '', email: '', role: 'CUSTOMER', status: 'ACTIVE' };

function readUsers() {
  try {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (storedUsers === null) return { users: DEFAULT_USERS, error: '' };

    const users = JSON.parse(storedUsers);
    const validUsers = Array.isArray(users) && users.every((user) => (
      user
      && typeof user.id === 'string'
      && typeof user.name === 'string'
      && typeof user.email === 'string'
      && typeof user.role === 'string'
      && typeof user.status === 'string'
    ));

    if (!validUsers) {
      return { users: [], error: 'Saved demo user data is invalid. It was not overwritten.' };
    }

    return { users, error: '' };
  } catch {
    return { users: [], error: 'Demo users could not be read from localStorage.' };
  }
}

function Users() {
  const [initialState] = useState(readUsers);
  const [users, setUsers] = useState(initialState.users);
  const [error, setError] = useState(initialState.error);
  const [success, setSuccess] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const persistUsers = (nextUsers, successMessage) => {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(nextUsers));
      setUsers(nextUsers);
      setError('');
      setSuccess(successMessage);
      setFormOpen(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
    } catch {
      setError('Could not save demo users in localStorage. Your changes were not applied.');
      setSuccess('');
    }
  };

  const openCreateForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setFormOpen(true);
    setError('');
    setSuccess('');
  };

  const openEditForm = (user) => {
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
    setEditingId(user.id);
    setFormOpen(true);
    setError('');
    setSuccess('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedEmail = formData.email.trim().toLowerCase();
    const duplicate = users.some((user) => (
      user.email.toLowerCase() === normalizedEmail && user.id !== editingId
    ));
    if (duplicate) {
      setError('A demo user with this email already exists.');
      return;
    }

    if (editingId) {
      const nextUsers = users.map((user) => (
        user.id === editingId
          ? { ...user, ...formData, name: formData.name.trim(), email: normalizedEmail }
          : user
      ));
      persistUsers(nextUsers, 'User updated and saved in this browser.');
      return;
    }

    const newUser = {
      id: `USR-${Date.now()}`,
      ...formData,
      name: formData.name.trim(),
      email: normalizedEmail,
    };
    persistUsers([...users, newUser], 'User created and saved in this browser.');
  };

  const handleDelete = (user) => {
    if (!window.confirm(`Delete ${user.name} (${user.email}) from this demo user list?`)) return;
    persistUsers(users.filter((item) => item.id !== user.id), 'User deleted from this browser.');
  };

  const canEdit = !initialState.error;

  return (
    <div className="users-page">
      <header className="page-heading users-heading">
        <div>
          <span className="eyebrow">DEMO ADMINISTRATION</span>
          <h1>Users</h1>
          <p>Manage sample users for exploring the authentication flow.</p>
        </div>
        <button className="button button-primary" disabled={!canEdit} onClick={openCreateForm} type="button">
          <span aria-hidden="true">+</span> Add user
        </button>
      </header>

      <div className="users-storage-note" role="note">
        Demo users are stored in this browser’s localStorage only. They are not sent to the auth service and have no passwords.
      </div>

      {error && <div className="error-message" role="alert">{error}</div>}
      {success && <div className="success-message" role="status">{success}</div>}

      {formOpen && (
        <section className="surface-card user-form-card">
          <div className="section-header">
            <div>
              <h2 className="section-title">{editingId ? 'Edit user' : 'Create user'}</h2>
              <p className="section-description">Demo profile details only; no credentials are stored.</p>
            </div>
            <button
              aria-label="Close user form"
              className="icon-button"
              onClick={() => setFormOpen(false)}
              type="button"
            >
              ×
            </button>
          </div>
          <form className="user-form" onSubmit={handleSubmit}>
            <label>
              Full name
              <input
                autoComplete="name"
                maxLength="80"
                onChange={(event) => setFormData((previous) => ({ ...previous, name: event.target.value }))}
                required
                value={formData.name}
              />
            </label>
            <label>
              Email address
              <input
                autoComplete="email"
                maxLength="120"
                onChange={(event) => setFormData((previous) => ({ ...previous, email: event.target.value }))}
                required
                type="email"
                value={formData.email}
              />
            </label>
            <label>
              Role
              <select
                onChange={(event) => setFormData((previous) => ({ ...previous, role: event.target.value }))}
                value={formData.role}
              >
                <option value="ADMIN">Admin</option>
                <option value="CUSTOMER">Customer</option>
                <option value="SUPPORT">Support</option>
              </select>
            </label>
            <label>
              Status
              <select
                onChange={(event) => setFormData((previous) => ({ ...previous, status: event.target.value }))}
                value={formData.status}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </label>
            <div className="user-form-actions">
              <button className="button button-secondary" onClick={() => setFormOpen(false)} type="button">Cancel</button>
              <button className="button button-primary" type="submit">
                {editingId ? 'Save changes' : 'Create user'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="surface-card users-list-card">
        <div className="section-header">
          <div>
            <h2 className="section-title">Demo user list</h2>
            <p className="section-description">These sample records remain in this browser after refresh.</p>
          </div>
          <span className="count-pill">{users.length} {users.length === 1 ? 'user' : 'users'}</span>
        </div>

        {users.length === 0 ? (
          <div className="empty-state">
            <strong>No demo users</strong>
            <p>Add a user to begin building the local demo list.</p>
            <button className="button button-primary" disabled={!canEdit} onClick={openCreateForm} type="button">Add user</button>
          </div>
        ) : (
          <div className="users-table-wrap">
            <table className="users-table">
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col">Role</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="users-actions-heading">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <span className="user-avatar" aria-hidden="true">
                          {user.name.trim().charAt(0).toUpperCase() || '?'}
                        </span>
                        <span className="user-identity">
                          <strong>{user.name}</strong>
                          <span>{user.email}</span>
                        </span>
                      </div>
                    </td>
                    <td><span className="user-role">{user.role.toLowerCase()}</span></td>
                    <td>
                      <span className={`user-status ${user.status === 'ACTIVE' ? 'is-active' : ''}`}>
                        <span aria-hidden="true" />
                        {user.status.toLowerCase()}
                      </span>
                    </td>
                    <td>
                      <div className="user-actions">
                        <button className="row-action" disabled={!canEdit} onClick={() => openEditForm(user)} type="button">Edit</button>
                        <button className="row-action row-action-danger" disabled={!canEdit} onClick={() => handleDelete(user)} type="button">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Users;
