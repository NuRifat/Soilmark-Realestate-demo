import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { fmt, getProjectDues } from '../utils/calculations';

export default function AccountsView({
  bankAccounts,
  transactions,
  lands,
  shareholders,
  phases,
  phasePayments,
  onAddTransaction,
}) {
  const [filterAccount, setFilterAccount] = useState('all');
  const [showAdd, setShowAdd] = useState(false);

  const [form, setForm] = useState({
    accountId: bankAccounts[0]?.id || 'b1',
    type: 'Debit',
    category: 'Company Expense',
    description: '',
    amount: 10000,
  });

  const filteredTx = filterAccount === 'all'
    ? transactions
    : transactions.filter((t) => t.accountId === filterAccount);

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.description.trim()) return;
    onAddTransaction({
      accountId: form.accountId,
      type: form.type,
      category: form.category.trim() || 'General',
      description: form.description.trim(),
      amount: Number(form.amount) || 0,
    });
    setForm({ ...form, description: '', amount: 10000 });
    setShowAdd(false);
  };

  return (
    <div>
      <div className="stats-grid">
        {bankAccounts.map((acc) => (
          <div key={acc.id} className="stat-card sky">
            <div className="stat-label">{acc.name}</div>
            <div className="stat-value">{fmt(acc.balance)}</div>
            <div className="stat-sub">A/C: {acc.number}</div>
          </div>
        ))}
      </div>

      {/* Project-Wise Dues */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Project-Wise Dues</div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th className="num">Land Billed</th>
                <th className="num">Land Collected</th>
                <th className="num">Land Due</th>
                <th className="num">Phase Billed</th>
                <th className="num">Phase Collected</th>
                <th className="num">Phase Due</th>
                <th className="num">Total Project Due</th>
              </tr>
            </thead>
            <tbody>
              {lands.map((l) => {
                const d = getProjectDues(l, shareholders, phases, phasePayments);
                return (
                  <tr key={l.id}>
                    <td><strong>{l.name}</strong></td>
                    <td>
                      <span className={`badge ${l.status === 'Completed' ? 'badge-green' : 'badge-sky'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td className="num">{fmt(d.landBilled)}</td>
                    <td className="num text-green">{fmt(d.landPaid)}</td>
                    <td className="num">{fmt(d.landDue)}</td>
                    <td className="num">{fmt(d.phaseBilled)}</td>
                    <td className="num text-green">{fmt(d.phasePaid)}</td>
                    <td className="num">{fmt(d.phaseDue)}</td>
                    <td className="num">
                      {d.totalDue > 0 ? (
                        <span className="badge badge-red">{fmt(d.totalDue)}</span>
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

      {/* Bank Statements */}
      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Bank Statements & Transactions</div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <select
              className="select"
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
            >
              <option value="all">All Accounts</option>
              {bankAccounts.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={14} /> Add Entry
            </button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Account</th>
                <th>Category</th>
                <th>Description</th>
                <th>Type</th>
                <th className="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTx.map((tx) => {
                const accName = bankAccounts.find((b) => b.id === tx.accountId)?.name || '-';
                return (
                  <tr key={tx.id}>
                    <td className="text-muted">{tx.date}</td>
                    <td>{accName}</td>
                    <td><span className="badge badge-gray">{tx.category}</span></td>
                    <td>{tx.description}</td>
                    <td>
                      <span className={`badge ${tx.type === 'Credit' ? 'badge-green' : 'badge-red'}`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className={`num ${tx.type === 'Credit' ? 'text-green' : 'text-red'}`}>
                      {tx.type === 'Credit' ? '+' : '-'}{fmt(tx.amount)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showAdd && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreate}>
            <div className="modal-header">
              <div className="modal-title">Record Bank Entry</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAdd(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Account</label>
                  <select
                    className="select"
                    value={form.accountId}
                    onChange={(e) => setForm({ ...form, accountId: e.target.value })}
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Type</label>
                  <select
                    className="select"
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                  >
                    <option value="Credit">Credit (In)</option>
                    <option value="Debit">Debit (Out)</option>
                  </select>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Category</label>
                  <input
                    className="input"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Amount (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Description</label>
                <input
                  className="input"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="e.g. Office rent / Utility bill"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAdd(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Entry</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
