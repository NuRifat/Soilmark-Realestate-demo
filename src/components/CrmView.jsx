import React, { useState } from 'react';
import { Plus } from 'lucide-react';

const STAGES = ['New', 'Contacted', 'Site Visit', 'Negotiating', 'Won', 'Lost'];

const stageBadge = (stage) => {
  if (stage === 'Won') return 'badge-green';
  if (stage === 'Lost') return 'badge-red';
  if (stage === 'Negotiating' || stage === 'Site Visit') return 'badge-sky';
  return 'badge-gray';
};

export default function CrmView({
  leads,
  lands,
  users,
  currentUser,
  onAddLead,
  onUpdateStage,
}) {
  const isAdmin = currentUser.roleId === 'admin';
  const [stageFilter, setStageFilter] = useState('all');
  const [showAdd, setShowAdd] = useState(false);

  const salesmen = users.filter((u) => u.roleId === 'salesman' || u.roleId === 'admin');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    landId: lands[0]?.id || '',
    sharesInterested: 1,
    stage: 'New',
    ownerId: currentUser.id,
    note: '',
  });

  // Salesmen see ONLY their own leads; Admin sees all
  const visibleLeads = leads.filter((l) => {
    if (!isAdmin && l.ownerId !== currentUser.id) return false;
    if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
    return true;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAddLead({
      name: form.name.trim(),
      phone: form.phone.trim() || '-',
      landId: form.landId,
      sharesInterested: Number(form.sharesInterested) || 1,
      stage: form.stage,
      ownerId: isAdmin ? form.ownerId : currentUser.id,
      note: form.note.trim(),
    });
    setForm({
      name: '',
      phone: '',
      landId: lands[0]?.id || '',
      sharesInterested: 1,
      stage: 'New',
      ownerId: currentUser.id,
      note: '',
    });
    setShowAdd(false);
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="panel-title">CRM & Sales Leads</div>
            {!isAdmin && (
              <span className="badge badge-sky">My Leads Only ({currentUser.name})</span>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="select"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="all">All Stages</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={14} /> Add Lead
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Lead</th>
                <th>Phone</th>
                <th>Interested Project</th>
                <th className="num">Shares</th>
                {isAdmin && <th>Salesman</th>}
                <th>Note</th>
                <th>Stage</th>
              </tr>
            </thead>
            <tbody>
              {visibleLeads.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="text-muted" style={{ textAlign: 'center', padding: 20 }}>
                    No leads found.
                  </td>
                </tr>
              ) : (
                visibleLeads.map((ld) => {
                  const landName = lands.find((l) => l.id === ld.landId)?.name || '-';
                  const ownerName = users.find((u) => u.id === ld.ownerId)?.name || '-';
                  return (
                    <tr key={ld.id}>
                      <td><strong>{ld.name}</strong></td>
                      <td className="text-muted">{ld.phone}</td>
                      <td>{landName}</td>
                      <td className="num">{ld.sharesInterested}</td>
                      {isAdmin && <td><span className="badge badge-gray">{ownerName}</span></td>}
                      <td className="text-muted">{ld.note || '-'}</td>
                      <td>
                        <select
                          className={`select badge ${stageBadge(ld.stage)}`}
                          style={{ padding: '3px 6px', fontWeight: 600 }}
                          value={ld.stage}
                          onChange={(e) => onUpdateStage(ld.id, e.target.value)}
                        >
                          {STAGES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreate}>
            <div className="modal-header">
              <div className="modal-title">Add Sales Lead</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAdd(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Client Name</label>
                  <input
                    className="input"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Phone</label>
                  <input
                    className="input"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Project</label>
                  <select
                    className="select"
                    value={form.landId}
                    onChange={(e) => setForm({ ...form, landId: e.target.value })}
                  >
                    {lands.map((l) => (
                      <option key={l.id} value={l.id}>{l.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Shares Interested</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    value={form.sharesInterested}
                    onChange={(e) => setForm({ ...form, sharesInterested: e.target.value })}
                  />
                </div>
              </div>
              {isAdmin && (
                <div className="form-field">
                  <label className="form-label">Assign Salesman</label>
                  <select
                    className="select"
                    value={form.ownerId}
                    onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                  >
                    {salesmen.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="form-field">
                <label className="form-label">Note</label>
                <input
                  className="input"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Lead</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
