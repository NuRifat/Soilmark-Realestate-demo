import React, { useState } from 'react';
import { Award, Edit2, CreditCard } from 'lucide-react';
import { fmt, getProjectUnitBreakdown } from '../utils/calculations';

export default function SalesView({
  lands,
  shareholders,
  companyFlatSales,
  salesTargets,
  leads,
  users,
  bankAccounts,
  currentUser,
  onUpdateTarget,
  onPayIncentive,
}) {
  const isAdmin = currentUser.roleId === 'admin';
  const [editTarget, setEditTarget] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [payForm, setPayForm] = useState({ amount: 50000, accountId: bankAccounts[0]?.id || 'b3' });

  const projectRows = lands.map((l) => ({
    ...l,
    units: getProjectUnitBreakdown(l, shareholders, companyFlatSales),
  }));

  const totalRemaining = projectRows.reduce((s, p) => s + p.units.companyRemaining, 0);
  const totalCompanySold = projectRows.reduce((s, p) => s + p.units.companySold, 0);
  const totalFlatRevenue = companyFlatSales.reduce((s, c) => s + Number(c.price), 0);

  const teamRows = salesTargets.map((st) => {
    const user = users.find((u) => u.id === st.salesmanId);
    const flatSales = companyFlatSales.filter((c) => c.salesmanId === st.salesmanId);
    const wonLeads = leads.filter((l) => l.ownerId === st.salesmanId && l.stage === 'Won');
    const achievedUnits = flatSales.length + wonLeads.length;
    const achievedAmount = flatSales.reduce((s, c) => s + Number(c.price), 0);
    const earnedIncentive = achievedUnits * Number(st.incentivePerUnit);
    const pendingIncentive = Math.max(0, earnedIncentive - Number(st.paidIncentive));
    const pct = st.targetUnits > 0 ? Math.min(100, Math.round((achievedUnits / st.targetUnits) * 100)) : 0;

    return {
      ...st,
      name: user?.name || 'Salesman',
      achievedUnits,
      achievedAmount,
      earnedIncentive,
      pendingIncentive,
      pct,
    };
  });

  const totalEarnedIncentives = teamRows.reduce((s, r) => s + r.earnedIncentive, 0);

  const handleSaveTarget = (e) => {
    e.preventDefault();
    if (!editTarget) return;
    onUpdateTarget(editTarget.id, {
      targetUnits: Number(editTarget.targetUnits) || 1,
      targetAmount: Number(editTarget.targetAmount) || 0,
      incentivePerUnit: Number(editTarget.incentivePerUnit) || 0,
    });
    setEditTarget(null);
  };

  const handlePaySubmit = (e) => {
    e.preventDefault();
    if (!payModal) return;
    const amt = Number(payForm.amount) || 0;
    if (amt <= 0) return;
    onPayIncentive(payModal.id, amt, payForm.accountId, payModal.name);
    setPayModal(null);
  };

  return (
    <div>
      <div className="kpi-grid-3" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
        <div className="kpi-card">
          <div className="kpi-value">{totalRemaining}</div>
          <div className="kpi-label">Company Flats / Shares Remaining</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value text-green">{totalCompanySold}</div>
          <div className="kpi-label">Company Flats Sold</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{fmt(totalFlatRevenue)}</div>
          <div className="kpi-label">Company Flat Sales Value</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value text-sky">{fmt(totalEarnedIncentives)}</div>
          <div className="kpi-label">Total Employee Incentives Earned</div>
        </div>
      </div>

      {/* Sales Team Targets & Incentives */}
      <div className="panel">
        <div className="panel-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Award size={16} color="var(--primary)" />
            <div className="panel-title">Sales Team Targets & Employee Incentives</div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th className="num">Target Units</th>
                <th className="num">Achieved</th>
                <th style={{ width: 150 }}>Progress</th>
                <th className="num">Flat Sales Value</th>
                <th className="num">Incentive / Unit</th>
                <th className="num">Earned</th>
                <th className="num">Pending</th>
                {isAdmin && <th className="num">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {teamRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.name}</strong>
                    {row.salesmanId === currentUser.id && (
                      <span className="badge badge-sky" style={{ marginLeft: 6 }}>You</span>
                    )}
                  </td>
                  <td className="num">{row.targetUnits}</td>
                  <td className="num"><strong>{row.achievedUnits}</strong></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="bar-track" style={{ flex: 1 }}>
                        <div
                          className={`bar-fill ${row.pct >= 100 ? 'green' : ''}`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 600 }}>{row.pct}%</span>
                    </div>
                  </td>
                  <td className="num">{fmt(row.achievedAmount)}</td>
                  <td className="num">{fmt(row.incentivePerUnit)}</td>
                  <td className="num text-green">{fmt(row.earnedIncentive)}</td>
                  <td className="num">
                    {row.pendingIncentive > 0 ? (
                      <span className="badge badge-amber">{fmt(row.pendingIncentive)}</span>
                    ) : (
                      <span className="badge badge-green">Paid</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="num">
                      <div style={{ display: 'inline-flex', gap: 6 }}>
                        <button
                          className="btn btn-sm"
                          onClick={() => setEditTarget({ ...row })}
                          title="Edit Target"
                        >
                          <Edit2 size={12} /> Target
                        </button>
                        {row.pendingIncentive > 0 && (
                          <button
                            className="btn btn-sm btn-green"
                            onClick={() => {
                              setPayModal(row);
                              setPayForm({ amount: row.pendingIncentive, accountId: bankAccounts[0]?.id || 'b3' });
                            }}
                          >
                            <CreditCard size={12} /> Pay
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Remaining Company-Owned Flats Across Projects */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Remaining Company-Owned Flats & Shares Available</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th className="num">Total Flats</th>
                <th className="num">Shareholder Booked</th>
                <th className="num">Company Sold</th>
                <th className="num">Remaining Available</th>
                <th className="num">Company Flat Price</th>
              </tr>
            </thead>
            <tbody>
              {projectRows.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td>
                    <span className={`badge ${p.status === 'Completed' ? 'badge-green' : 'badge-sky'}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="num">{p.units.totalUnits}</td>
                  <td className="num">{p.units.shareholderBooked}</td>
                  <td className="num text-green">{p.units.companySold}</td>
                  <td className="num">
                    <span className={`badge ${p.units.companyRemaining > 0 ? 'badge-amber' : 'badge-gray'}`}>
                      {p.units.companyRemaining}
                    </span>
                  </td>
                  <td className="num">{fmt(p.flatSellPrice || 5000000)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editTarget && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleSaveTarget}>
            <div className="modal-header">
              <div className="modal-title">Edit Target — {editTarget.name}</div>
              <button type="button" className="btn btn-sm" onClick={() => setEditTarget(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Target Units</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={editTarget.targetUnits}
                    onChange={(e) => setEditTarget({ ...editTarget, targetUnits: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Incentive per Unit (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={editTarget.incentivePerUnit}
                    onChange={(e) => setEditTarget({ ...editTarget, incentivePerUnit: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setEditTarget(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Target</button>
            </div>
          </form>
        </div>
      )}

      {payModal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handlePaySubmit}>
            <div className="modal-header">
              <div className="modal-title">Pay Incentive — {payModal.name}</div>
              <button type="button" className="btn btn-sm" onClick={() => setPayModal(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Amount (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">From Bank Account</label>
                  <select
                    className="select"
                    value={payForm.accountId}
                    onChange={(e) => setPayForm({ ...payForm, accountId: e.target.value })}
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setPayModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Payout</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
