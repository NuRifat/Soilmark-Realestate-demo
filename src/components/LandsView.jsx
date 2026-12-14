import React, { useState } from 'react';
import { Plus, ShoppingBag, ArrowLeft, Check } from 'lucide-react';
import { fmt, getLandSoldShares, getProjectDues } from '../utils/calculations';

const STAGES = [
  { id: 1, label: 'Land Sale to Shareholders' },
  { id: 2, label: 'Construction' },
  { id: 3, label: 'Flat Handover' },
];

export default function LandsView({
  lands,
  shareholders,
  phases,
  phasePayments,
  bankAccounts,
  canEdit,
  onAddLand,
  onSellShare,
  onUpdateProjectStage,
}) {
  const [subTab, setSubTab] = useState('all'); // 'all' | 'Running' | 'Completed'
  const [selectedLandId, setSelectedLandId] = useState(null);
  const [showAddLand, setShowAddLand] = useState(false);
  const [sellLand, setSellLand] = useState(null);

  const [landForm, setLandForm] = useState({
    name: '',
    location: '',
    totalShares: 16,
    sharePrice: 500000,
    status: 'Running',
  });

  const [sellForm, setSellForm] = useState({
    mode: 'existing',
    shareholderId: shareholders[0]?.id || '',
    newName: '',
    newPhone: '',
    shares: 1,
    paid: 200000,
    schedule: 'Monthly 100,000',
    accountId: bankAccounts[0]?.id || 'b1',
  });

  const filteredLands = subTab === 'all'
    ? lands
    : lands.filter((l) => l.status === subTab);

  const selectedLand = lands.find((l) => l.id === selectedLandId) || null;

  const handleCreateLand = (e) => {
    e.preventDefault();
    if (!landForm.name.trim()) return;
    onAddLand({
      name: landForm.name.trim(),
      location: landForm.location.trim() || 'Dhaka',
      totalShares: Number(landForm.totalShares) || 10,
      sharePrice: Number(landForm.sharePrice) || 500000,
      status: landForm.status,
      stage: landForm.status === 'Completed' ? 3 : 1,
    });
    setLandForm({ name: '', location: '', totalShares: 16, sharePrice: 500000, status: 'Running' });
    setShowAddLand(false);
  };

  const handleSellSubmit = (e) => {
    e.preventDefault();
    if (!sellLand) return;
    const sold = getLandSoldShares(sellLand.id, shareholders);
    const avail = sellLand.totalShares - sold;
    const reqShares = Number(sellForm.shares) || 1;
    if (reqShares <= 0 || reqShares > avail) return;

    onSellShare({
      land: sellLand,
      mode: sellForm.mode,
      shareholderId: sellForm.shareholderId,
      newName: sellForm.newName.trim(),
      newPhone: sellForm.newPhone.trim(),
      shares: reqShares,
      paid: Number(sellForm.paid) || 0,
      schedule: sellForm.schedule.trim() || 'Monthly',
      accountId: sellForm.accountId,
    });
    setSellLand(null);
  };

  // Project Detail View with 3-Stage Timeline
  if (selectedLand) {
    const sold = getLandSoldShares(selectedLand.id, shareholders);
    const avail = Math.max(0, selectedLand.totalShares - sold);
    const dues = getProjectDues(selectedLand, shareholders, phases, phasePayments);
    const projectHolders = shareholders.filter((sh) =>
      sh.holdings.some((h) => h.landId === selectedLand.id)
    );
    const projectPhases = phases.filter((p) => p.landId === selectedLand.id);
    const currentStage = selectedLand.stage || 1;
    const isCompleted = selectedLand.status === 'Completed';

    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <button className="btn" onClick={() => setSelectedLandId(null)}>
            <ArrowLeft size={14} /> Back to Land Projects
          </button>
          {canEdit && !isCompleted && avail > 0 && (
            <button
              className="btn btn-green"
              onClick={() => {
                setSellLand(selectedLand);
                setSellForm((f) => ({
                  ...f,
                  shareholderId: shareholders[0]?.id || '',
                  shares: 1,
                  paid: Math.min(selectedLand.sharePrice, 200000),
                }));
              }}
            >
              <ShoppingBag size={14} /> Sell Share
            </button>
          )}
        </div>

        {/* Project Header & 3-Stage Timeline */}
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title" style={{ fontSize: 16 }}>{selectedLand.name}</div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                {selectedLand.location} · {selectedLand.landArea || '-'} · {selectedLand.buildingPlan || '-'}
              </div>
              <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                Share Price: {fmt(selectedLand.sharePrice)} · Shares: {sold}/{selectedLand.totalShares} Sold · Start: {selectedLand.startDate || '-'} · Handover: {selectedLand.handoverDate || '-'}
              </div>
            </div>
            <span className={`badge ${isCompleted ? 'badge-green' : 'badge-sky'}`}>
              {selectedLand.status}
            </span>
          </div>

          <div className="panel-body">
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6 }}>
              Project Timeline
            </div>
            <div className="timeline">
              {STAGES.map((st) => {
                const done = isCompleted || st.id < currentStage;
                const active = !isCompleted && st.id === currentStage;
                const cls = done ? 'done' : active ? 'active' : '';
                return (
                  <div key={st.id} className={`timeline-step ${cls}`}>
                    <div className="timeline-dot">
                      {done ? <Check size={15} /> : st.id}
                    </div>
                    <div className="timeline-label">{st.label}</div>
                    <div className="timeline-status">
                      {done ? 'Completed' : active ? 'In Progress' : 'Pending'}
                    </div>
                  </div>
                );
              })}
            </div>

            {canEdit && (
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                {STAGES.map((st) => (
                  <button
                    key={st.id}
                    className={`btn btn-sm ${currentStage === st.id && !isCompleted ? 'btn-primary' : ''}`}
                    onClick={() => onUpdateProjectStage(selectedLand.id, st.id, 'Running')}
                  >
                    Stage {st.id}: {st.label}
                  </button>
                ))}
                <button
                  className={`btn btn-sm ${isCompleted ? 'btn-green' : ''}`}
                  onClick={() => onUpdateProjectStage(selectedLand.id, 3, 'Completed')}
                >
                  Mark Completed
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Project Financial Summary */}
        <div className="stats-grid">
          <div className="stat-card green">
            <div className="stat-label">Total Collected</div>
            <div className="stat-value">{fmt(dues.landPaid + dues.phasePaid)}</div>
            <div className="stat-sub">Land: {fmt(dues.landPaid)} · Phases: {fmt(dues.phasePaid)}</div>
          </div>
          <div className="stat-card sky">
            <div className="stat-label">Land Share Due</div>
            <div className="stat-value">{fmt(dues.landDue)}</div>
            <div className="stat-sub">Billed: {fmt(dues.landBilled)}</div>
          </div>
          <div className="stat-card sky">
            <div className="stat-label">Phase Due</div>
            <div className="stat-value">{fmt(dues.phaseDue)}</div>
            <div className="stat-sub">Billed: {fmt(dues.phaseBilled)}</div>
          </div>
          <div className={`stat-card ${dues.totalDue > 0 ? 'red' : 'green'}`}>
            <div className="stat-label">Total Project Due</div>
            <div className="stat-value">{fmt(dues.totalDue)}</div>
            <div className="stat-sub">{dues.totalDue > 0 ? 'Pending collection' : 'All clear'}</div>
          </div>
        </div>

        {/* Shareholders in this Project */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Shareholders ({projectHolders.length})</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Shareholder</th>
                  <th>Phone</th>
                  <th className="num">Shares</th>
                  <th>Schedule</th>
                  <th className="num">Land Paid</th>
                  <th className="num">Land Due</th>
                </tr>
              </thead>
              <tbody>
                {projectHolders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-muted" style={{ textAlign: 'center', padding: 16 }}>
                      No shares sold in this project yet.
                    </td>
                  </tr>
                ) : (
                  projectHolders.map((sh) => {
                    const holdings = sh.holdings.filter((h) => h.landId === selectedLand.id);
                    const shShares = holdings.reduce((s, h) => s + h.shares, 0);
                    const shTotal = holdings.reduce((s, h) => s + h.totalPrice, 0);
                    const shPaid = holdings.reduce((s, h) => s + h.paid, 0);
                    const shDue = Math.max(0, shTotal - shPaid);
                    return (
                      <tr key={sh.id}>
                        <td><strong>{sh.name}</strong></td>
                        <td className="text-muted">{sh.phone}</td>
                        <td className="num">{shShares}</td>
                        <td className="text-muted">{holdings[0]?.schedule || '-'}</td>
                        <td className="num text-green">{fmt(shPaid)}</td>
                        <td className="num">{shDue > 0 ? <span className="text-red">{fmt(shDue)}</span> : '৳ 0'}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Construction Phases in this Project */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Construction Phases ({projectPhases.length})</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Phase</th>
                  <th>Date</th>
                  <th className="num">Per Share Bill</th>
                  <th className="num">Other Expense</th>
                </tr>
              </thead>
              <tbody>
                {projectPhases.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-muted" style={{ textAlign: 'center', padding: 16 }}>
                      No construction phases billed yet.
                    </td>
                  </tr>
                ) : (
                  projectPhases.map((p) => (
                    <tr key={p.id}>
                      <td><strong>{p.name}</strong></td>
                      <td className="text-muted">{p.date}</td>
                      <td className="num">{fmt(p.perShareBill)}</td>
                      <td className="num">{fmt(p.otherExpense)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div className="tabs" style={{ marginBottom: 0 }}>
          <button
            className={`tab ${subTab === 'all' ? 'active' : ''}`}
            onClick={() => setSubTab('all')}
          >
            All Projects ({lands.length})
          </button>
          <button
            className={`tab ${subTab === 'Running' ? 'active' : ''}`}
            onClick={() => setSubTab('Running')}
          >
            Running ({lands.filter((l) => l.status === 'Running').length})
          </button>
          <button
            className={`tab ${subTab === 'Completed' ? 'active' : ''}`}
            onClick={() => setSubTab('Completed')}
          >
            Completed ({lands.filter((l) => l.status === 'Completed').length})
          </button>
        </div>

        {canEdit && (
          <button className="btn btn-primary" onClick={() => setShowAddLand(true)}>
            <Plus size={14} /> Add Land Project
          </button>
        )}
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">
            {subTab === 'all' ? 'All Land Projects' : `${subTab} Projects`}
          </div>
          <span className="text-muted" style={{ fontSize: 12 }}>Click any project to view details & timeline</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Location</th>
                <th>Status</th>
                <th>Timeline Stage</th>
                <th className="num">Share Price</th>
                <th className="num">Sold / Total</th>
                <th className="num">Available</th>
                {canEdit && <th className="num">Action</th>}
              </tr>
            </thead>
            <tbody>
              {filteredLands.map((l) => {
                const sold = getLandSoldShares(l.id, shareholders);
                const avail = Math.max(0, l.totalShares - sold);
                const stageLabel = STAGES.find((s) => s.id === (l.stage || 1))?.label || STAGES[0].label;
                return (
                  <tr
                    key={l.id}
                    onClick={() => setSelectedLandId(l.id)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td><strong className="text-sky">{l.name}</strong></td>
                    <td className="text-muted">{l.location}</td>
                    <td>
                      <span className={`badge ${l.status === 'Completed' ? 'badge-green' : 'badge-sky'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td>{stageLabel}</td>
                    <td className="num">{fmt(l.sharePrice)}</td>
                    <td className="num">{sold} / {l.totalShares}</td>
                    <td className="num"><span className="badge badge-green">{avail}</span></td>
                    {canEdit && (
                      <td className="num" onClick={(e) => e.stopPropagation()}>
                        <button
                          className="btn btn-sm btn-green"
                          disabled={avail === 0 || l.status === 'Completed'}
                          onClick={() => {
                            setSellLand(l);
                            setSellForm((f) => ({
                              ...f,
                              shareholderId: shareholders[0]?.id || '',
                              shares: 1,
                              paid: Math.min(l.sharePrice, 200000),
                            }));
                          }}
                        >
                          <ShoppingBag size={13} /> Sell Share
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAddLand && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreateLand}>
            <div className="modal-header">
              <div className="modal-title">Add New Land Project</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddLand(false)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label">Project Name</label>
                <input
                  className="input"
                  required
                  value={landForm.name}
                  onChange={(e) => setLandForm({ ...landForm, name: e.target.value })}
                  placeholder="e.g. Soilmark Lakeview"
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Location</label>
                  <input
                    className="input"
                    required
                    value={landForm.location}
                    onChange={(e) => setLandForm({ ...landForm, location: e.target.value })}
                    placeholder="e.g. Uttara Sector 15"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Status</label>
                  <select
                    className="select"
                    value={landForm.status}
                    onChange={(e) => setLandForm({ ...landForm, status: e.target.value })}
                  >
                    <option value="Running">Running</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Total Shares</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={landForm.totalShares}
                    onChange={(e) => setLandForm({ ...landForm, totalShares: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Price per Share (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="1000"
                    required
                    value={landForm.sharePrice}
                    onChange={(e) => setLandForm({ ...landForm, sharePrice: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddLand(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Project</button>
            </div>
          </form>
        </div>
      )}

      {sellLand && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleSellSubmit}>
            <div className="modal-header">
              <div className="modal-title">Sell Shares — {sellLand.name}</div>
              <button type="button" className="btn btn-sm" onClick={() => setSellLand(null)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              <div className="tabs" style={{ marginBottom: 4 }}>
                <button
                  type="button"
                  className={`tab ${sellForm.mode === 'existing' ? 'active' : ''}`}
                  onClick={() => setSellForm({ ...sellForm, mode: 'existing' })}
                >
                  Existing Shareholder
                </button>
                <button
                  type="button"
                  className={`tab ${sellForm.mode === 'new' ? 'active' : ''}`}
                  onClick={() => setSellForm({ ...sellForm, mode: 'new' })}
                >
                  New Shareholder
                </button>
              </div>

              {sellForm.mode === 'existing' ? (
                <div className="form-field">
                  <label className="form-label">Shareholder</label>
                  <select
                    className="select"
                    value={sellForm.shareholderId}
                    onChange={(e) => setSellForm({ ...sellForm, shareholderId: e.target.value })}
                  >
                    {shareholders.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.phone})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="form-grid">
                  <div className="form-field">
                    <label className="form-label">Full Name</label>
                    <input
                      className="input"
                      required
                      value={sellForm.newName}
                      onChange={(e) => setSellForm({ ...sellForm, newName: e.target.value })}
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Phone</label>
                    <input
                      className="input"
                      required
                      value={sellForm.newPhone}
                      onChange={(e) => setSellForm({ ...sellForm, newPhone: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">
                    Shares (Avail: {sellLand.totalShares - getLandSoldShares(sellLand.id, shareholders)})
                  </label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    max={sellLand.totalShares - getLandSoldShares(sellLand.id, shareholders)}
                    required
                    value={sellForm.shares}
                    onChange={(e) => setSellForm({ ...sellForm, shares: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Total Price</label>
                  <input
                    className="input"
                    disabled
                    value={fmt((Number(sellForm.shares) || 0) * sellLand.sharePrice)}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Initial Payment (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    max={(Number(sellForm.shares) || 1) * sellLand.sharePrice}
                    value={sellForm.paid}
                    onChange={(e) => setSellForm({ ...sellForm, paid: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Deposit Account</label>
                  <select
                    className="select"
                    value={sellForm.accountId}
                    onChange={(e) => setSellForm({ ...sellForm, accountId: e.target.value })}
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label className="form-label">Payment Schedule</label>
                <input
                  className="input"
                  value={sellForm.schedule}
                  onChange={(e) => setSellForm({ ...sellForm, schedule: e.target.value })}
                  placeholder="e.g. Monthly 100,000"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setSellLand(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Sale</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
