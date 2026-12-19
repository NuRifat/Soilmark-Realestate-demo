import React, { useState } from 'react';
import {
  Plus,
  ShoppingBag,
  ArrowLeft,
  Check,
  Building2,
  Eye,
  ChevronDown,
  ChevronUp,
  Receipt,
  Wallet,
} from 'lucide-react';
import {
  fmt,
  buildFloorGrid,
  getPhaseFinancials,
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
  readyFlats = [],
  shareholders,
  companyFlatSales,
  users,
  phases,
  phasePayments,
  landPayments,
  materials,
  suppliers,
  bankAccounts,
  canEdit,
  onAddLand,
  onAddPhase,
  onAddReadyFlat,
  onSellReadyFlat,
  onSellShare,
  onSellCompanyFlat,
  onUpdateProjectStage,
}) {
  const [subTab, setSubTab] = useState('all'); // 'all' | 'Running' | 'Completed' | 'ReadyFlat'
  const [selectedLandId, setSelectedLandId] = useState(null);
  const [selectedReadyFlatId, setSelectedReadyFlatId] = useState(null);
  const [showAddLand, setShowAddLand] = useState(false);
  const [showAddReadyFlat, setShowAddReadyFlat] = useState(false);
  const [sellReadyFlatModal, setSellReadyFlatModal] = useState(null);
  const [showAddPhase, setShowAddPhase] = useState(false);
  const [sellLand, setSellLand] = useState(null);
  const [sellFlatModal, setSellFlatModal] = useState(null);
  const [ledgerSh, setLedgerSh] = useState(null);

  const [phaseForm, setPhaseForm] = useState({
    name: '',
    estimatedCost: 1000000,
    actualCost: 0,
    perShareBill: 100000,
    status: 'Billed',
    details: '',
  });

  const [readyFlatForm, setReadyFlatForm] = useState({
    buildingName: '',
    location: '',
    unitCode: '',
    floor: '4th Floor',
    sizeSqft: 2000,
    beds: 3,
    baths: 3,
    parking: '1 Covered Parking',
    facing: 'South Facing',
    price: 25000000,
    status: 'Available',
    note: '',
  });

  const [readyFlatSaleForm, setReadyFlatSaleForm] = useState({
    buyerName: '',
    buyerPhone: '',
    paid: 0,
    accountId: bankAccounts[0]?.id || 'b1',
  });

  // Phase UI states
  const [expandedPhases, setExpandedPhases] = useState({}); // { [phaseId]: boolean }
  const [phaseViewTab, setPhaseViewTab] = useState({}); // { [phaseId]: 'cost' | 'contrib' }
  const [activeCompletedPhaseId, setActiveCompletedPhaseId] = useState(null);
  const [phasePayDetailModal, setPhasePayDetailModal] = useState(null); // { sh, phase, pays, bill, extraShare }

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
  const selectedReadyFlat = readyFlats.find((rf) => rf.id === selectedReadyFlatId) || null;

  const handleCreatePhase = (e) => {
    e.preventDefault();
    if (!selectedLand || !phaseForm.name.trim()) return;
    onAddPhase({
      landId: selectedLand.id,
      name: phaseForm.name.trim(),
      estimatedCost: Number(phaseForm.estimatedCost) || 0,
      otherExpense: Number(phaseForm.actualCost) || 0,
      perShareBill: Number(phaseForm.perShareBill) || 0,
      status: phaseForm.status || 'Billed',
      details: phaseForm.details.trim(),
    });
    setPhaseForm({
      name: '',
      estimatedCost: 1000000,
      actualCost: 0,
      perShareBill: 100000,
      status: 'Billed',
      details: '',
    });
    setShowAddPhase(false);
  };

  const handleCreateReadyFlat = (e) => {
    e.preventDefault();
    if (!readyFlatForm.buildingName.trim() || !readyFlatForm.unitCode.trim()) return;
    const imgIdx = (readyFlats.length % 6) + 1;
    onAddReadyFlat({
      buildingName: readyFlatForm.buildingName.trim(),
      location: readyFlatForm.location.trim() || 'Dhaka',
      unitCode: readyFlatForm.unitCode.trim(),
      floor: readyFlatForm.floor.trim() || '1st Floor',
      sizeSqft: Number(readyFlatForm.sizeSqft) || 1800,
      beds: Number(readyFlatForm.beds) || 3,
      baths: Number(readyFlatForm.baths) || 3,
      parking: readyFlatForm.parking.trim() || '1 Covered Parking',
      facing: readyFlatForm.facing.trim() || 'South Facing',
      price: Number(readyFlatForm.price) || 20000000,
      status: readyFlatForm.status || 'Available',
      note: readyFlatForm.note.trim(),
      image: `/projects/bldg${imgIdx}.jpg`,
    });
    setReadyFlatForm({
      buildingName: '',
      location: '',
      unitCode: '',
      floor: '4th Floor',
      sizeSqft: 2000,
      beds: 3,
      baths: 3,
      parking: '1 Covered Parking',
      facing: 'South Facing',
      price: 25000000,
      status: 'Available',
      note: '',
    });
    setShowAddReadyFlat(false);
  };

  const handleSellReadyFlatSubmit = (e) => {
    e.preventDefault();
    if (!sellReadyFlatModal || !readyFlatSaleForm.buyerName.trim()) return;
    onSellReadyFlat({
      flat: sellReadyFlatModal,
      buyerName: readyFlatSaleForm.buyerName.trim(),
      buyerPhone: readyFlatSaleForm.buyerPhone.trim() || '-',
      paid: Number(readyFlatSaleForm.paid) || 0,
      accountId: readyFlatSaleForm.accountId,
    });
    setSellReadyFlatModal(null);
  };

  const togglePhaseExpand = (phaseId) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const getPhaseTab = (phaseId) => phaseViewTab[phaseId] || 'cost';
  const setPhaseTab = (phaseId, tab) => {
    setPhaseViewTab((prev) => ({ ...prev, [phaseId]: tab }));
  };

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

  const buildCustomerLedger = (sh, project) => {
    const holdings = sh.holdings.filter((h) => h.landId === project.id);
    const shares = holdings.reduce((s, h) => s + Number(h.shares), 0);
    const landTotal = holdings.reduce((s, h) => s + Number(h.totalPrice), 0);
    const landPaid = holdings.reduce((s, h) => s + Number(h.paid), 0);

    const projPhases = phases.filter((p) => p.landId === project.id);
    const phaseRows = projPhases.map((ph) => {
      const bill = shares * Number(ph.perShareBill);
      const pays = phasePayments.filter((pp) => pp.phaseId === ph.id && pp.shareholderId === sh.id);
      const paid = pays.reduce((s, p) => s + Number(p.amount), 0);
      return { phase: ph, bill, paid, due: Math.max(0, bill - paid), pays };
    });

    const totalPhaseBill = phaseRows.reduce((s, r) => s + r.bill, 0);
    const totalPhasePaid = phaseRows.reduce((s, r) => s + r.paid, 0);

    const landPays = (landPayments || [])
      .filter((lp) => lp.shareholderId === sh.id && lp.landId === project.id)
      .map((lp) => ({
        id: lp.id,
        date: lp.date,
        source: 'Land Share',
        note: lp.note || 'Land installment',
        amount: lp.amount,
      }));

    const phPays = phaseRows.flatMap((r) =>
      r.pays.map((pp) => ({
        id: pp.id,
        date: pp.date,
        source: r.phase.name,
        note: 'Phase payment',
        amount: pp.amount,
      }))
    );

    const history = [...landPays, ...phPays].sort((a, b) => (a.date < b.date ? 1 : -1));
    const totalBilled = landTotal + totalPhaseBill;
    const totalPaid = landPaid + totalPhasePaid;
    const totalDue = Math.max(0, totalBilled - totalPaid);

    return { shares, landTotal, landPaid, phaseRows, totalBilled, totalPaid, totalDue, history };
  };

  const renderPhaseBody = (ph, projectHolders) => {
    const fin = getPhaseFinancials(ph, shareholders, phasePayments, materials);
    const phaseMaterials = materials.filter((m) => m.phaseId === ph.id);
    const isOver = fin.estimateVariance > 0;
    const diffAbs = Math.abs(fin.estimateVariance);
    const activeSub = getPhaseTab(ph.id);

    const totalProjectShares = projectHolders.reduce(
      (sum, sh) =>
        sum +
        sh.holdings
          .filter((h) => h.landId === ph.landId)
          .reduce((s, h) => s + Number(h.shares), 0),
      0
    );

    return (
      <div style={{ padding: '12px 16px' }}>
        {/* Two Toggle Buttons: Cost Breakdown | Shareholder Contribution */}
        <div className="tabs" style={{ marginBottom: 12 }}>
          <button
            type="button"
            className={`tab ${activeSub === 'cost' ? 'active' : ''}`}
            onClick={() => setPhaseTab(ph.id, 'cost')}
          >
            Cost Breakdown
          </button>
          <button
            type="button"
            className={`tab ${activeSub === 'contrib' ? 'active' : ''}`}
            onClick={() => setPhaseTab(ph.id, 'contrib')}
          >
            Shareholder Contribution
          </button>
        </div>

        {activeSub === 'cost' ? (
          <div className="table-wrap" style={{ border: '1px solid var(--border)', borderRadius: 6 }}>
            <table>
              <thead>
                <tr>
                  <th>Material / Cost Item</th>
                  <th>Supplier</th>
                  <th className="num">Quantity</th>
                  <th className="num">Unit Cost</th>
                  <th className="num">Total Cost</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {phaseMaterials.map((m) => {
                  const supName = suppliers.find((s) => s.id === m.supplierId)?.name || '-';
                  return (
                    <tr key={m.id}>
                      <td><strong>{m.item}</strong></td>
                      <td className="text-muted">{supName}</td>
                      <td className="num">{m.qty} {m.unit}</td>
                      <td className="num">{fmt(m.unitCost)}</td>
                      <td className="num">{fmt(m.totalCost)}</td>
                      <td className="text-muted">{m.date}</td>
                    </tr>
                  );
                })}
                <tr>
                  <td><strong>Labor & Site Other Expense</strong></td>
                  <td className="text-muted">Direct Site Cost</td>
                  <td className="num">-</td>
                  <td className="num">-</td>
                  <td className="num">{fmt(fin.otherExpense)}</td>
                  <td className="text-muted">{ph.date}</td>
                </tr>
                <tr style={{ background: 'var(--surface)' }}>
                  <td colSpan={4}><strong>Total Actual Phase Cost</strong></td>
                  <td className="num">
                    <strong className={isOver ? 'text-red' : 'text-green'}>{fmt(fin.actualCost)}</strong>
                  </td>
                  <td>
                    {isOver ? (
                      <span className="text-red" style={{ fontSize: 11 }}>+{fmt(diffAbs)} Extra</span>
                    ) : (
                      <span className="text-green" style={{ fontSize: 11 }}>-{fmt(diffAbs)} Saved</span>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-wrap" style={{ border: '1px solid var(--border)', borderRadius: 6 }}>
            <table>
              <thead>
                <tr>
                  <th>Shareholder</th>
                  <th className="num">Shares</th>
                  <th className="num">Phase Bill</th>
                  {isOver && <th className="num">Extra (Over Est.)</th>}
                  <th className="num">Paid</th>
                  <th className="num">Due</th>
                  <th className="num">Action</th>
                </tr>
              </thead>
              <tbody>
                {projectHolders.map((sh) => {
                  const shShares = sh.holdings
                    .filter((h) => h.landId === ph.landId)
                    .reduce((s, h) => s + Number(h.shares), 0);
                  const bill = shShares * Number(ph.perShareBill);
                  const extraShare = isOver && totalProjectShares > 0
                    ? Math.round((fin.estimateVariance * shShares) / totalProjectShares)
                    : 0;
                  const pays = phasePayments.filter(
                    (pp) => pp.phaseId === ph.id && pp.shareholderId === sh.id
                  );
                  const paid = pays.reduce((s, p) => s + Number(p.amount), 0);
                  const due = Math.max(0, bill + extraShare - paid);

                  return (
                    <tr key={sh.id}>
                      <td><strong>{sh.name}</strong></td>
                      <td className="num">{shShares}</td>
                      <td className="num">{fmt(bill)}</td>
                      {isOver && (
                        <td className="num">
                          <span className="text-red">+{fmt(extraShare)}</span>
                        </td>
                      )}
                      <td className="num text-green">{fmt(paid)}</td>
                      <td className="num">
                        {due > 0 ? <span className="text-red">{fmt(due)}</span> : '৳ 0'}
                      </td>
                      <td className="num">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            setPhasePayDetailModal({
                              sh,
                              phase: ph,
                              pays,
                              bill,
                              extraShare,
                              paid,
                              due,
                            })
                          }
                        >
                          Payment Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  };

  const openProjectAtSection = (land, section) => {
    setSelectedLandId(land.id);
    setActiveCompletedPhaseId(null);
    const projPhases = phases.filter((p) => p.landId === land.id);
    if (section === 'cost' && projPhases.length > 0) {
      setExpandedPhases({ [projPhases[0].id]: true });
      setPhaseViewTab({ [projPhases[0].id]: 'cost' });
      setTimeout(() => {
        document.getElementById('project-costing')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else if (section === 'collection') {
      if (projPhases.length > 0) {
        setExpandedPhases({ [projPhases[0].id]: true });
        setPhaseViewTab({ [projPhases[0].id]: 'contrib' });
      }
      setTimeout(() => {
        document.getElementById('project-collection')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  // Shared modals rendered in ALL views so opening a modal inside Project Details works immediately
  const renderModals = () => (
    <>
      {/* Add Phase Modal (img5) */}
      {showAddPhase && selectedLand && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreatePhase}>
            <div className="modal-header">
              <div className="modal-title">Add Construction Phase — {selectedLand.name}</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddPhase(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label">Phase Name</label>
                <input
                  className="input"
                  required
                  value={phaseForm.name}
                  onChange={(e) => setPhaseForm({ ...phaseForm, name: e.target.value })}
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
                    value={phaseForm.estimatedCost}
                    onChange={(e) => setPhaseForm({ ...phaseForm, estimatedCost: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Actual Cost (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={phaseForm.actualCost}
                    onChange={(e) => setPhaseForm({ ...phaseForm, actualCost: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Per Share Bill (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    value={phaseForm.perShareBill}
                    onChange={(e) => setPhaseForm({ ...phaseForm, perShareBill: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Status</label>
                  <select
                    className="select"
                    value={phaseForm.status}
                    onChange={(e) => setPhaseForm({ ...phaseForm, status: e.target.value })}
                  >
                    <option value="Billed">Billed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Phase Details</label>
                <textarea
                  className="input"
                  rows="3"
                  value={phaseForm.details}
                  onChange={(e) => setPhaseForm({ ...phaseForm, details: e.target.value })}
                  placeholder="Scope, notes, material summary..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddPhase(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Phase</button>
            </div>
          </form>
        </div>
      )}

      {/* Add Ready Flat Modal (img4) */}
      {showAddReadyFlat && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleCreateReadyFlat}>
            <div className="modal-header">
              <div className="modal-title">Add Ready Flat</div>
              <button type="button" className="btn btn-sm" onClick={() => setShowAddReadyFlat(false)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label className="form-label">Building / Project Name</label>
                <input
                  className="input"
                  required
                  value={readyFlatForm.buildingName}
                  onChange={(e) => setReadyFlatForm({ ...readyFlatForm, buildingName: e.target.value })}
                  placeholder="e.g. Gulshan Lakeview Residence"
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Location</label>
                  <input
                    className="input"
                    required
                    value={readyFlatForm.location}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, location: e.target.value })}
                    placeholder="e.g. Road 71, Gulshan-2"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Flat / Unit No.</label>
                  <input
                    className="input"
                    required
                    value={readyFlatForm.unitCode}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, unitCode: e.target.value })}
                    placeholder="e.g. 5A"
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Floor</label>
                  <input
                    className="input"
                    value={readyFlatForm.floor}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, floor: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Size (Sqft)</label>
                  <input
                    className="input"
                    type="number"
                    min="300"
                    value={readyFlatForm.sizeSqft}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, sizeSqft: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Beds</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    value={readyFlatForm.beds}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, beds: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Baths</label>
                  <input
                    className="input"
                    type="number"
                    min="1"
                    value={readyFlatForm.baths}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, baths: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Facing</label>
                  <input
                    className="input"
                    value={readyFlatForm.facing}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, facing: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Parking</label>
                  <input
                    className="input"
                    value={readyFlatForm.parking}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, parking: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Price (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="100000"
                    required
                    value={readyFlatForm.price}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, price: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Status</label>
                  <select
                    className="select"
                    value={readyFlatForm.status}
                    onChange={(e) => setReadyFlatForm({ ...readyFlatForm, status: e.target.value })}
                  >
                    <option value="Available">Available</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
              </div>
              <div className="form-field">
                <label className="form-label">Flat Details / Notes</label>
                <textarea
                  className="input"
                  rows="2"
                  value={readyFlatForm.note}
                  onChange={(e) => setReadyFlatForm({ ...readyFlatForm, note: e.target.value })}
                  placeholder="Gas, generator, lift, fittings..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setShowAddReadyFlat(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Ready Flat</button>
            </div>
          </form>
        </div>
      )}

      {/* Sell Ready Flat Modal */}
      {sellReadyFlatModal && (
        <div className="modal-backdrop">
          <form className="modal" onSubmit={handleSellReadyFlatSubmit}>
            <div className="modal-header">
              <div className="modal-title">
                Sell Ready Flat — {sellReadyFlatModal.buildingName} (Flat {sellReadyFlatModal.unitCode})
              </div>
              <button type="button" className="btn btn-sm" onClick={() => setSellReadyFlatModal(null)}>Close</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Buyer Name</label>
                  <input
                    className="input"
                    required
                    value={readyFlatSaleForm.buyerName}
                    onChange={(e) => setReadyFlatSaleForm({ ...readyFlatSaleForm, buyerName: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Buyer Phone</label>
                  <input
                    className="input"
                    required
                    value={readyFlatSaleForm.buyerPhone}
                    onChange={(e) => setReadyFlatSaleForm({ ...readyFlatSaleForm, buyerPhone: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Received Amount (৳)</label>
                  <input
                    className="input"
                    type="number"
                    min="0"
                    required
                    value={readyFlatSaleForm.paid}
                    onChange={(e) => setReadyFlatSaleForm({ ...readyFlatSaleForm, paid: e.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Deposit Account</label>
                  <select
                    className="select"
                    value={readyFlatSaleForm.accountId}
                    onChange={(e) => setReadyFlatSaleForm({ ...readyFlatSaleForm, accountId: e.target.value })}
                  >
                    {bankAccounts.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn" onClick={() => setSellReadyFlatModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Confirm Sale</button>
            </div>
          </form>
        </div>
      )}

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
    </>
  );

  // Ready Flat Detail View (NO construction phase / timeline / raw materials)
  if (selectedReadyFlat) {
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <button className="btn" onClick={() => setSelectedReadyFlatId(null)}>
            <ArrowLeft size={14} /> Back to Ready Flats
          </button>
          {canEdit && selectedReadyFlat.status === 'Available' && (
            <button
              className="btn btn-green"
              onClick={() => {
                setSellReadyFlatModal(selectedReadyFlat);
                setReadyFlatSaleForm({
                  buyerName: '',
                  buyerPhone: '',
                  paid: selectedReadyFlat.price,
                  accountId: bankAccounts[0]?.id || 'b1',
                });
              }}
            >
              <Building2 size={14} /> Sell Ready Flat
            </button>
          )}
        </div>

        <div className="panel" style={{ overflow: 'hidden' }}>
          <img
            src={selectedReadyFlat.image || '/projects/bldg1.jpg'}
            alt={selectedReadyFlat.buildingName}
            style={{ width: '100%', height: 240, objectFit: 'cover', display: 'block', borderBottom: '1px solid var(--border)' }}
          />
          <div className="panel-header">
            <div>
              <div className="panel-title" style={{ fontSize: 18 }}>
                {selectedReadyFlat.buildingName} — Flat {selectedReadyFlat.unitCode}
              </div>
              <div className="text-muted" style={{ fontSize: 13 }}>{selectedReadyFlat.location}</div>
            </div>
            <span className={`badge ${selectedReadyFlat.status === 'Sold' ? 'badge-green' : 'badge-sky'}`}>
              {selectedReadyFlat.status}
            </span>
          </div>
          <div className="panel-body">
            <div className="stats-grid">
              <div className="stat-card sky">
                <div className="stat-label">Price</div>
                <div className="stat-value">{fmt(selectedReadyFlat.price)}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Size</div>
                <div className="stat-value">{selectedReadyFlat.sizeSqft} sqft</div>
                <div className="stat-sub">{selectedReadyFlat.floor}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Layout</div>
                <div className="stat-value">{selectedReadyFlat.beds} Bed · {selectedReadyFlat.baths} Bath</div>
                <div className="stat-sub">{selectedReadyFlat.facing}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Parking</div>
                <div className="stat-value" style={{ fontSize: 16 }}>{selectedReadyFlat.parking}</div>
              </div>
            </div>

            {selectedReadyFlat.note && (
              <div style={{ marginTop: 10, padding: '12px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 13 }}>
                <strong>Flat Details:</strong> {selectedReadyFlat.note}
              </div>
            )}

            {selectedReadyFlat.status === 'Sold' && selectedReadyFlat.buyerName && (
              <div style={{ marginTop: 12, padding: '12px 14px', background: '#f0fdf4', border: '1px solid var(--green-border)', borderRadius: 8, fontSize: 13 }}>
                <strong>Buyer Information:</strong> {selectedReadyFlat.buyerName} ({selectedReadyFlat.buyerPhone || '-'})
              </div>
            )}
          </div>
        </div>
        {renderModals()}
      </div>
    );
  }

  // Project Detail View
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

    const selectedCompletedPhase =
      projectPhases.find((p) => p.id === activeCompletedPhaseId) || projectPhases[0] || null;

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

        {/* Visual Floor-by-Floor Flat Status */}
        <div className="panel">
          <div className="panel-header">
            <div className="panel-title">Floor-by-Floor Flat Status ({units.totalUnits} Planned Flats)</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', fontSize: 11 }}>
              <span className="badge badge-sky">
                Booked ({units.shareholderBooked + units.companySold})
              </span>
              <span className="badge badge-gray">
                Available ({units.companyRemaining})
              </span>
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

        {/* Project Financial Summary (4 Boxes: Total Cost, Total Collection, Total Due, Remaining Phases) */}
        {(() => {
          const totalPhaseCost = projectPhases.reduce(
            (s, ph) => s + getPhaseFinancials(ph, shareholders, phasePayments, materials).actualCost,
            0
          );
          const totalEstimatedCost = projectPhases.reduce(
            (s, ph) => s + getPhaseFinancials(ph, shareholders, phasePayments, materials).estimatedCost,
            0
          );
          const companyFlatPaid = units.companySales.reduce((s, c) => s + Number(c.paid), 0);
          const companyFlatDue = units.companySales.reduce(
            (s, c) => s + Math.max(0, Number(c.price) - Number(c.paid)),
            0
          );
          const totalProjectCollection = dues.landPaid + dues.phasePaid + companyFlatPaid;
          const totalProjectDue = dues.totalDue + companyFlatDue;
          const completedPhaseCount = projectPhases.filter((p) => p.status === 'Completed').length;
          const remainingPhaseCount = Math.max(0, projectPhases.length - completedPhaseCount);

          return (
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-label">Total Cost</div>
                <div className="stat-value">{fmt(totalPhaseCost)}</div>
                <div className="stat-sub">Estimated: {fmt(totalEstimatedCost)}</div>
              </div>
              <div className="stat-card green">
                <div className="stat-label">Total Collection</div>
                <div className="stat-value">{fmt(totalProjectCollection)}</div>
                <div className="stat-sub">
                  Shareholders: {fmt(dues.landPaid + dues.phasePaid)} · Flats: {fmt(companyFlatPaid)}
                </div>
              </div>
              <div className={`stat-card ${totalProjectDue > 0 ? 'red' : 'green'}`}>
                <div className="stat-label">Total Due</div>
                <div className="stat-value">{fmt(totalProjectDue)}</div>
                <div className="stat-sub">
                  Land: {fmt(dues.landDue)} · Phase: {fmt(dues.phaseDue)}
                </div>
              </div>
              <div className="stat-card sky">
                <div className="stat-label">Remaining Phases</div>
                <div className="stat-value">{remainingPhaseCount}</div>
                <div className="stat-sub">
                  Completed: {completedPhaseCount} / {projectPhases.length}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Investors / Shareholders Full Accounting */}
        <div className="panel" id="project-collection">
          <div className="panel-header">
            <div className="panel-title">Investors & Shareholders Accounting ({projectHolders.length})</div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Investor / Shareholder</th>
                  <th className="num">Shares</th>
                  <th className="num">Land Paid</th>
                  <th className="num">Land Due</th>
                  <th className="num">Phase Paid</th>
                  <th className="num">Phase Due</th>
                  <th className="num">Total Invested</th>
                  <th className="num">Total Due</th>
                  <th className="num">Ledger</th>
                </tr>
              </thead>
              <tbody>
                {projectHolders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="text-muted" style={{ textAlign: 'center', padding: 16 }}>
                      No investors in this project yet.
                    </td>
                  </tr>
                ) : (
                  projectHolders.map((sh) => {
                    const led = buildCustomerLedger(sh, selectedLand);
                    const landDue = Math.max(0, led.landTotal - led.landPaid);
                    const phasePaid = led.phaseRows.reduce((s, r) => s + r.paid, 0);
                    const phaseDue = led.phaseRows.reduce((s, r) => s + r.due, 0);
                    return (
                      <tr key={sh.id}>
                        <td>
                          <strong>{sh.name}</strong>
                          <div className="text-muted" style={{ fontSize: 11 }}>{sh.phone}</div>
                        </td>
                        <td className="num"><span className="badge badge-sky">{led.shares}</span></td>
                        <td className="num text-green">{fmt(led.landPaid)}</td>
                        <td className="num">{landDue > 0 ? <span className="text-red">{fmt(landDue)}</span> : '৳ 0'}</td>
                        <td className="num text-green">{fmt(phasePaid)}</td>
                        <td className="num">{phaseDue > 0 ? <span className="text-red">{fmt(phaseDue)}</span> : '৳ 0'}</td>
                        <td className="num"><strong>{fmt(led.totalPaid)}</strong></td>
                        <td className="num">
                          {led.totalDue > 0 ? (
                            <span className="badge badge-red">{fmt(led.totalDue)}</span>
                          ) : (
                            <span className="badge badge-green">Paid</span>
                          )}
                        </td>
                        <td className="num">
                          <button className="btn btn-sm" onClick={() => setLedgerSh(sh)}>
                            <Eye size={13} /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Phase-Wise Costing, Estimate vs Actual & Raw Materials */}
        <div className="panel" id="project-costing">
          <div className="panel-header">
            <div className="panel-title">
              Phase-Wise Costing, Estimate vs Actual & Raw Materials ({projectPhases.length} Phases)
            </div>
            {canEdit && (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => setShowAddPhase(true)}
              >
                <Plus size={13} /> Add Phase
              </button>
            )}
          </div>
          <div className="panel-body">
            {projectPhases.length === 0 ? (
              <div className="text-muted" style={{ textAlign: 'center', padding: 12 }}>
                No construction phases recorded yet.
              </div>
            ) : isCompleted ? (
              /* Completed Project: Phase Pill Boxes at Top (Img-3 style) */
              <div>
                <div className="tabs" style={{ marginBottom: 14 }}>
                  {projectPhases.map((ph) => {
                    const active = selectedCompletedPhase?.id === ph.id;
                    return (
                      <button
                        key={ph.id}
                        type="button"
                        className={`tab ${active ? 'active' : ''}`}
                        onClick={() => setActiveCompletedPhaseId(ph.id)}
                      >
                        {ph.name}
                      </button>
                    );
                  })}
                </div>

                {selectedCompletedPhase && (() => {
                  const ph = selectedCompletedPhase;
                  const fin = getPhaseFinancials(ph, shareholders, phasePayments, materials);
                  const isOver = fin.estimateVariance > 0;
                  const diffAbs = Math.abs(fin.estimateVariance);
                  return (
                    <div className="phase-detail-card" style={{ marginBottom: 0 }}>
                      <div className="phase-detail-head">
                        <div>
                          <strong>{ph.name}</strong>
                          <span className="badge badge-green" style={{ marginLeft: 8 }}>{ph.status}</span>
                          <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                            Date: {ph.date} · Per Share Bill: {fmt(ph.perShareBill)} · Collected: <strong className="text-green">{fmt(fin.totalCollected)}</strong>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                          <span className="badge badge-gray">Estimated: {fmt(fin.estimatedCost)}</span>
                          <span className="badge badge-sky">Actual: {fmt(fin.actualCost)}</span>
                          {isOver ? (
                            <span className="badge badge-red">+{fmt(diffAbs)} Over Estimate</span>
                          ) : (
                            <span className="badge badge-green">{fmt(diffAbs)} Saved</span>
                          )}
                        </div>
                      </div>
                      {renderPhaseBody(ph, projectHolders)}
                    </div>
                  );
                })()}
              </div>
            ) : (
              /* Running Project: Collapsible Dropdown per Phase Card (Img-1 style) */
              projectPhases.map((ph) => {
                const fin = getPhaseFinancials(ph, shareholders, phasePayments, materials);
                const isOver = fin.estimateVariance > 0;
                const diffAbs = Math.abs(fin.estimateVariance);
                const isExpanded = !!expandedPhases[ph.id];

                return (
                  <div key={ph.id} className="phase-detail-card">
                    <div className="phase-detail-head">
                      <div>
                        <strong>{ph.name}</strong>
                        <span className={`badge ${ph.status === 'Completed' ? 'badge-green' : 'badge-sky'}`} style={{ marginLeft: 8 }}>
                          {ph.status}
                        </span>
                        <div className="text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                          Date: {ph.date} · Per Share Bill: {fmt(ph.perShareBill)} · Collected: <strong className="text-green">{fmt(fin.totalCollected)}</strong>
                        </div>
                        {ph.details && (
                          <div className="text-muted" style={{ fontSize: 12, marginTop: 3 }}>
                            {ph.details}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="badge badge-gray">Estimated: {fmt(fin.estimatedCost)}</span>
                        <span className="badge badge-sky">Actual: {fmt(fin.actualCost)}</span>
                        {isOver ? (
                          <span className="badge badge-red">+{fmt(diffAbs)} Over Estimate</span>
                        ) : (
                          <span className="badge badge-green">{fmt(diffAbs)} Saved</span>
                        )}
                        <button
                          type="button"
                          className={`btn btn-sm ${isExpanded ? 'btn-primary' : ''}`}
                          onClick={() => togglePhaseExpand(ph.id)}
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                          {isExpanded ? 'Hide Details' : 'Details'}
                        </button>
                      </div>
                    </div>

                    {isExpanded && renderPhaseBody(ph, projectHolders)}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Phase Payment Details Modal (Date-wise breakdown for a Shareholder on a Phase) */}
        {phasePayDetailModal && (
          <div className="modal-backdrop">
            <div className="modal" style={{ maxWidth: 520 }}>
              <div className="modal-header">
                <div>
                  <div className="modal-title">{phasePayDetailModal.sh.name} — Payment Details</div>
                  <div className="text-muted" style={{ fontSize: 12 }}>{phasePayDetailModal.phase.name}</div>
                </div>
                <button className="btn btn-sm" onClick={() => setPhasePayDetailModal(null)}>Close</button>
              </div>
              <div className="modal-body">
                <div className="stats-grid" style={{ marginBottom: 4 }}>
                  <div className="stat-card">
                    <div className="stat-label">Phase Bill</div>
                    <div className="stat-value" style={{ fontSize: 15 }}>
                      {fmt(phasePayDetailModal.bill + phasePayDetailModal.extraShare)}
                    </div>
                    {phasePayDetailModal.extraShare > 0 && (
                      <div className="text-red" style={{ fontSize: 11 }}>
                        Includes +{fmt(phasePayDetailModal.extraShare)} Over Est.
                      </div>
                    )}
                  </div>
                  <div className="stat-card green">
                    <div className="stat-label">Total Paid</div>
                    <div className="stat-value" style={{ fontSize: 15 }}>{fmt(phasePayDetailModal.paid)}</div>
                  </div>
                  <div className={`stat-card ${phasePayDetailModal.due > 0 ? 'red' : 'green'}`}>
                    <div className="stat-label">Due</div>
                    <div className="stat-value" style={{ fontSize: 15 }}>{fmt(phasePayDetailModal.due)}</div>
                  </div>
                </div>

                <div className="table-wrap" style={{ border: '1px solid var(--border)', borderRadius: 6 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th className="num">Amount Paid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {phasePayDetailModal.pays.length === 0 ? (
                        <tr>
                          <td colSpan={2} className="text-muted" style={{ textAlign: 'center', padding: 12 }}>
                            No payments recorded for this phase yet.
                          </td>
                        </tr>
                      ) : (
                        phasePayDetailModal.pays.map((p) => (
                          <tr key={p.id}>
                            <td>{p.date}</td>
                            <td className="num text-green">+{fmt(p.amount)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Customer-Wise Ledger Modal */}
        {ledgerSh && (() => {
          const led = buildCustomerLedger(ledgerSh, selectedLand);
          return (
            <div className="modal-backdrop">
              <div className="modal" style={{ maxWidth: 680 }}>
                <div className="modal-header">
                  <div>
                    <div className="modal-title">{ledgerSh.name} — Customer Ledger</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {selectedLand.name} · {led.shares} Share(s) · {ledgerSh.phone}
                    </div>
                  </div>
                  <button className="btn btn-sm" onClick={() => setLedgerSh(null)}>Close</button>
                </div>
                <div className="modal-body">
                  <div className="stats-grid" style={{ marginBottom: 4 }}>
                    <div className="stat-card">
                      <div className="stat-label">Total Billed</div>
                      <div className="stat-value" style={{ fontSize: 16 }}>{fmt(led.totalBilled)}</div>
                    </div>
                    <div className="stat-card green">
                      <div className="stat-label">Total Paid</div>
                      <div className="stat-value" style={{ fontSize: 16 }}>{fmt(led.totalPaid)}</div>
                    </div>
                    <div className={`stat-card ${led.totalDue > 0 ? 'red' : 'green'}`}>
                      <div className="stat-label">Remaining Due</div>
                      <div className="stat-value" style={{ fontSize: 16 }}>{fmt(led.totalDue)}</div>
                    </div>
                  </div>

                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>
                    Payment History (Date & Phase Wise)
                  </div>
                  <div className="table-wrap" style={{ border: '1px solid var(--border)', borderRadius: 6 }}>
                    <table>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Phase / Account</th>
                          <th>Note</th>
                          <th className="num">Amount Paid</th>
                        </tr>
                      </thead>
                      <tbody>
                        {led.history.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="text-muted" style={{ textAlign: 'center', padding: 12 }}>
                              No payments recorded yet.
                            </td>
                          </tr>
                        ) : (
                          led.history.map((h) => (
                            <tr key={h.id}>
                              <td className="text-muted">{h.date}</td>
                              <td><strong>{h.source}</strong></td>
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
          );
        })()}
        {renderModals()}
      </div>
    );
  }

  // Projects Card Grid View (Img-4: with Project Image & Aligned Buttons)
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
          <button
            className={`tab ${subTab === 'ReadyFlat' ? 'active' : ''}`}
            onClick={() => setSubTab('ReadyFlat')}
          >
            Ready Flats ({readyFlats.length})
          </button>
        </div>

        {canEdit && (
          subTab === 'ReadyFlat' ? (
            <button className="btn btn-primary" onClick={() => setShowAddReadyFlat(true)}>
              <Plus size={14} /> Add Ready Flat
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => setShowAddLand(true)}>
              <Plus size={14} /> Add Land Project
            </button>
          )
        )}
      </div>

      {subTab === 'ReadyFlat' ? (
        <div className="projects-grid">
          {readyFlats.map((rf) => (
            <div key={rf.id} className="project-card">
              <img
                className="project-card-img"
                src={rf.image || '/projects/bldg1.jpg'}
                alt={rf.buildingName}
              />
              <div className="project-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>
                      {rf.buildingName}
                    </div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {rf.location} · Flat {rf.unitCode} ({rf.floor})
                    </div>
                  </div>
                  <span className={`badge ${rf.status === 'Sold' ? 'badge-green' : 'badge-sky'}`}>
                    {rf.status}
                  </span>
                </div>

                <div className="project-card-stats">
                  <div className="project-stat-item">
                    <span className="text-muted">Size</span>
                    <span className="project-stat-num" style={{ fontSize: 13 }}>{rf.sizeSqft} sqft</span>
                  </div>
                  <div className="project-stat-item">
                    <span className="text-muted">Layout</span>
                    <span className="project-stat-num" style={{ fontSize: 13 }}>{rf.beds}B / {rf.baths}Ba</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span className="text-muted">Price</span>
                  <strong className="text-sky">{fmt(rf.price)}</strong>
                </div>

                <div className="project-card-footer" style={{ gridTemplateColumns: rf.status === 'Available' && canEdit ? '1fr 1fr' : '1fr' }}>
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => setSelectedReadyFlatId(rf.id)}
                  >
                    <Eye size={13} /> Details
                  </button>
                  {canEdit && rf.status === 'Available' && (
                    <button
                      className="btn btn-sm btn-green"
                      onClick={() => {
                        setSellReadyFlatModal(rf);
                        setReadyFlatSaleForm({
                          buyerName: '',
                          buyerPhone: '',
                          paid: rf.price,
                          accountId: bankAccounts[0]?.id || 'b1',
                        });
                      }}
                    >
                      <Building2 size={13} /> Sell Flat
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="projects-grid">
        {filteredLands.map((l, idx) => {
          const u = getProjectUnitBreakdown(l, shareholders, companyFlatSales);
          const dues = getProjectDues(l, shareholders, phases, phasePayments);
          const stageLabel = STAGES.find((s) => s.id === (l.stage || 1))?.label || STAGES[0].label;

          return (
            <div key={l.id} className="project-card">
              <img
                className="project-card-img"
                src={`/projects/bldg${(idx % 6) + 1}.jpg`}
                alt={l.name}
              />
              <div className="project-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>{l.name}</div>
                    <div className="text-muted" style={{ fontSize: 12 }}>
                      {l.location} · {l.buildingPlan || `${u.totalUnits} Flats`}
                    </div>
                  </div>
                  <span className={`badge ${l.status === 'Completed' ? 'badge-green' : 'badge-sky'}`}>
                    {l.status}
                  </span>
                </div>

                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  Stage: <strong style={{ color: 'var(--text)' }}>{stageLabel}</strong>
                </div>

                <div className="project-card-stats">
                  <div className="project-stat-item">
                    <span className="text-muted">Total Flats</span>
                    <span className="project-stat-num">{u.totalUnits}</span>
                  </div>
                  <div className="project-stat-item">
                    <span className="text-muted">Shareholder Booked</span>
                    <span className="project-stat-num text-sky">{u.shareholderBooked}</span>
                  </div>
                  <div className="project-stat-item">
                    <span className="text-muted">Company Sold</span>
                    <span className="project-stat-num text-green">{u.companySold}</span>
                  </div>
                  <div className="project-stat-item">
                    <span className="text-muted">Remaining</span>
                    <span
                      className="project-stat-num"
                      style={{ color: u.companyRemaining > 0 ? 'var(--amber)' : 'var(--text-muted)' }}
                    >
                      {u.companyRemaining}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                  <span className="text-muted">
                    Collected: <strong className="text-green">{fmt(dues.landPaid + dues.phasePaid)}</strong>
                  </span>
                  <span className="text-muted">
                    Due: <strong className={dues.totalDue > 0 ? 'text-red' : 'text-green'}>{fmt(dues.totalDue)}</strong>
                  </span>
                </div>

                <div className="project-card-footer">
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => openProjectAtSection(l, 'details')}
                  >
                    <Eye size={13} /> Details
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => openProjectAtSection(l, 'cost')}
                  >
                    <Receipt size={13} /> Cost
                  </button>
                  <button
                    className="btn btn-sm btn-green"
                    onClick={() => openProjectAtSection(l, 'collection')}
                  >
                    <Wallet size={13} /> Collection
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}

      {renderModals()}
    </div>
  );
}
