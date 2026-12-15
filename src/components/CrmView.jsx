import React, { useState } from 'react';
import {
  Phone,
  MessageCircle,
  Eye,
  FileSpreadsheet,
  FileText,
  Upload,
  Plus,
} from 'lucide-react';
import { todayStr } from '../utils/calculations';

const STAGES = ['New', 'Contacted', 'Site Visit', 'Negotiating', 'Won', 'Lost'];
const PRIORITIES = ['Set', 'Low', 'Medium', 'High'];

const priorityStyle = (p) => {
  if (p === 'High') return { background: '#fee2e2', color: '#dc2626', borderColor: '#fecaca' };
  if (p === 'Medium') return { background: '#fef08a', color: '#854d0e', borderColor: '#fde047' };
  if (p === 'Low') return { background: '#dcfce7', color: '#15803d', borderColor: '#bbf7d0' };
  return { background: '#f8fafc', color: '#475569', borderColor: '#e2e8f0' };
};

const statusDotColor = (st) => {
  if (st === 'Won') return '#16a34a';
  if (st === 'Lost') return '#dc2626';
  if (st === 'Negotiating' || st === 'Site Visit') return '#0284c7';
  if (st === 'Contacted') return '#0ea5e9';
  return '#64748b';
};

const formatDateHeading = (iso) => {
  if (!iso) return 'Other';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function CrmView({
  leads,
  lands,
  users,
  currentUser,
  onAddLead,
  onUpdateStage,
  onUpdatePriority,
}) {
  const isAdmin = currentUser.roleId === 'admin';
  const [subNav, setSubNav] = useState('leads'); // 'leads' | 'clients' | 'followups'
  const [datePreset, setDatePreset] = useState('month');
  const [fromDate, setFromDate] = useState('2026-12-01');
  const [toDate, setToDate] = useState('2026-12-31');
  const [salesmanFilter, setSalesmanFilter] = useState('all');
  const [stageFilter, setStageFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [viewLead, setViewLead] = useState(null);

  const [quick, setQuick] = useState({
    name: '',
    phone: '',
    service: '',
    note: '',
    budget: '',
    priority: 'Set',
    date: todayStr(),
  });

  const salesmen = users.filter((u) => u.roleId === 'salesman' || u.roleId === 'admin');

  // Strict salesman isolation: non-admin sees only own leads
  const baseLeads = leads.filter((l) => (isAdmin ? true : l.ownerId === currentUser.id));

  const followUpCount = baseLeads.filter(
    (l) => l.stage === 'Site Visit' || l.stage === 'Negotiating'
  ).length;

  const filteredLeads = baseLeads.filter((l) => {
    if (subNav === 'clients' && l.stage !== 'Won') return false;
    if (subNav === 'followups' && l.stage !== 'Site Visit' && l.stage !== 'Negotiating') return false;
    if (isAdmin && salesmanFilter !== 'all' && l.ownerId !== salesmanFilter) return false;
    if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
    if (priorityFilter !== 'all' && (l.priority || 'Set') !== priorityFilter) return false;
    if (datePreset === 'today' && l.date !== todayStr()) return false;
    if (datePreset === 'range') {
      if (fromDate && l.date < fromDate) return false;
      if (toDate && l.date > toDate) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${l.name} ${l.phone} ${l.service || ''} ${l.note || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Group by date descending
  const grouped = [];
  const groupMap = {};
  const sorted = [...filteredLeads].sort((a, b) => ((a.date || '') < (b.date || '') ? 1 : -1));
  for (const ld of sorted) {
    const d = ld.date || todayStr();
    if (!groupMap[d]) {
      groupMap[d] = [];
      grouped.push({ date: d, items: groupMap[d] });
    }
    groupMap[d].push(ld);
  }

  const handleQuickAdd = (e) => {
    e.preventDefault();
    if (!quick.name.trim() || !quick.phone.trim()) return;
    onAddLead({
      name: quick.name.trim(),
      phone: quick.phone.trim(),
      landId: lands[0]?.id || '',
      service: quick.service.trim() || lands[0]?.name || 'General Inquiry',
      sharesInterested: 1,
      budget: quick.budget.trim() || '-',
      priority: quick.priority,
      stage: 'New',
      ownerId: currentUser.id,
      date: quick.date || todayStr(),
      note: quick.note.trim(),
    });
    setQuick({
      name: '',
      phone: '',
      service: '',
      note: '',
      budget: '',
      priority: 'Set',
      date: todayStr(),
    });
  };

  const handleExportCsv = () => {
    const header = ['Date', 'Client Name', 'Number', 'Project/Service', 'Remarks', 'Budget', 'Priority', 'Salesman', 'Status'];
    const rows = sorted.map((l) => [
      l.date || '',
      `"${(l.name || '').replace(/"/g, '""')}"`,
      l.phone || '',
      `"${(l.service || '').replace(/"/g, '""')}"`,
      `"${(l.note || '').replace(/"/g, '""')}"`,
      l.budget || '',
      l.priority || 'Set',
      users.find((u) => u.id === l.ownerId)?.name || '',
      l.stage || 'New',
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `soilmark-leads-${todayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
      {/* Dark Navy Top Bar (Img-3 style) */}
      <div
        style={{
          background: '#0f172a',
          color: '#ffffff',
          padding: '10px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 15 }}>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 5,
                background: '#2563eb',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 13,
              }}
            >
              L
            </span>
            Lead Manager
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              onClick={() => setSubNav('leads')}
              style={{
                background: subNav === 'leads' ? '#1e293b' : 'transparent',
                color: subNav === 'leads' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Leads
            </button>
            <button
              type="button"
              onClick={() => setSubNav('clients')}
              style={{
                background: subNav === 'clients' ? '#1e293b' : 'transparent',
                color: subNav === 'clients' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Clients
            </button>
            <button
              type="button"
              onClick={() => setSubNav('followups')}
              style={{
                background: subNav === 'followups' ? '#1e293b' : 'transparent',
                color: subNav === 'followups' ? '#fff' : '#94a3b8',
                border: 'none',
                padding: '6px 12px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              Follow-ups
              <span
                style={{
                  background: '#ef4444',
                  color: '#fff',
                  borderRadius: 999,
                  padding: '1px 6px',
                  fontSize: 11,
                }}
              >
                {followUpCount}
              </span>
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              background: '#2563eb',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
            }}
          >
            {currentUser.name.charAt(0)}
          </span>
          <div>
            <div style={{ fontWeight: 600 }}>{currentUser.name}</div>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>
              {isAdmin ? 'All Leads' : 'My Leads Only'}
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
          background: '#ffffff',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-field">
            <label className="form-label">Date</label>
            <select
              className="select"
              value={datePreset}
              onChange={(e) => setDatePreset(e.target.value)}
            >
              <option value="month">This month</option>
              <option value="today">Today</option>
              <option value="range">Custom range</option>
              <option value="all">All dates</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">From</label>
            <input
              type="date"
              className="input"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setDatePreset('range');
              }}
            />
          </div>
          <div className="form-field">
            <label className="form-label">To</label>
            <input
              type="date"
              className="input"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setDatePreset('range');
              }}
            />
          </div>
          <div className="form-field">
            <label className="form-label">Salesman</label>
            {isAdmin ? (
              <select
                className="select"
                value={salesmanFilter}
                onChange={(e) => setSalesmanFilter(e.target.value)}
              >
                <option value="all">All salespeople</option>
                {salesmen.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            ) : (
              <input className="input" disabled value={currentUser.name} style={{ width: 130 }} />
            )}
          </div>
          <div className="form-field">
            <label className="form-label">Status</label>
            <select
              className="select"
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
            >
              <option value="all">All statuses</option>
              {STAGES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Priority</label>
            <select
              className="select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label className="form-label">Search</label>
            <input
              className="input"
              placeholder="Name, number, project..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 170 }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
          <span className="text-muted" style={{ fontSize: 12 }}>{filteredLeads.length} leads</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="btn btn-sm btn-primary">
              <Upload size={12} /> Import
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#16a34a', borderColor: '#16a34a', color: '#fff' }}
              onClick={handleExportCsv}
            >
              <FileSpreadsheet size={12} /> Excel
            </button>
            <button
              type="button"
              className="btn btn-sm"
              style={{ background: '#dc2626', borderColor: '#dc2626', color: '#fff' }}
              onClick={() => window.print()}
            >
              <FileText size={12} /> PDF
            </button>
          </div>
        </div>
      </div>

      {/* Table with Light Green Header + Inline Quick-Add Row */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ background: '#dcfce7', color: '#14532d', width: 38 }}>#</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Client Name</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Number</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Project / Service</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Remarks</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Budget</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Priority</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>By</th>
              <th style={{ background: '#dcfce7', color: '#14532d' }}>Status</th>
              <th style={{ background: '#dcfce7', color: '#14532d', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {/* Inline Quick Add Row */}
            <tr style={{ background: '#fafcfe' }}>
              <td style={{ textAlign: 'center', color: '#16a34a', fontWeight: 700 }}>
                <Plus size={15} />
              </td>
              <td>
                <input
                  className="input"
                  placeholder="Name *"
                  value={quick.name}
                  onChange={(e) => setQuick({ ...quick, name: e.target.value })}
                  style={{ width: '100%', minWidth: 110 }}
                />
              </td>
              <td>
                <input
                  className="input"
                  placeholder="Number *"
                  value={quick.phone}
                  onChange={(e) => setQuick({ ...quick, phone: e.target.value })}
                  style={{ width: '100%', minWidth: 110 }}
                />
              </td>
              <td>
                <input
                  className="input"
                  placeholder="Project / Flat..."
                  value={quick.service}
                  onChange={(e) => setQuick({ ...quick, service: e.target.value })}
                  style={{ width: '100%', minWidth: 120 }}
                />
              </td>
              <td>
                <input
                  className="input"
                  placeholder="Need follow-up..."
                  value={quick.note}
                  onChange={(e) => setQuick({ ...quick, note: e.target.value })}
                  style={{ width: '100%', minWidth: 130 }}
                />
              </td>
              <td>
                <input
                  className="input"
                  placeholder="10L"
                  value={quick.budget}
                  onChange={(e) => setQuick({ ...quick, budget: e.target.value })}
                  style={{ width: 68 }}
                />
              </td>
              <td>
                <select
                  className="select"
                  value={quick.priority}
                  onChange={(e) => setQuick({ ...quick, priority: e.target.value })}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </td>
              <td className="text-muted" style={{ fontSize: 12 }}>{currentUser.name.split(' ')[0]}</td>
              <td>
                <input
                  type="date"
                  className="input"
                  value={quick.date}
                  onChange={(e) => setQuick({ ...quick, date: e.target.value })}
                  style={{ width: 125 }}
                />
              </td>
              <td style={{ textAlign: 'right' }}>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className="btn btn-sm"
                  style={{ background: '#16a34a', borderColor: '#16a34a', color: '#fff' }}
                >
                  Add
                </button>
              </td>
            </tr>

            {grouped.length === 0 ? (
              <tr>
                <td colSpan={10} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>
                  No leads found.
                </td>
              </tr>
            ) : (
              grouped.map((grp) => (
                <React.Fragment key={grp.date}>
                  <tr style={{ background: '#f8fafc' }}>
                    <td colSpan={10} style={{ padding: '7px 14px', fontSize: 12 }}>
                      <strong>{formatDateHeading(grp.date)}</strong>
                      {grp.date === todayStr() && (
                        <span className="badge badge-green" style={{ marginLeft: 8 }}>Today</span>
                      )}
                      <span className="text-muted" style={{ marginLeft: 8 }}>
                        {grp.items.length} lead{grp.items.length > 1 ? 's' : ''}
                      </span>
                    </td>
                  </tr>
                  {grp.items.map((ld, i) => {
                    const ownerName = users.find((u) => u.id === ld.ownerId)?.name?.split(' ')[0] || '-';
                    const pStyle = priorityStyle(ld.priority || 'Set');
                    return (
                      <tr
                        key={ld.id}
                        style={{
                          background: ld.priority === 'High' ? '#fefce8' : undefined,
                        }}
                      >
                        <td className="text-muted">{i + 1}</td>
                        <td>
                          <strong style={{ color: '#1d4ed8', cursor: 'pointer' }} onClick={() => setViewLead(ld)}>
                            {ld.name}
                          </strong>
                        </td>
                        <td>{ld.phone}</td>
                        <td className="text-muted">{ld.service || lands.find((l) => l.id === ld.landId)?.name || '-'}</td>
                        <td className="text-muted">{ld.note || '-'}</td>
                        <td>{ld.budget || '-'}</td>
                        <td>
                          <select
                            className="select"
                            value={ld.priority || 'Set'}
                            onChange={(e) => onUpdatePriority(ld.id, e.target.value)}
                            style={{
                              padding: '3px 7px',
                              fontSize: 11,
                              fontWeight: 600,
                              ...pStyle,
                            }}
                          >
                            {PRIORITIES.map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))}
                          </select>
                        </td>
                        <td className="text-muted">{ownerName}</td>
                        <td>
                          <select
                            className="select"
                            value={ld.stage}
                            onChange={(e) => onUpdateStage(ld.id, e.target.value)}
                            style={{
                              padding: '3px 8px',
                              fontSize: 11,
                              fontWeight: 600,
                              color: statusDotColor(ld.stage),
                            }}
                          >
                            {STAGES.map((s) => (
                              <option key={s} value={s}>● {s}</option>
                            ))}
                          </select>
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          <div style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
                            <a href={`tel:${ld.phone}`} title="Call" style={{ color: '#2563eb' }}>
                              <Phone size={14} />
                            </a>
                            <a
                              href={`https://wa.me/${(ld.phone || '').replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              title="WhatsApp"
                              style={{ color: '#16a34a' }}
                            >
                              <MessageCircle size={14} />
                            </a>
                            <button
                              type="button"
                              onClick={() => setViewLead(ld)}
                              title="View Lead"
                              style={{ background: 'none', border: 'none', color: '#334155', padding: 0 }}
                            >
                              <Eye size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {viewLead && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Lead Details — {viewLead.name}</div>
              <button className="btn btn-sm" onClick={() => setViewLead(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div><strong>Phone:</strong> {viewLead.phone}</div>
              <div><strong>Project / Service:</strong> {viewLead.service || '-'}</div>
              <div><strong>Budget:</strong> {viewLead.budget || '-'}</div>
              <div><strong>Priority:</strong> {viewLead.priority || 'Set'}</div>
              <div><strong>Stage:</strong> {viewLead.stage}</div>
              <div><strong>Date:</strong> {viewLead.date}</div>
              <div><strong>Remarks:</strong> {viewLead.note || '-'}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
