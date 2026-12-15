import React, { useState } from 'react';
import { Eye, CreditCard } from 'lucide-react';
import { fmt, getShareholderSummary } from '../utils/calculations';

export default function ShareholdersView({
  lands,
  shareholders,
  phases,
  phasePayments,
  landPayments,
  bankAccounts,
  onRecordPayment,
}) {
  const [selectedSh, setSelectedSh] = useState(null);
  const [paySh, setPaySh] = useState(null);

  const [payForm, setPayForm] = useState({
    targetType: 'land',
    holdingId: '',
    phaseId: '',
    amount: 50000,
    accountId: bankAccounts[0]?.id || 'b1',
  });

  const summaries = shareholders.map((sh) => ({
    ...sh,
    summary: getShareholderSummary(sh, phases, phasePayments),
  }));

  const openPayModal = (sh) => {
    setPaySh(sh);
    const firstHolding = sh.holdings[0];
    const shPhases = sh.summary.phaseBreakdown;
    setPayForm({
      targetType: firstHolding && sh.summary.landDue > 0 ? 'land' : shPhases.length > 0 ? 'phase' : 'land',
      holdingId: firstHolding?.id || '',
      phaseId: shPhases[0]?.phaseId || '',
      amount: 50000,
      accountId: bankAccounts[0]?.id || 'b1',
    });
  };

  const handlePaySubmit = (e) => {
    e.preventDefault();
    if (!paySh) return;
    const amt = Number(payForm.amount) || 0;
    if (amt <= 0) return;
    onRecordPayment({
      shareholder: paySh,
      targetType: payForm.targetType,
      holdingId: payForm.holdingId,
      phaseId: payForm.phaseId,
      amount: amt,
      accountId: payForm.accountId,
    });
    setPaySh(null);
  };

  const getCustomerHistory = (sh) => {
    const lPays = (landPayments || [])
      .filter((lp) => lp.shareholderId === sh.id)
      .map((lp) => {
        const landName = lands.find((l) => l.id === lp.landId)?.name || 'Land';
        return {
          id: lp.id,
          date: lp.date,
          project: landName,
          phaseOrType: 'Land Share',
          note: lp.note || 'Land installment',
          amount: lp.amount,
        };
      });

    const pPays = phasePayments
      .filter((pp) => pp.shareholderId === sh.id)
      .map((pp) => {
        const ph = phases.find((p) => p.id === pp.phaseId);
        const landName = lands.find((l) => l.id === ph?.landId)?.name || '-';
        return {
          id: pp.id,
          date: pp.date,
          project: landName,
          phaseOrType: ph?.name || 'Construction Phase',
          note: 'Phase payment',
          amount: pp.amount,
        };
      });

    return [...lPays, ...pPays].sort((a, b) => (a.date < b.date ? 1 : -1));
  };

  return (
    <div>
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Shareholders & Customer-Wise Ledger</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Shareholder</th>
                <th className="num">Shares</th>
                <th className="num">Land Total</th>
                <th className="num">Land Due</th>
                <th className="num">Phase Billed</th>
                <th className="num">Phase Due</th>
                <th className="num">Total Paid</th>
                <th className="num">Total Due</th>
                <th className="num">Actions</th>
              </tr>
            </thead>
            <tbody>
              {summaries.map((sh) => (
                <tr key={sh.id}>
                  <td>
                    <strong>{sh.name}</strong>
                    <div className="text-muted" style={{ fontSize: 11 }}>{sh.phone}</div>
                  </td>
                  <td className="num"><span className="badge badge-sky">{sh.summary.totalShares}</span></td>
                  <td className="num">{fmt(sh.summary.landTotal)}</td>
                  <td className="num">{fmt(sh.summary.landDue)}</td>
                  <td className="num">{fmt(sh.summary.phaseBilled)}</td>
                  <td className="num">{fmt(sh.summary.phaseDue)}</td>
                  <td className="num text-green">{fmt(sh.summary.landPaid + sh.summary.phasePaid)}</td>
                  <td className="num">
                    {sh.summary.totalDue > 0 ? (
                      <span className="text-red">{fmt(sh.summary.totalDue)}</span>
                    ) : (
                      <span className="badge badge-green">All Clear</span>
                    )}
                  </td>
                  <td className="num">
                    <div style={{ display: 'inline-flex', gap: 6 }}>
                      <button className="btn btn-sm" onClick={() => setSelectedSh(sh)}>
                        <Eye size={13} /> Ledger
                      </button>
                      {sh.summary.totalDue > 0 && (
                        <button className="btn btn-sm btn-green" onClick={() => openPayModal(sh)}>
                          <CreditCard size={13} /> Collect
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSh && (() => {
        const history = getCustomerHistory(selectedSh);
        const totalPaid = selectedSh.summary.landPaid + selectedSh.summary.phasePaid;
        return (
          <div className="modal-backdrop">
            <div className="modal" style={{ maxWidth: 740 }}>
              <div className="modal-header">
                <div>
                  <div className="modal-title">{selectedSh.name} — Complete Customer Ledger</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>
                    {selectedSh.phone} · {selectedSh.summary.totalShares} Total Shares
                  </div>
                </div>
                <button className="btn btn-sm" onClick={() => setSelectedSh(null)}>Close</button>
              </div>
              <div className="modal-body">
                <div className="stats-grid" style={{ marginBottom: 4 }}>
                  <div className="stat-card">
                    <div className="stat-label">Total Billed</div>
                    <div className="stat-value" style={{ fontSize: 16 }}>
                      {fmt(selectedSh.summary.landTotal + selectedSh.summary.phaseBilled)}
                    </div>
                  </div>
                  <div className="stat-card green">
                    <div className="stat-label">Total Paid</div>
                    <div className="stat-value" style={{ fontSize: 16 }}>{fmt(totalPaid)}</div>
                  </div>
                  <div className={`stat-card ${selectedSh.summary.totalDue > 0 ? 'red' : 'green'}`}>
                    <div className="stat-label">Remaining Due</div>
                    <div className="stat-value" style={{ fontSize: 16 }}>{fmt(selectedSh.summary.totalDue)}</div>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 4 }}>
                  <div className="panel-header"><div className="panel-title">Land Share Holdings</div></div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Project</th>
                          <th className="num">Shares</th>
                          <th>Schedule</th>
                          <th className="num">Paid</th>
                          <th className="num">Due</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedSh.holdings.map((h) => {
                          const landName = lands.find((l) => l.id === h.landId)?.name || '-';
                          const due = Math.max(0, h.totalPrice - h.paid);
                          return (
                            <tr key={h.id}>
                              <td>{landName}</td>
                              <td className="num">{h.shares}</td>
                              <td className="text-muted">{h.schedule}</td>
                              <td className="num text-green">{fmt(h.paid)}</td>
                              <td className="num">{due > 0 ? <span className="text-red">{fmt(due)}</span> : '৳ 0'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 4 }}>
                  <div className="panel-header"><div className="panel-title">Construction Phases (Auto Carry-Forward)</div></div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Phase</th>
                          <th className="num">Billed</th>
                          <th className="num">Paid</th>
                          <th className="num">Carried Due</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedSh.summary.phaseBreakdown.map((pb) => (
                          <tr key={pb.phaseId}>
                            <td>{pb.phaseName}</td>
                            <td className="num">{fmt(pb.bill)}</td>
                            <td className="num text-green">{fmt(pb.paid)}</td>
                            <td className="num">{pb.due > 0 ? <span className="text-red">{fmt(pb.due)}</span> : '৳ 0'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="panel" style={{ marginBottom: 0 }}>
                  <div className="panel-header">
                    <div className="panel-title">Payment History (Date & Phase Wise)</div>
                  </div>
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Project</th>
                          <th>Phase / Account</th>
                          <th>Note</th>
                          <th className="num">Amount Paid</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="text-muted" style={{ textAlign: 'center', padding: 12 }}>
                              No payments recorded yet.
                            </td>
                          </tr>
                        ) : (
                          history.map((h) => (
                            <tr key={h.id}>
                              <td className="text-muted">{h.date}</td>
                              <td>{h.project}</td>
                              <td><strong>{h.phaseOrType}</strong></td>
                              <td className="text-muted">{h.note}</td>
                              <td className="num text-green">+{fmt(h.amount)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {paySh && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handlePaySubmit}>
            <div className="modal-header">
              <div className="modal-title">Collect Payment — {paySh.name}</div>
              <button type="button" className="btn btn-sm" onClick={() => setPaySh(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="tabs" style={{ marginBottom: 4 }}>
                <button
                  type="button"
                  className={`tab ${payForm.targetType === 'land' ? 'active' : ''}`}
                  onClick={() => setPayForm({ ...payForm, targetType: 'land' })}
                >
                  Land Share Due
                </button>
                <button
                  type="button"
                  className={`tab ${payForm.targetType === 'phase' ? 'active' : ''}`}
                  onClick={() => setPayForm({ ...payForm, targetType: 'phase' })}
                >
                  Construction Phase Due
                </button>
              </div>

              {payForm.targetType === 'land' ? (
                <div className="form-field">
                  <label className="form-label">Select Land Holding</label>
                  <select
                    className="select"
                    value={payForm.holdingId}
                    onChange={(e) => setPayForm({ ...payForm, holdingId: e.target.value })}
                  >
                    {paySh.holdings.map((h) => {
                      const landName = lands.find((l) => l.id === h.landId)?.name || '-';
                      const due = Math.max(0, h.totalPrice - h.paid);
                      return (
                        <option key={h.id} value={h.id}>
                          {landName} (Due: {fmt(due)})
                        </option>
                      );
                    })}
                  </select>
                </div>
              ) : (
                <div className="form-field">
                  <label className="form-label">Select Phase</label>
                  <select
                    className="select"
                    value={payForm.phaseId}
                    onChange={(e) => setPayForm({ ...payForm, phaseId: e.target.value })}
                  >
                    {paySh.summary.phaseBreakdown.map((pb) => (
                      <option key={pb.phaseId} value={pb.phaseId}>
                        {pb.phaseName} (Due: {fmt(pb.due)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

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
                  <label className="form-label">Deposit Account</label>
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
              <button type="button" className="btn" onClick={() => setPaySh(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Record Payment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
