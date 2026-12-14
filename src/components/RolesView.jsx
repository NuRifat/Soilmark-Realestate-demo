import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { MODULES } from '../data/demoData';

export default function RolesView({
  roles,
  users,
  onAddRole,
  onToggleRolePermission,
  onAddUser,
  onChangeUserRole,
}) {
  const [showAddRole, setShowAddRole] = useState(false);
  const [showAddUser, setShowAddUser] = useState(false);

  const [roleForm, setRoleForm] = useState({
    name: '',
    permissions: ['dashboard', 'lands'],
  });

  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    roleId: roles[0]?.id || 'salesman',
  });

  const handleCreateRole = (e) => {
    e.preventDefault();
    if (!roleForm.name.trim()) return;
    onAddRole({
      name: roleForm.name.trim(),
      permissions: roleForm.permissions,
    });
    setRoleForm({ name: '', permissions: ['dashboard', 'lands'] });
    setShowAddRole(false);
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!userForm.name.trim() || !userForm.email.trim()) return;
    onAddUser({
      name: userForm.name.trim(),
      email: userForm.email.trim(),
      roleId: userForm.roleId,
    });
    setUserForm({ name: '', email: '', roleId: roles[0]?.id || 'salesman' });
    setShowAddUser(false);
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Roles & Module Permissions</div>
          <button className="btn btn-primary" onClick={() => setShowAddRole(true)}>
            <Plus size={14} /> Create Role
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Role Name</th>
                {MODULES.map((m) => (
                  <th key={m.id} style={{ textAlign: 'center', fontSize: 11 }}>{m.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.name}</strong></td>
                  {MODULES.map((m) => {
                    const checked = r.permissions.includes(m.id);
                    const locked = r.id === 'admin' && m.id === 'roles';
                    return (
                      <td key={m.id} style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={locked}
                          onChange={() => onToggleRolePermission(r.id, m.id)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">System Users</div>
          <button className="btn btn-primary" onClick={() => setShowAddUser(true)}>
            <Plus size={14} /> Add User
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Assigned Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.name}</strong></td>
                  <td className="text-muted">{u.email}</td>
                  <td>
                    <select
                      className="select"
                      value={u.roleId}
                      onChange={(e) => onChangeUserRole(u.id, e.target.value)}
                    >
                      {roles.map((r) => (
                        <option key={r.id} value={r.id}>{r.name}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddRole && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreateRole}>
            <div className="modal-header">
              <div className="modal-title">Create Custom Role</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddRole(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label">Role Name</label>
                <input
                  className="input"
                  required
                  value={roleForm.name}
                  onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                  placeholder="e.g. Project Supervisor"
                />
              </div>
              <div className="form-field">
                <label className="form-label">Permissions</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 4 }}>
                  {MODULES.map((m) => (
                    <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={roleForm.permissions.includes(m.id)}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...roleForm.permissions, m.id]
                            : roleForm.permissions.filter((p) => p !== m.id);
                          setRoleForm({ ...roleForm, permissions: next });
                        }}
                      />
                      {m.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddRole(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Role</button>
            </div>
          </form>
        </div>
      )}

      {showAddUser && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreateUser}>
            <div className="modal-header">
              <div className="modal-title">Add User</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddUser(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label">Full Name</label>
                <input
                  className="input"
                  required
                  value={userForm.name}
                  onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Email</label>
                <input
                  className="input"
                  type="email"
                  required
                  value={userForm.email}
                  onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label className="form-label">Role</label>
                <select
                  className="select"
                  value={userForm.roleId}
                  onChange={(e) => setUserForm({ ...userForm, roleId: e.target.value })}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddUser(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save User</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
