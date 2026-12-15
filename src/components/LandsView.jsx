import React, { useState } from 'react';
import { Plus, ShoppingBag, ArrowLeft, Check, Building2 } from 'lucide-react';
import {
  fmt,
  buildFloorGrid,
  getProjectDues,
  getProjectUnitBreakdown,
} from '../utils/calculations';

const STAGES = [
  { id: 1, label: 'Land Sale to Shareholders' },
  { id: 2, label: 'Construction' },
  { id: 3, label: 'Flat Handover' },
];

export default function LandsView({
  lands,
  shareholders,
  companyFlatSales,
  users,
  phases,
  phasePayments,
  bankAccounts,
  canEdit,
  onAddLand,
  onSellShare,
  onSellCompanyFlat,
  onUpdateProjectStage,
}) {
  const [subTab, setSubTab] = useState('all'); // 'all' | 'Running' | 'Completed'
  const [selectedLandId, setSelectedLandId] = useState(null);
  const [showAddLand, setShowAddLand] = useState(false);
  const [sellLand, setSellLand] = useState(null);
  const [sellFlatModal, setSellFlatModal] = useState(null); // { land, unitCode }

  const salesmen = users.filter((u) => u.roleId === 'salesman' || u.roleId === 'admin');

  const [landForm, setLandForm] = useState({
    name: '',
    location: '',
    landArea: '6 Katha',
    floors: 4,
    unitsPerFloor: 4,
    sharePrice: 500000,
    flatSellPrice: 4800000,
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

  const [flatForm, setFlatForm] = useState({
    buyerName: '',
    buyerPhone: '',
    price: 5000000,
    paid: 5000000,
    salesmanId: salesmen[0]?.id || 'u4',
    accountId: bankAccounts[0]?.id || 'b1',
  });

  const filteredLands = subTab === 'all'
    ? lands
    : lands.filter((l) => l.status === subTab);

  const selectedLand = lands.find((l) => l.id === selectedLandId) || null;

  const handleCreateLand = (e) => {
    e.preventDefault();
    if (!landForm.name.trim()) return;
    const floors = Number(landForm.floors) || 4;
    const unitsPerFloor = Number(landForm.unitsPerFloor) || 4;
    const totalShares = floors * unitsPerFloor;
    onAddLand({
      name: landForm.name.trim(),
      location: landForm.location.trim() || 'Dhaka',
      landArea: landForm.landArea.trim() || '5 Katha',
      buildingPlan: `${floors} Floors · ${totalShares} Flats`,
      floors,
      unitsPerFloor,
      totalShares,
      sharePrice: Number(landForm.sharePrice) || 500000,
      flatSellPrice: Number(landForm.flatSellPrice) || 4800000,
      status: landForm.status,
      stage: landForm.status === 'Completed' ? 3 : 1,
    });
    setLandForm({
      name: '',
      location: '',
      landArea: '6 Katha',
      floors: 4,
      unitsPerFloor: 4,
      sharePrice: 500000,
      flatSellPrice: 4800000,
      status: 'Running',
    });
    setShowAddLand(false);
  };

  const handleSellSubmit = (e) => {
    e.preventDefault();
    if (!sellLand) return;
    const units = getProjectUnitBreakdown(sellLand, shareholders, companyFlatSales);
    const reqShares = Number(sellForm.shares) || 1;
    if (reqShares <= 0 || reqShares > units.companyRemaining) return;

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

  const handleFlatSellSubmit = (e) => {
    e.preventDefault();
    if (!sellFlatModal || !flatForm.buyerName.trim()) return;
    onSellCompanyFlat({
      land: sellFlatModal.land,
      unitCode: sellFlatModal.unitCode,
      buyerName: flatForm.buyerName.trim(),
      buyerPhone: flatForm.buyerPhone.trim() || '-',
      price: Number(flatForm.price) || 0,
      paid: Number(flatForm.paid) || 0,
      salesmanId: flatForm.salesmanId,
      accountId: flatForm.accountId,
    });
    setSellFlatModal(null);
  };

  const openCompanyFlatModal = (land, unitCode = '') => {
    setSellFlatModal({ land, unitCode });
    setFlatForm({
      buyerName: '',
      buyerPhone: '',
      price: land.flatSellPrice || 5000000,
      paid: land.flatSellPrice || 5000000,
      salesmanId: salesmen[0]?.id || 'u4',
      accountId: bankAccounts[0]?.id || 'b1',
    });
  };

  // Project Detail View with 3-Stage Timeline + Floor-by-Floor Visual Grid
  if (selectedLand) {
    const units = getProjectUnitBreakdown(selectedLand, shareholders, companyFlatSales);
    const floorRows = buildFloorGrid(selectedLand, shareholders, companyFlatSales);
    const dues = getProjectDues(selectedLand, shareholders, phases, phasePayments);
    const projectHolders = shareholders.filter((sh) =>
      sh.holdings.some((h) => h.landId === selectedLand.id)
    );
    const projectPhases = phases.filter((p) => p.landId === selectedLand.id);
    const currentStage = selectedLand.stage || 1;
    const isCompleted = selectedLand.status === 'Completed';

    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <button className="btn" onClick={() => setSelectedLandId(null)}>
            <ArrowLeft size={14} /> Back to Land Projects
          </button>
          <div style={{ display: 'flex', gap: 8 }}>
            {canEdit && !isCompleted && units.companyRemaining > 0 && (
              <button
                className="btn btn-primary"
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
                <ShoppingBag size={14} /> Sell Land Share
              </button>
            )}
            {canEdit && units.companyRemaining > 0 && (
              <button
                className="btn btn-green"
                onClick={() => openCompanyFlatModal(selectedLand, '')}
              >
                <Building2 size={14} /> Sell Company Flat
              </button>
            )}
          </div>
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
                Share Price: {fmt(selectedLand.sharePrice)} · Company Flat Price: {fmt(selectedLand.flatSellPrice || 5000000)} · Start: {selectedLand.startDate || '-'} · Handover: {selectedLand.handoverDate || '-'}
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
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8, borderTop: '1px solid var(--border)', paddingTop: 12, flexWrap: 'wrap' }}>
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

        {/* Visual Floor-by-Floor Flat Ownership & Availability */}
        <div className="panel">
          <div className="panel-header">
            <div>
              <div className="panel-title">Floor-by-Floor Flat Status ({units.totalUnits} Planned Flats)</div>
              <div className="text-muted" style={{ fontSize: 12 }}>
                Shareholder Booked: <strong>{units.shareholderBooked}</strong> · Company Sold: <strong>{units.companySold}</strong> · Company Remaining (Available): <strong>{units.companyRemaining}</strong>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 11 }}>
              <span className="badge badge-sky">Shareholder Booked ({units.shareholderBooked})</span>
              <span className="badge badge-green">Company Sold ({units.companySold})</span>
              <span className="badge badge-gray">Company Available ({units.companyRemaining})</span>
            </div>
          </div>
          <div className="panel-body">
            <div className="floor-stack">
              {floorRows.map((row) => (
                <div key={row.floor} className="floor-row">
                  <div className="floor-label">Floor {row.floor}</div>
                  <div className="floor-units">
                    {row.units.map((u) => (
                      <div
                        key={u.code}
                        className={`flat-box ${u.status}`}
                        onClick={() => {
                          if (u.status === 'available' && canEdit) {
                            openCompanyFlatModal(selectedLand, u.code);
                          }
                        }}
                        title={u.status === 'available' ? 'Click to sell this company-owned flat' : u.owner}
                      >
                        <div className="flat-unit">
                          <span>Flat {u.code}</span>
                          <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--text-muted)' }}>
                            {u.status === 'shareholder' ? 'Share' : u.status === 'company-sold' ? 'Sold' : 'Open'}
                          </span>
                        </div>
                        <div className="flat-owner">{u.owner}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Project Financial Summary */}
        <div className="stats-grid">
          <div className="stat-card green">
            <div className="stat-label">Shareholder Collected</div>
            <div className="stat-value">{fmt(dues.landPaid + dues.phasePaid)}</div>
            <div className="stat-sub">Land: {fmt(dues.landPaid)} · Phases: {fmt(dues.phasePaid)}</div>
          </div>
          <div className="stat-card sky">
            <div className="stat-label">Company Flat Sales</div>
            <div className="stat-value">
              {fmt(units.companySales.reduce((s, c) => s + Number(c.paid), 0))}
            </div>
            <div className="stat-sub">{units.companySold} flat(s) sold by company</div>
          </div>
          <div className="stat-card sky">
            <div className="stat-label">Land + Phase Due</div>
            <div className="stat-value">{fmt(dues.totalDue)}</div>
            <div className="stat-sub">Land: {fmt(dues.landDue)} · Phase: {fmt(dues.phaseDue)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Unsold Company Value</div>
            <div className="stat-value">{fmt(units.companyRemaining * (selectedLand.flatSellPrice || 5000000))}</div>
            <div className="stat-sub">{units.companyRemaining} remaining flat(s)</div>
          </div>
        </div>

        {/* Company Flat Sales Table */}
        {units.companySales.length > 0 && (
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">Company-Owned Flats Sold ({units.companySales.length})</div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Flat</th>
                    <th>Buyer</th>
                    <th>Phone</th>
                    <th>Salesman</th>
                    <th className="num">Price</th>
                    <th className="num">Paid</th>
                    <th className="num">Due</th>
                  </tr>
                </thead>
                <tbody>
                  {units.companySales.map((cs) => {
                    const sm = users.find((u) => u.id === cs.salesmanId)?.name || '-';
                    const due = Math.max(0, cs.price - cs.paid);
                    return (
                      <tr key={cs.id}>
                        <td><strong>Flat {cs.unitCode}</strong></td>
                        <td>{cs.buyerName}</td>
                        <td className="text-muted">{cs.buyerPhone}</td>
                        <td><span className="badge badge-sky">{sm}</span></td>
                        <td className="num">{fmt(cs.price)}</td>
                        <td className="num text-green">{fmt(cs.paid)}</td>
                        <td className="num">{due > 0 ? <span className="text-red">{fmt(due)}</span> : '৳ 0'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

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
          <span className="text-muted" style={{ fontSize: 12 }}>
            Click any project to view floor-by-floor flats & timeline
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Location</th>
                <th>Status</th>
                <th>Timeline Stage</th>
                <th className="num">Total Flats</th>
                <th className="num">Shareholder Booked</th>
                <th className="num">Company Sold</th>
                <th className="num">Company Remaining</th>
                {canEdit && <th className="num">Action</th>}
              </tr>
            </thead>
            <tbody>
              {filteredLands.map((l) => {
                const u = getProjectUnitBreakdown(l, shareholders, companyFlatSales);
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
                    <td className="num">{u.totalUnits}</td>
                    <td className="num"><span className="badge badge-sky">{u.shareholderBooked}</span></td>
                    <td className="num"><span className="badge badge-green">{u.companySold}</span></td>
                    <td className="num">
                      <span className={`badge ${u.companyRemaining > 0 ? 'badge-amber' : 'badge-gray'}`}>
                        {u.companyRemaining}
                      </span>
                    </td>
                    {canEdit && (
                      <td className="num" onClick={(e) => e.stopPropagation()}>
                        {l.status === 'Running' ? (
                          <button
                            className="btn btn-sm btn-green"
                            disabled={u.companyRemaining === 0}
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
                        ) : (
                          <button
                            className="btn btn-sm btn-primary"
                            disabled={u.companyRemaining === 0}
                            onClick={() => openCompanyFlatModal(l, '')}
                          >
                            <Building2 size={13} /> Sell Flat
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Land Modal */}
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
                  <label className="form-label">Floors</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={landForm.floors}
                    onChange={(e) => setLandForm({ ...landForm, floors: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Flats per Floor</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    max="6"
                    required
                    value={landForm.unitsPerFloor}
                    onChange={(e) => setLandForm({ ...landForm, unitsPerFloor: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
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
                <div className="form-field">
                  <label className="form-label">Completed Flat Price (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="1000"
                    required
                    value={landForm.flatSellPrice}
                    onChange={(e) => setLandForm({ ...landForm, flatSellPrice: e.target.value })}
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

      {/* Sell Land Share Modal */}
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
                    Shares (Remaining: {getProjectUnitBreakdown(sellLand, shareholders, companyFlatSales).companyRemaining})
                  </label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    max={getProjectUnitBreakdown(sellLand, shareholders, companyFlatSales).companyRemaining}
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

      {/* Sell Company-Owned Flat Modal */}
      {sellFlatModal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleFlatSellSubmit}>
            <div className="modal-header">
              <div className="modal-title">
                Sell Company Flat — {sellFlatModal.land.name} {sellFlatModal.unitCode ? `(Flat ${sellFlatModal.unitCode})` : ''}
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setSellFlatModal(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Buyer Name</label>
                  <input
                    className="input"
                    required
                    value={flatForm.buyerName}
                    onChange={(e) => setFlatForm({ ...flatForm, buyerName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Buyer Phone</label>
                  <input
                    className="input"
                    required
                    value={flatForm.buyerPhone}
                    onChange={(e) => setFlatForm({ ...flatForm, buyerPhone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Flat Price (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="1000"
                    required
                    value={flatForm.price}
                    onChange={(e) => setFlatForm({ ...flatForm, price: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Paid Amount (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={flatForm.paid}
                    onChange={(e) => setFlatForm({ ...flatForm, paid: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Credited Salesman (for Incentive)</label>
                  <select
                    className="select"
                    value={flatForm.salesmanId}
                    onChange={(e) => setFlatForm({ ...flatForm, salesmanId: e.target.value })}
                  >
                    {salesmen.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Deposit Account</label>
                  <select
                    className="select"
                    value={flatForm.accountId}
                    onChange={(e) => setFlatForm({ ...flatForm, accountId: e.target.value })}
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setSellFlatModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Flat Sale</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
