import React, { useState } from 'react';
import { Plus, CreditCard } from 'lucide-react';
import { fmt, getSupplierLedger } from '../utils/calculations';

export default function MaterialsView({
  phases,
  suppliers,
  materials,
  supplierPayments,
  bankAccounts,
  onAddMaterial,
  onPaySupplier,
}) {
  const [tab, setTab] = useState('materials');
  const [showAddMat, setShowAddMat] = useState(false);
  const [paySup, setPaySup] = useState(null);

  const [matForm, setMatForm] = useState({
    phaseId: phases[0]?.id || '',
    supplierId: suppliers[0]?.id || '',
    item: '',
    qty: 100,
    unit: 'Bags',
    unitCost: 550,
  });

  const [payForm, setPayForm] = useState({
    amount: 50000,
    accountId: bankAccounts[0]?.id || 'b1',
    note: '',
  });

  const handleAddMat = (e) => {
    e.preventDefault();
    if (!matForm.item.trim()) return;
    onAddMaterial({
      phaseId: matForm.phaseId,
      supplierId: matForm.supplierId,
      item: matForm.item.trim(),
      qty: Number(matForm.qty) || 1,
      unit: matForm.unit.trim() || 'Unit',
      unitCost: Number(matForm.unitCost) || 0,
    });
    setMatForm({ ...matForm, item: '', qty: 100, unitCost: 550 });
    setShowAddMat(false);
  };

  const handlePaySup = (e) => {
    e.preventDefault();
    if (!paySup) return;
    const amt = Number(payForm.amount) || 0;
    if (amt <= 0) return;
    onPaySupplier({
      supplier: paySup,
      amount: amt,
      accountId: payForm.accountId,
      note: payForm.note.trim() || 'Supplier payment',
    });
    setPaySup(null);
  };

  return (
    <div>
      <div className="tabs">
        <button
          className={`tab ${tab === 'materials' ? 'active' : ''}`}
          onClick={() => setTab('materials')}
        >
          Raw Materials
        </button>
        <button
          className={`tab ${tab === 'suppliers' ? 'active' : ''}`}
          onClick={() => setTab('suppliers')}
        >
          Supplier Ledgers
        </button>
      </div>

      {tab === 'materials' ? (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Phase Raw Material Purchases</div>
            <button className="btn btn-primary" onClick={() => setShowAddMat(true)}>
              <Plus size={14} /> Add Material
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Item</th>
                  <th>Phase</th>
                  <th>Supplier</th>
                  <th className="num">Qty</th>
                  <th className="num">Unit Cost</th>
                  <th className="num">Total Cost</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((m) => {
                  const phaseName = phases.find((p) => p.id === m.phaseId)?.name || '-';
                  const supName = suppliers.find((s) => s.id === m.supplierId)?.name || '-';
                  return (
                    <tr key={m.id}>
                      <td className="text-muted">{m.date}</td>
                      <td><strong>{m.item}</strong></td>
                      <td>{phaseName}</td>
                      <td>{supName}</td>
                      <td className="num">{m.qty} {m.unit}</td>
                      <td className="num">{fmt(m.unitCost)}</td>
                      <td className="num"><strong>{fmt(m.totalCost)}</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Supplier Ledgers</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Supplier</th>
                  <th>Phone</th>
                  <th className="num">Total Billed</th>
                  <th className="num">Paid</th>
                  <th className="num">Payable Due</th>
                  <th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((sup) => {
                  const led = getSupplierLedger(sup, materials, supplierPayments);
                  return (
                    <tr key={sup.id}>
                      <td><strong>{sup.name}</strong></td>
                      <td className="text-muted">{sup.phone}</td>
                      <td className="num">{fmt(led.billed)}</td>
                      <td className="num text-green">{fmt(led.paid)}</td>
                      <td className="num">
                        {led.payable > 0 ? (
                          <span className="text-red">{fmt(led.payable)}</span>
                        ) : (
                          <span className="badge badge-green">Settled</span>
                        )}
                      </td>
                      <td className="num">
                        {led.payable > 0 && (
                          <button
                            className="btn btn-sm btn-green"
                            onClick={() => {
                              setPaySup(sup);
                              setPayForm({ amount: led.payable, accountId: bankAccounts[0]?.id || 'b1', note: '' });
                            }}
                          >
                            <CreditCard size={13} /> Pay
                          </button>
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

      {showAddMat && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleAddMat}>
            <div className="modal-header">
              <div className="modal-title">Record Raw Material</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddMat(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Phase</label>
                  <select
                    className="select"
                    value={matForm.phaseId}
                    onChange={(e) => setMatForm({ ...matForm, phaseId: e.target.value })}
                  >
                    {phases.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Supplier</label>
                  <select
                    className="select"
                    value={matForm.supplierId}
                    onChange={(e) => setMatForm({ ...matForm, supplierId: e.target.value })}
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Material Item</label>
                <input
                  className="input"
                  required
                  value={matForm.item}
                  onChange={(e) => setMatForm({ ...matForm, item: e.target.value })}
                  placeholder="e.g. OPC Cement"
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Quantity</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={matForm.qty}
                    onChange={(e) => setMatForm({ ...matForm, qty: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Unit</label>
                  <input
                    className="input"
                    required
                    value={matForm.unit}
                    onChange={(e) => setMatForm({ ...matForm, unit: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Unit Cost (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={matForm.unitCost}
                    onChange={(e) => setMatForm({ ...matForm, unitCost: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddMat(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Material</button>
            </div>
          </form>
        </div>
      )}

      {paySup && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handlePaySup}>
            <div className="modal-header">
              <div className="modal-title">Pay Supplier — {paySup.name}</div>
              <button type="button" className="btn btn-sm" onClick={() => setPaySup(null)}>Close</button>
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
              <div className="form-field">
                <label className="form-label">Note</label>
                <input
                  className="input"
                  value={payForm.note}
                  onChange={(e) => setPayForm({ ...payForm, note: e.target.value })}
                  placeholder="Optional payment reference"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setPaySup(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Payment</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
