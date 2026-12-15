import React from 'react';
import {
  fmt,
  getPhaseFinancials,
  getProjectUnitBreakdown,
  getShareholderSummary,
} from '../utils/calculations';

export default function DashboardView({
  lands,
  shareholders,
  companyFlatSales,
  phases,
  phasePayments,
  materials,
  leads,
  logs,
  onNavigate,
}) {
  const runningCount = lands.filter((l) => l.status === 'Running').length;
  const completedCount = lands.filter((l) => l.status === 'Completed').length;

  let totalUnits = 0;
  let totalShareholderBooked = 0;
  let totalCompanySold = 0;
  let totalCompanyRemaining = 0;

  for (const l of lands) {
    const u = getProjectUnitBreakdown(l, shareholders, companyFlatSales);
    totalUnits += u.totalUnits;
    totalShareholderBooked += u.shareholderBooked;
    totalCompanySold += u.companySold;
    totalCompanyRemaining += u.companyRemaining;
  }

  const shareholderSummaries = shareholders.map((sh) => ({
    ...sh,
    ...getShareholderSummary(sh, phases, phasePayments),
  }));

  const totalShareCollected = shareholderSummaries.reduce((s, x) => s + x.landPaid + x.phasePaid, 0);
  const totalFlatCollected = companyFlatSales.reduce((s, c) => s + Number(c.paid), 0);
  const totalCollected = totalShareCollected + totalFlatCollected;

  const totalDue = shareholderSummaries.reduce((s, x) => s + x.totalDue, 0);
  const totalCompanyLoss = phases.reduce(
    (s, ph) => s + getPhaseFinancials(ph, shareholders, phasePayments, materials).companyLoss,
    0
  );

  const unitBars = [
    { label: 'Shareholder Booked', count: totalShareholderBooked, max: totalUnits || 1 },
    { label: 'Company Sold', count: totalCompanySold, max: totalUnits || 1, green: true },
    { label: 'Company Remaining', count: totalCompanyRemaining, max: totalUnits || 1 },
    { label: 'Running Projects', count: runningCount, max: lands.length || 1 },
    { label: 'Completed Projects', count: completedCount, max: lands.length || 1, green: true },
  ];

  const leadStages = ['Won', 'Negotiating', 'Site Visit', 'Contacted', 'New'];
  const leadCounts = leadStages.map((st) => ({
    label: st,
    count: leads.filter((l) => l.stage === st).length,
    max: Math.max(1, leads.length),
    green: st === 'Won',
  }));

  const pendingDues = shareholderSummaries
    .filter((s) => s.totalDue > 0)
    .sort((a, b) => b.totalDue - a.totalDue)
    .slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div className="page-title">Dashboard</div>
        <div className="page-subtitle">
          Live overview of SOILMARK Real Estate. Every figure updates as records change.
        </div>
      </div>

      {/* 3x2 KPI Grid (Img-1 Style) */}
      <div className="kpi-grid-3">
        <div className="kpi-card">
          <div className="kpi-value">{lands.length}</div>
          <div className="kpi-label">Total Land Projects ({runningCount} Running · {completedCount} Completed)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{fmt(totalCollected)}</div>
          <div className="kpi-label">Total Collected (Shares, Phases & Flats)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{totalCompanyRemaining}</div>
          <div className="kpi-label">Company Flats / Shares Remaining</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value">{shareholders.length}</div>
          <div className="kpi-label">Total Shareholders ({totalShareholderBooked} Shares Booked)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: totalDue > 0 ? 'var(--red)' : 'var(--green)' }}>
            {fmt(totalDue)}
          </div>
          <div className="kpi-label">Total Receivable Dues (Carry-Forward)</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-value" style={{ color: totalCompanyLoss > 0 ? 'var(--red)' : 'var(--green)' }}>
            {fmt(totalCompanyLoss)}
          </div>
          <div className="kpi-label">Company Extra Cost / Phase Loss</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <button className="action-pill" onClick={() => onNavigate('lands')}>
          Land Projects & Floor Grid
        </button>
        <button className="action-pill" onClick={() => onNavigate('sales')}>
          Sales Targets & Incentives
        </button>
        <button className="action-pill" onClick={() => onNavigate('shareholders')}>
          Collect Shareholder Due
        </button>
        <button className="action-pill" onClick={() => onNavigate('phases')}>
          Construction Phases
        </button>
        <button className="action-pill" onClick={() => onNavigate('crm')}>
          CRM Leads ({leads.length})
        </button>
      </div>

      {/* Progress Bar Panels */}
      <div className="split-grid">
        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <div className="panel-title">Projects & Flats by Status</div>
          </div>
          <div className="panel-body">
            {unitBars.map((b) => (
              <div key={b.label} className="bar-row">
                <div className="bar-label">{b.label}</div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${b.green ? 'green' : ''}`}
                    style={{ width: `${Math.min(100, Math.round((b.count / b.max) * 100))}%` }}
                  />
                </div>
                <div className="bar-count">{b.count}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <div className="panel-title">Leads Pipeline by Stage</div>
          </div>
          <div className="panel-body">
            {leadCounts.map((b) => (
              <div key={b.label} className="bar-row">
                <div className="bar-label">{b.label}</div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${b.green ? 'green' : ''}`}
                    style={{ width: `${Math.min(100, Math.round((b.count / b.max) * 100))}%` }}
                  />
                </div>
                <div className="bar-count">{b.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom List Panels */}
      <div className="split-grid">
        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <div className="panel-title">Shareholder Dues to Collect</div>
            <button className="btn btn-sm" onClick={() => onNavigate('shareholders')}>View All</button>
          </div>
          <div className="panel-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
            {pendingDues.length === 0 ? (
              <div className="text-muted" style={{ padding: '12px 0' }}>All shareholder dues are clear.</div>
            ) : (
              pendingDues.map((sh) => (
                <div key={sh.id} className="list-row">
                  <div>
                    <strong>{sh.name}</strong>
                    <div className="text-muted" style={{ fontSize: 12 }}>{sh.phone} · {sh.totalShares} shares</div>
                  </div>
                  <span className="badge badge-red">{fmt(sh.totalDue)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="panel" style={{ marginBottom: 0 }}>
          <div className="panel-header">
            <div className="panel-title">Recent Activity</div>
            <button className="btn btn-sm" onClick={() => onNavigate('activity')}>View Log</button>
          </div>
          <div className="panel-body" style={{ paddingTop: 6, paddingBottom: 6 }}>
            {logs.slice(0, 5).map((log) => (
              <div key={log.id} className="list-row">
                <div>
                  <div style={{ fontSize: 13 }}>{log.details}</div>
                  <div className="text-muted" style={{ fontSize: 11 }}>{log.user} · {log.action}</div>
                </div>
                <span className="text-muted" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>{log.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
