import React from 'react';
import {
  fmt,
  getLandSoldShares,
  getPhaseFinancials,
  getShareholderSummary,
} from '../utils/calculations';

const STAGE_NAMES = {
  1: 'Land Sale to Shareholders',
  2: 'Construction',
  3: 'Flat Handover',
};

export default function DashboardView({
  lands,
  shareholders,
  phases,
  phasePayments,
  materials,
  bankAccounts,
  onNavigate,
}) {
  const runningProjects = lands.filter((l) => l.status === 'Running').length;
  const completedProjects = lands.filter((l) => l.status === 'Completed').length;
  const totalSharesSold = lands.reduce((s, l) => s + getLandSoldShares(l.id, shareholders), 0);

  const shareholderSummaries = shareholders.map((sh) => ({
    ...sh,
    ...getShareholderSummary(sh, phases, phasePayments),
  }));

  const totalLandCollected = shareholderSummaries.reduce((s, x) => s + x.landPaid, 0);
  const totalPhaseCollected = shareholderSummaries.reduce((s, x) => s + x.phasePaid, 0);
  const totalCollected = totalLandCollected + totalPhaseCollected;

  const totalLandDue = shareholderSummaries.reduce((s, x) => s + x.landDue, 0);
  const totalPhaseDue = shareholderSummaries.reduce((s, x) => s + x.phaseDue, 0);
  const totalDue = totalLandDue + totalPhaseDue;

  const phaseFinancials = phases.map((ph) => ({
    ...ph,
    landName: lands.find((l) => l.id === ph.landId)?.name || '-',
    ...getPhaseFinancials(ph, shareholders, phasePayments, materials),
  }));

  const totalExpense = phaseFinancials.reduce((s, p) => s + p.actualCost, 0);
  const totalCompanyLoss = phaseFinancials.reduce((s, p) => s + p.companyLoss, 0);
  const totalBankBalance = bankAccounts.reduce((s, b) => s + Number(b.balance), 0);

  return (
    <div>
      {/* Business Counts */}
      <div className="stats-grid" style={{ marginBottom: 14 }}>
        <div className="stat-card sky">
          <div className="stat-label">Total Lands / Projects</div>
          <div className="stat-value">{lands.length}</div>
          <div className="stat-sub">Total shares sold: {totalSharesSold}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Running Projects</div>
          <div className="stat-value text-sky">{runningProjects}</div>
          <div className="stat-sub">Active land & construction</div>
        </div>

        <div className="stat-card green">
          <div className="stat-label">Completed Projects</div>
          <div className="stat-value">{completedProjects}</div>
          <div className="stat-sub">Handed over</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Shareholders</div>
          <div className="stat-value">{shareholders.length}</div>
          <div className="stat-sub">Bank Balance: {fmt(totalBankBalance)}</div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="stats-grid">
        <div className="stat-card green">
          <div className="stat-label">Total Collected</div>
          <div className="stat-value">{fmt(totalCollected)}</div>
          <div className="stat-sub">
            Land: {fmt(totalLandCollected)} · Phases: {fmt(totalPhaseCollected)}
          </div>
        </div>

        <div className="stat-card sky">
          <div className="stat-label">Total Dues (Carry-Forward)</div>
          <div className="stat-value">{fmt(totalDue)}</div>
          <div className="stat-sub">
            Land: {fmt(totalLandDue)} · Phases: {fmt(totalPhaseDue)}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Phase Expenses</div>
          <div className="stat-value">{fmt(totalExpense)}</div>
          <div className="stat-sub">Materials & labor</div>
        </div>

        <div className={`stat-card ${totalCompanyLoss > 0 ? 'red' : 'green'}`}>
          <div className="stat-label">Company Extra Cost / Loss</div>
          <div className="stat-value">{fmt(totalCompanyLoss)}</div>
          <div className="stat-sub">
            {totalCompanyLoss > 0 ? 'Exceeds phase collections' : 'Within collected budget'}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Land Projects Overview</div>
          <button className="btn btn-sm" onClick={() => onNavigate('lands')}>
            View Land Projects
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Location</th>
                <th>Status</th>
                <th>Current Stage</th>
                <th className="num">Sold / Total</th>
                <th className="num">Share Price</th>
              </tr>
            </thead>
            <tbody>
              {lands.map((l) => {
                const sold = getLandSoldShares(l.id, shareholders);
                return (
                  <tr key={l.id}>
                    <td><strong>{l.name}</strong></td>
                    <td className="text-muted">{l.location}</td>
                    <td>
                      <span className={`badge ${l.status === 'Completed' ? 'badge-green' : 'badge-sky'}`}>
                        {l.status}
                      </span>
                    </td>
                    <td>{STAGE_NAMES[l.stage || 1]}</td>
                    <td className="num">{sold} / {l.totalShares}</td>
                    <td className="num">{fmt(l.sharePrice)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <div className="panel-title">Phase Collections vs Cost</div>
          <button className="btn btn-sm" onClick={() => onNavigate('phases')}>
            Manage Phases
          </button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Phase</th>
                <th>Project</th>
                <th className="num">Billed</th>
                <th className="num">Collected</th>
                <th className="num">Actual Cost</th>
                <th className="num">Company Loss</th>
              </tr>
            </thead>
            <tbody>
              {phaseFinancials.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.name}</strong></td>
                  <td className="text-muted">{p.landName}</td>
                  <td className="num">{fmt(p.totalBilled)}</td>
                  <td className="num text-green">{fmt(p.totalCollected)}</td>
                  <td className="num">{fmt(p.actualCost)}</td>
                  <td className="num">
                    {p.companyLoss > 0 ? (
                      <span className="badge badge-red">{fmt(p.companyLoss)}</span>
                    ) : (
                      <span className="badge badge-green">৳ 0</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
