import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { fmt, getPhaseFinancials, getShareholderSummary } from '../utils/calculations';

export default function PhasesView({
  lands,
  shareholders,
  phases,
  phasePayments,
  materials,
  onAddPhase,
}) {
  const [selectedPhaseId, setSelectedPhaseId] = useState(phases[0]?.id || '');
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    landId: lands[0]?.id || '',
    name: '',
    estimatedCost: 800000,
    perShareBill: 100000,
    otherExpense: 50000,
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.landId) return;
    const newId = onAddPhase({
      landId: form.landId,
      name: form.name.trim(),
      estimatedCost: Number(form.estimatedCost) || 0,
      perShareBill: Number(form.perShareBill) || 0,
      otherExpense: Number(form.otherExpense) || 0,
    });
    setSelectedPhaseId(newId);
    setForm({ landId: lands[0]?.id || '', name: '', estimatedCost: 800000, perShareBill: 100000, otherExpense: 50000 });
    setShowAdd(false);
  };

  const activePhase = phases.find((p) => p.id === selectedPhaseId) || phases[0];

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Construction Phases & Company Loss Check</div>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={14} /> Bill New Phase
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Phase</th>
                <th>Project</th>
                <th className="num">Per Share</th>
                <th className="num">Collected</th>
                <th className="num">Estimated</th>
                <th className="num">Actual Cost</th>
                <th className="num">Estimate Variance</th>
                <th className="num">Company Loss</th>
              </tr>
            </thead>
            <tbody>
              {phases.map((ph) => {
                const landName = lands.find((l) => l.id === ph.landId)?.name || '-';
                const fin = getPhaseFinancials(ph, shareholders, phasePayments, materials);
                const isSelected = activePhase?.id === ph.id;
                return (
                  <tr
                    key={ph.id}
                    onClick={() => setSelectedPhaseId(ph.id)}
                    style={{
                      cursor: 'pointer',
                      background: isSelected ? '#eff6ff' : undefined,
                    }}
                  >
                    <td><strong>{ph.name}</strong></td>
                    <td className="text-muted">{landName}</td>
                    <td className="num">{fmt(ph.perShareBill)}</td>
                    <td className="num text-green">{fmt(fin.totalCollected)}</td>
                    <td className="num">{fmt(fin.estimatedCost)}</td>
                    <td className="num">{fmt(fin.actualCost)}</td>
                    <td className="num">
                      {fin.estimateVariance > 0 ? (
                        <span className="badge badge-red">+{fmt(fin.estimateVariance)} Over</span>
                      ) : (
                        <span className="badge badge-green">-{fmt(Math.abs(fin.estimateVariance))} Saved</span>
                      )}
                    </td>
                    <td className="num">
                      {fin.companyLoss > 0 ? (
                        <span className="badge badge-red">{fmt(fin.companyLoss)}</span>
                      ) : (
                        <span className="badge badge-green">৳ 0</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {activePhase && (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">
              Shareholder Billing & Carry-Forward — {activePhase.name}
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Shareholder</th>
                  <th className="num">Shares</th>
                  <th className="num">Phase Bill</th>
                  <th className="num">Phase Paid</th>
                  <th className="num">Phase Due</th>
                  <th className="num">Total Carry-Forward Due</th>
                </tr>
              </thead>
              <tbody>
                {shareholders
                  .filter((sh) => sh.holdings.some((h) => h.landId === activePhase.landId))
                  .map((sh) => {
                    const shares = sh.holdings
                      .filter((h) => h.landId === activePhase.landId)
                      .reduce((s, h) => s + Number(h.shares), 0);
                    const bill = shares * Number(activePhase.perShareBill);
                    const paid = phasePayments
                      .filter((p) => p.phaseId === activePhase.id && p.shareholderId === sh.id)
                      .reduce((s, p) => s + Number(p.amount), 0);
                    const due = Math.max(0, bill - paid);
                    const summary = getShareholderSummary(sh, phases, phasePayments);
                    return (
                      <tr key={sh.id}>
                        <td><strong>{sh.name}</strong></td>
                        <td className="num">{shares}</td>
                        <td className="num">{fmt(bill)}</td>
                        <td className="num text-green">{fmt(paid)}</td>
                        <td className="num">{due > 0 ? <span className="text-red">{fmt(due)}</span> : '৳ 0'}</td>
                        <td className="num">
                          {summary.totalDue > 0 ? (
                            <span className="badge badge-red">{fmt(summary.totalDue)}</span>
                          ) : (
                            <span className="badge badge-green">৳ 0</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreate}>
            <div className="modal-header">
              <div className="modal-title">Bill New Construction Phase</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAdd(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label">Project / Land</label>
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
                <label className="form-label">Phase Name</label>
                <input
                  className="input"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Phase 3: Brick & Plaster"
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Estimated Cost (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={form.estimatedCost}
                    onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Bill per Share (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={form.perShareBill}
                    onChange={(e) => setForm({ ...form, perShareBill: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Labor / Other Expense (৳)</label>
                <input
                  className="input"
                  type="number"
                  min="0"
                  required
                  value={form.otherExpense}
                  onChange={(e) => setForm({ ...form, otherExpense: e.target.value })}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create & Bill Phase</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
