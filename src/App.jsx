import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  MapPin,
  Users,
  HardHat,
  Package,
  Landmark,
  Award,
  Target,
  ShieldCheck,
  History,
  RotateCcw,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import {
  MODULES,
  INITIAL_ROLES,
  INITIAL_USERS,
  INITIAL_LANDS,
  INITIAL_SHAREHOLDERS,
  INITIAL_COMPANY_FLAT_SALES,
  INITIAL_SALES_TARGETS,
  INITIAL_PHASES,
  INITIAL_PHASE_PAYMENTS,
  INITIAL_LAND_PAYMENTS,
  INITIAL_SUPPLIERS,
  INITIAL_MATERIALS,
  INITIAL_SUPPLIER_PAYMENTS,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_TRANSACTIONS,
  INITIAL_LEADS,
  INITIAL_READY_FLATS,
  INITIAL_ACTIVITY_LOG,
} from './data/demoData';
import { fmt, todayStr, nowTimeStr } from './utils/calculations';

import DashboardView from './components/DashboardView';
import LandsView from './components/LandsView';
import ShareholdersView from './components/ShareholdersView';
import PhasesView from './components/PhasesView';
import MaterialsView from './components/MaterialsView';
import AccountsView from './components/AccountsView';
import SalesView from './components/SalesView';
import CrmView from './components/CrmView';
import RolesView from './components/RolesView';
import ActivityView from './components/ActivityView';

const STORAGE_KEY = 'soilmark_data_v5';

const ICONS = {
  dashboard: LayoutDashboard,
  lands: MapPin,
  shareholders: Users,
  phases: HardHat,
  materials: Package,
  accounts: Landmark,
  sales: Award,
  crm: Target,
  roles: ShieldCheck,
  activity: History,
};

function getInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore
  }
  return {
    roles: INITIAL_ROLES,
    users: INITIAL_USERS,
    lands: INITIAL_LANDS,
    shareholders: INITIAL_SHAREHOLDERS,
    companyFlatSales: INITIAL_COMPANY_FLAT_SALES,
    salesTargets: INITIAL_SALES_TARGETS,
    phases: INITIAL_PHASES,
    phasePayments: INITIAL_PHASE_PAYMENTS,
    landPayments: INITIAL_LAND_PAYMENTS,
    suppliers: INITIAL_SUPPLIERS,
    materials: INITIAL_MATERIALS,
    supplierPayments: INITIAL_SUPPLIER_PAYMENTS,
    bankAccounts: INITIAL_BANK_ACCOUNTS,
    transactions: INITIAL_TRANSACTIONS,
    leads: INITIAL_LEADS,
    readyFlats: INITIAL_READY_FLATS,
    logs: INITIAL_ACTIVITY_LOG,
  };
}

export default function App() {
  const [state, setState] = useState(getInitialState);
  const [currentUserId, setCurrentUserId] = useState('u1');
  const [loggedIn, setLoggedIn] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const currentUser = state.users.find((u) => u.id === currentUserId) || state.users[0];
  const currentRole = state.roles.find((r) => r.id === currentUser.roleId) || state.roles[0];
  const allowedModules = MODULES.filter((m) => currentRole.permissions.includes(m.id));

  useEffect(() => {
    if (!currentRole.permissions.includes(activeTab)) {
      setActiveTab(allowedModules[0]?.id || 'dashboard');
    }
  }, [currentUserId, currentRole, activeTab, allowedModules]);

  const makeLog = (action, details, user = currentUser, role = currentRole) => ({
    id: 'a' + Date.now() + Math.random().toString(36).slice(2, 5),
    time: nowTimeStr(),
    user: user.name,
    role: role.name,
    action,
    details,
  });

  const handleSwitchUser = (userId) => {
    const u = state.users.find((x) => x.id === userId);
    const r = state.roles.find((x) => x.id === u?.roleId);
    setCurrentUserId(userId);
    setLoggedIn(true);
    if (u && r) {
      setState((prev) => ({
        ...prev,
        logs: [makeLog('User Login', `Signed in as ${u.name} (${r.name})`, u, r), ...prev.logs],
      }));
    }
  };

  const handleResetData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      roles: INITIAL_ROLES,
      users: INITIAL_USERS,
      lands: INITIAL_LANDS,
      shareholders: INITIAL_SHAREHOLDERS,
      companyFlatSales: INITIAL_COMPANY_FLAT_SALES,
      salesTargets: INITIAL_SALES_TARGETS,
      phases: INITIAL_PHASES,
      phasePayments: INITIAL_PHASE_PAYMENTS,
      landPayments: INITIAL_LAND_PAYMENTS,
      suppliers: INITIAL_SUPPLIERS,
      materials: INITIAL_MATERIALS,
      supplierPayments: INITIAL_SUPPLIER_PAYMENTS,
      bankAccounts: INITIAL_BANK_ACCOUNTS,
      transactions: INITIAL_TRANSACTIONS,
      leads: INITIAL_LEADS,
      readyFlats: INITIAL_READY_FLATS,
      logs: INITIAL_ACTIVITY_LOG,
    });
    setCurrentUserId('u1');
    setActiveTab('dashboard');
  };

  const handleAddLand = ({
    name,
    location,
    landArea,
    buildingPlan,
    floors,
    unitsPerFloor,
    totalShares,
    sharePrice,
    flatSellPrice,
    status,
    stage,
  }) => {
    const newLand = {
      id: 'l' + Date.now(),
      name,
      location,
      landArea,
      buildingPlan,
      floors,
      unitsPerFloor,
      totalShares,
      sharePrice,
      flatSellPrice,
      status: status || 'Running',
      stage: stage || 1,
      startDate: todayStr(),
      handoverDate: '-',
    };
    setState((prev) => ({
      ...prev,
      lands: [...prev.lands, newLand],
      logs: [makeLog('Land Added', `${name} (${totalShares} flats @ ${fmt(sharePrice)}/share)`), ...prev.logs],
    }));
  };

  const handleUpdateProjectStage = (landId, stage, status) => {
    setState((prev) => {
      const land = prev.lands.find((l) => l.id === landId);
      return {
        ...prev,
        lands: prev.lands.map((l) => (l.id === landId ? { ...l, stage, status } : l)),
        logs: [
          makeLog('Project Updated', `${land?.name || 'Project'} → Stage ${stage} (${status})`),
          ...prev.logs,
        ],
      };
    });
  };

  const handleSellShare = ({ land, mode, shareholderId, newName, newPhone, shares, paid, schedule, accountId }) => {
    const totalPrice = shares * land.sharePrice;
    const holding = {
      id: 'h' + Date.now(),
      landId: land.id,
      shares,
      totalPrice,
      paid,
      schedule,
    };

    setState((prev) => {
      let nextShareholders = [...prev.shareholders];
      let buyerName = '';

      if (mode === 'new') {
        const newSh = {
          id: 's' + Date.now(),
          name: newName,
          phone: newPhone,
          holdings: [holding],
        };
        nextShareholders.push(newSh);
        buyerName = newName;
      } else {
        nextShareholders = nextShareholders.map((sh) => {
          if (sh.id !== shareholderId) return sh;
          buyerName = sh.name;
          return { ...sh, holdings: [...sh.holdings, holding] };
        });
      }

      const nextBanks = prev.bankAccounts.map((b) =>
        b.id === accountId ? { ...b, balance: b.balance + paid } : b
      );

      const nextTx = paid > 0
        ? [
            {
              id: 't' + Date.now(),
              accountId,
              type: 'Credit',
              category: 'Share Sale',
              description: `${buyerName} — ${shares} share(s) in ${land.name}`,
              amount: paid,
              date: todayStr(),
            },
            ...prev.transactions,
          ]
        : prev.transactions;

      const nextLandPayments = paid > 0
        ? [
            {
              id: 'lp' + Date.now(),
              shareholderId: mode === 'new' ? nextShareholders[nextShareholders.length - 1].id : shareholderId,
              landId: land.id,
              amount: paid,
              date: todayStr(),
              note: `Initial payment (${shares} share${shares > 1 ? 's' : ''})`,
            },
            ...(prev.landPayments || []),
          ]
        : (prev.landPayments || []);

      return {
        ...prev,
        shareholders: nextShareholders,
        landPayments: nextLandPayments,
        bankAccounts: nextBanks,
        transactions: nextTx,
        logs: [
          makeLog('Share Sold', `Sold ${shares} share(s) in ${land.name} to ${buyerName} (Paid: ${fmt(paid)})`),
          ...prev.logs,
        ],
      };
    });
  };

  const handleSellCompanyFlat = ({ land, unitCode, buyerName, buyerPhone, price, paid, salesmanId, accountId }) => {
    const sale = {
      id: 'cf' + Date.now(),
      landId: land.id,
      unitCode: unitCode || 'Unit',
      buyerName,
      buyerPhone,
      price,
      paid,
      salesmanId,
      date: todayStr(),
    };
    setState((prev) => ({
      ...prev,
      companyFlatSales: [...prev.companyFlatSales, sale],
      bankAccounts: prev.bankAccounts.map((b) =>
        b.id === accountId ? { ...b, balance: b.balance + paid } : b
      ),
      transactions: paid > 0
        ? [
            {
              id: 't' + Date.now(),
              accountId,
              type: 'Credit',
              category: 'Company Flat Sale',
              description: `${buyerName} — ${land.name} ${unitCode ? `Flat ${unitCode}` : ''}`,
              amount: paid,
              date: todayStr(),
            },
            ...prev.transactions,
          ]
        : prev.transactions,
      logs: [
        makeLog('Company Flat Sold', `Sold ${land.name} ${unitCode ? `Flat ${unitCode}` : ''} to ${buyerName} (${fmt(price)})`),
        ...prev.logs,
      ],
    }));
  };

  const handleUpdateTarget = (targetId, updates) => {
    setState((prev) => ({
      ...prev,
      salesTargets: prev.salesTargets.map((t) => (t.id === targetId ? { ...t, ...updates } : t)),
      logs: [makeLog('Sales Target Updated', `Updated target units to ${updates.targetUnits}`), ...prev.logs],
    }));
  };

  const handlePayIncentive = (targetId, amount, accountId, empName) => {
    setState((prev) => ({
      ...prev,
      salesTargets: prev.salesTargets.map((t) =>
        t.id === targetId ? { ...t, paidIncentive: Number(t.paidIncentive) + amount } : t
      ),
      bankAccounts: prev.bankAccounts.map((b) =>
        b.id === accountId ? { ...b, balance: b.balance - amount } : b
      ),
      transactions: [
        {
          id: 't' + Date.now(),
          accountId,
          type: 'Debit',
          category: 'Incentive Payout',
          description: `${empName} — Sales Incentive`,
          amount,
          date: todayStr(),
        },
        ...prev.transactions,
      ],
      logs: [makeLog('Incentive Paid', `Paid ${fmt(amount)} incentive to ${empName}`), ...prev.logs],
    }));
  };

  const handleRecordPayment = ({ shareholder, targetType, holdingId, phaseId, amount, accountId }) => {
    setState((prev) => {
      let nextShareholders = prev.shareholders;
      let nextPhasePayments = prev.phasePayments;
      let nextLandPayments = prev.landPayments || [];
      let desc = '';

      if (targetType === 'land') {
        const targetHolding = shareholder.holdings.find((h) => h.id === holdingId);
        nextShareholders = prev.shareholders.map((sh) => {
          if (sh.id !== shareholder.id) return sh;
          return {
            ...sh,
            holdings: sh.holdings.map((h) =>
              h.id === holdingId ? { ...h, paid: h.paid + amount } : h
            ),
          };
        });
        if (targetHolding) {
          nextLandPayments = [
            {
              id: 'lp' + Date.now(),
              shareholderId: shareholder.id,
              landId: targetHolding.landId,
              amount,
              date: todayStr(),
              note: 'Installment payment',
            },
            ...nextLandPayments,
          ];
        }
        desc = `${shareholder.name} — Land Share Payment`;
      } else {
        const ph = prev.phases.find((p) => p.id === phaseId);
        nextPhasePayments = [
          ...prev.phasePayments,
          {
            id: 'pp' + Date.now(),
            phaseId,
            shareholderId: shareholder.id,
            amount,
            date: todayStr(),
          },
        ];
        desc = `${shareholder.name} — ${ph?.name || 'Phase'}`;
      }

      const nextBanks = prev.bankAccounts.map((b) =>
        b.id === accountId ? { ...b, balance: b.balance + amount } : b
      );

      const nextTx = [
        {
          id: 't' + Date.now(),
          accountId,
          type: 'Credit',
          category: targetType === 'land' ? 'Share Payment' : 'Phase Payment',
          description: desc,
          amount,
          date: todayStr(),
        },
        ...prev.transactions,
      ];

      return {
        ...prev,
        shareholders: nextShareholders,
        phasePayments: nextPhasePayments,
        landPayments: nextLandPayments,
        bankAccounts: nextBanks,
        transactions: nextTx,
        logs: [makeLog('Payment Collected', `Collected ${fmt(amount)} from ${desc}`), ...prev.logs],
      };
    });
  };

  const handleAddPhase = ({ landId, name, estimatedCost, perShareBill, otherExpense, status, details }) => {
    const id = 'p' + Date.now();
    const newPhase = {
      id,
      landId,
      name,
      estimatedCost: estimatedCost || 0,
      perShareBill: perShareBill || 0,
      otherExpense: otherExpense || 0,
      status: status || 'Billed',
      details: details || '',
      date: todayStr(),
    };
    setState((prev) => ({
      ...prev,
      phases: [...prev.phases, newPhase],
      logs: [makeLog('Phase Added', `${name} (Est: ${fmt(estimatedCost || 0)})`), ...prev.logs],
    }));
    return id;
  };

  const handleAddReadyFlat = (flatData) => {
    const newFlat = {
      id: 'rf' + Date.now(),
      ...flatData,
      buyerName: flatData.buyerName || '',
      buyerPhone: flatData.buyerPhone || '',
    };
    setState((prev) => ({
      ...prev,
      readyFlats: [newFlat, ...(prev.readyFlats || INITIAL_READY_FLATS)],
      logs: [
        makeLog('Ready Flat Added', `${flatData.buildingName} — Flat ${flatData.unitCode} (${flatData.location})`),
        ...prev.logs,
      ],
    }));
  };

  const handleSellReadyFlat = ({ flat, buyerName, buyerPhone, paid, accountId }) => {
    setState((prev) => ({
      ...prev,
      readyFlats: (prev.readyFlats || INITIAL_READY_FLATS).map((rf) =>
        rf.id === flat.id ? { ...rf, status: 'Sold', buyerName, buyerPhone } : rf
      ),
      bankAccounts: prev.bankAccounts.map((b) =>
        b.id === accountId ? { ...b, balance: b.balance + paid } : b
      ),
      transactions: paid > 0
        ? [
            {
              id: 't' + Date.now(),
              accountId,
              type: 'Credit',
              category: 'Ready Flat Sale',
              description: `${buyerName} — ${flat.buildingName} Flat ${flat.unitCode}`,
              amount: paid,
              date: todayStr(),
            },
            ...prev.transactions,
          ]
        : prev.transactions,
      logs: [
        makeLog('Ready Flat Sold', `Sold ${flat.buildingName} Flat ${flat.unitCode} to ${buyerName}`),
        ...prev.logs,
      ],
    }));
  };

  const handleAddMaterial = ({ phaseId, supplierId, item, qty, unit, unitCost }) => {
    const totalCost = qty * unitCost;
    const newMat = {
      id: 'm' + Date.now(),
      phaseId,
      supplierId,
      item,
      qty,
      unit,
      unitCost,
      totalCost,
      date: todayStr(),
    };
    setState((prev) => ({
      ...prev,
      materials: [newMat, ...prev.materials],
      logs: [makeLog('Material Added', `${item} (${qty} ${unit}) — ${fmt(totalCost)}`), ...prev.logs],
    }));
  };

  const handlePaySupplier = ({ supplier, amount, accountId, note }) => {
    setState((prev) => ({
      ...prev,
      supplierPayments: [
        ...prev.supplierPayments,
        { id: 'sp' + Date.now(), supplierId: supplier.id, amount, date: todayStr(), note },
      ],
      bankAccounts: prev.bankAccounts.map((b) =>
        b.id === accountId ? { ...b, balance: b.balance - amount } : b
      ),
      transactions: [
        {
          id: 't' + Date.now(),
          accountId,
          type: 'Debit',
          category: 'Supplier Payment',
          description: `${supplier.name} (${note})`,
          amount,
          date: todayStr(),
        },
        ...prev.transactions,
      ],
      logs: [makeLog('Supplier Payment', `Paid ${fmt(amount)} to ${supplier.name}`), ...prev.logs],
    }));
  };

  const handleAddTransaction = ({ accountId, type, category, description, amount }) => {
    setState((prev) => ({
      ...prev,
      bankAccounts: prev.bankAccounts.map((b) =>
        b.id === accountId
          ? { ...b, balance: type === 'Credit' ? b.balance + amount : b.balance - amount }
          : b
      ),
      transactions: [
        {
          id: 't' + Date.now(),
          accountId,
          type,
          category,
          description,
          amount,
          date: todayStr(),
        },
        ...prev.transactions,
      ],
      logs: [makeLog('Bank Entry', `${type} ${fmt(amount)} — ${description}`), ...prev.logs],
    }));
  };

  const handleAddLead = (leadData) => {
    const newLead = { id: 'ld' + Date.now(), ...leadData };
    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
      logs: [makeLog('Lead Added', `${leadData.name} (${leadData.sharesInterested} shares)`), ...prev.logs],
    }));
  };

  const handleUpdateLeadStage = (leadId, stage) => {
    setState((prev) => {
      const lead = prev.leads.find((l) => l.id === leadId);
      return {
        ...prev,
        leads: prev.leads.map((l) => (l.id === leadId ? { ...l, stage } : l)),
        logs: [makeLog('Lead Updated', `${lead?.name || 'Lead'} moved to ${stage}`), ...prev.logs],
      };
    });
  };

  const handleUpdateLeadPriority = (leadId, priority) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, priority } : l)),
    }));
  };

  const handleAddRole = ({ name, permissions }) => {
    const newRole = { id: 'r' + Date.now(), name, permissions };
    setState((prev) => ({
      ...prev,
      roles: [...prev.roles, newRole],
      logs: [makeLog('Role Created', `${name} (${permissions.length} modules)`), ...prev.logs],
    }));
  };

  const handleToggleRolePermission = (roleId, moduleId) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId) return r;
        const has = r.permissions.includes(moduleId);
        return {
          ...r,
          permissions: has
            ? r.permissions.filter((p) => p !== moduleId)
            : [...r.permissions, moduleId],
        };
      }),
      logs: [makeLog('Permission Updated', `Toggled ${moduleId} on role ${roleId}`), ...prev.logs],
    }));
  };

  const handleAddUser = ({ name, email, roleId }) => {
    const newUser = { id: 'u' + Date.now(), name, email, roleId };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      logs: [makeLog('User Added', `${name} (${email})`), ...prev.logs],
    }));
  };

  const handleChangeUserRole = (userId, roleId) => {
    setState((prev) => {
      const u = prev.users.find((x) => x.id === userId);
      const r = prev.roles.find((x) => x.id === roleId);
      return {
        ...prev,
        users: prev.users.map((x) => (x.id === userId ? { ...x, roleId } : x)),
        logs: [makeLog('User Role Changed', `${u?.name} → ${r?.name}`), ...prev.logs],
      };
    });
  };

  if (!loggedIn) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <div className="brand-title" style={{ fontSize: 20 }}>SOILMARK Real Estate Ltd</div>
          <div className="text-muted" style={{ marginBottom: 16, fontSize: 13 }}>
            Select a user to sign in
          </div>
          {state.users.map((u) => {
            const r = state.roles.find((x) => x.id === u.roleId);
            return (
              <button key={u.id} className="demo-user-btn" onClick={() => handleSwitchUser(u.id)}>
                <div>
                  <strong>{u.name}</strong>
                  <div className="text-muted" style={{ fontSize: 12 }}>{u.email}</div>
                </div>
                <span className="badge badge-sky">{r?.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const activeTitle = MODULES.find((m) => m.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
      />
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="brand" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div className="brand-title">SOILMARK</div>
            <div className="brand-sub">Real Estate Ltd</div>
          </div>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>
        <nav className="nav-list">
          {allowedModules.map((m) => {
            const Icon = ICONS[m.id] || LayoutDashboard;
            return (
              <button
                key={m.id}
                className={`nav-item ${activeTab === m.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(m.id);
                  setMobileMenuOpen(false);
                }}
              >
                <Icon size={16} />
                <span>{m.label}</span>
              </button>
            );
          })}
        </nav>
        <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)', fontSize: 12 }}>
          <div style={{ fontWeight: 600 }}>{currentUser.name}</div>
          <div className="text-muted">{currentRole.name}</div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="topbar-title">{activeTitle}</div>
          </div>
          <div className="topbar-right">
            <span className="text-muted topbar-user-label" style={{ fontSize: 12 }}>User:</span>
            <select
              className="select"
              value={currentUser.id}
              onChange={(e) => handleSwitchUser(e.target.value)}
            >
              {state.users.map((u) => {
                const r = state.roles.find((x) => x.id === u.roleId);
                return (
                  <option key={u.id} value={u.id}>
                    {u.name} ({r?.name})
                  </option>
                );
              })}
            </select>
            <button className="btn btn-sm" onClick={handleResetData} title="Reset Data">
              <RotateCcw size={13} /> Reset
            </button>
            <button className="btn btn-sm" onClick={() => setLoggedIn(false)} title="Login Screen">
              <LogOut size={13} />
            </button>
          </div>
        </header>

        <main className="content">
          {activeTab === 'dashboard' && (
            <DashboardView
              lands={state.lands}
              shareholders={state.shareholders}
              companyFlatSales={state.companyFlatSales}
              phases={state.phases}
              phasePayments={state.phasePayments}
              materials={state.materials}
              leads={state.leads}
              logs={state.logs}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'lands' && (
            <LandsView
              lands={state.lands}
              readyFlats={state.readyFlats || INITIAL_READY_FLATS}
              shareholders={state.shareholders}
              companyFlatSales={state.companyFlatSales}
              users={state.users}
              phases={state.phases}
              phasePayments={state.phasePayments}
              landPayments={state.landPayments}
              materials={state.materials}
              suppliers={state.suppliers}
              bankAccounts={state.bankAccounts}
              canEdit={currentRole.id === 'admin' || currentRole.id === 'accountant'}
              onAddLand={handleAddLand}
              onAddPhase={handleAddPhase}
              onAddReadyFlat={handleAddReadyFlat}
              onSellReadyFlat={handleSellReadyFlat}
              onSellShare={handleSellShare}
              onSellCompanyFlat={handleSellCompanyFlat}
              onUpdateProjectStage={handleUpdateProjectStage}
            />
          )}

          {activeTab === 'shareholders' && (
            <ShareholdersView
              lands={state.lands}
              shareholders={state.shareholders}
              phases={state.phases}
              phasePayments={state.phasePayments}
              landPayments={state.landPayments}
              bankAccounts={state.bankAccounts}
              onRecordPayment={handleRecordPayment}
            />
          )}

          {activeTab === 'phases' && (
            <PhasesView
              lands={state.lands}
              shareholders={state.shareholders}
              phases={state.phases}
              phasePayments={state.phasePayments}
              materials={state.materials}
              onAddPhase={handleAddPhase}
            />
          )}

          {activeTab === 'materials' && (
            <MaterialsView
              phases={state.phases}
              suppliers={state.suppliers}
              materials={state.materials}
              supplierPayments={state.supplierPayments}
              bankAccounts={state.bankAccounts}
              onAddMaterial={handleAddMaterial}
              onPaySupplier={handlePaySupplier}
            />
          )}

          {activeTab === 'accounts' && (
            <AccountsView
              bankAccounts={state.bankAccounts}
              transactions={state.transactions}
              lands={state.lands}
              shareholders={state.shareholders}
              phases={state.phases}
              phasePayments={state.phasePayments}
              onAddTransaction={handleAddTransaction}
            />
          )}

          {activeTab === 'sales' && (
            <SalesView
              lands={state.lands}
              shareholders={state.shareholders}
              companyFlatSales={state.companyFlatSales}
              salesTargets={state.salesTargets}
              leads={state.leads}
              users={state.users}
              bankAccounts={state.bankAccounts}
              currentUser={currentUser}
              onUpdateTarget={handleUpdateTarget}
              onPayIncentive={handlePayIncentive}
            />
          )}

          {activeTab === 'crm' && (
            <CrmView
              leads={state.leads}
              lands={state.lands}
              users={state.users}
              currentUser={currentUser}
              onAddLead={handleAddLead}
              onUpdateStage={handleUpdateLeadStage}
              onUpdatePriority={handleUpdateLeadPriority}
            />
          )}

          {activeTab === 'roles' && (
            <RolesView
              roles={state.roles}
              users={state.users}
              onAddRole={handleAddRole}
              onToggleRolePermission={handleToggleRolePermission}
              onAddUser={handleAddUser}
              onChangeUserRole={handleChangeUserRole}
            />
          )}

          {activeTab === 'activity' && <ActivityView logs={state.logs} />}
        </main>
      </div>
    </div>
  );
}
