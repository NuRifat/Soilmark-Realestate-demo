export const fmt = (n) => {
  const num = Number(n) || 0;
  return '৳ ' + num.toLocaleString('en-US');
};

export const todayStr = () => new Date().toISOString().slice(0, 10);

export const nowTimeStr = () => {
  const d = new Date();
  return d.toISOString().slice(0, 10) + ' ' + d.toTimeString().slice(0, 5);
};

export function getLandSoldShares(landId, shareholders) {
  let sold = 0;
  for (const sh of shareholders) {
    for (const h of sh.holdings) {
      if (h.landId === landId) sold += Number(h.shares) || 0;
    }
  }
  return sold;
}

export function getShareholderSummary(sh, phases, phasePayments) {
  const totalShares = sh.holdings.reduce((s, h) => s + Number(h.shares), 0);
  const landTotal = sh.holdings.reduce((s, h) => s + Number(h.totalPrice), 0);
  const landPaid = sh.holdings.reduce((s, h) => s + Number(h.paid), 0);
  const landDue = Math.max(0, landTotal - landPaid);

  let phaseBilled = 0;
  const phaseBreakdown = [];

  for (const ph of phases) {
    const sharesInLand = sh.holdings
      .filter((h) => h.landId === ph.landId)
      .reduce((s, h) => s + Number(h.shares), 0);
    if (sharesInLand > 0) {
      const bill = sharesInLand * Number(ph.perShareBill);
      const paid = phasePayments
        .filter((p) => p.phaseId === ph.id && p.shareholderId === sh.id)
        .reduce((s, p) => s + Number(p.amount), 0);
      const due = Math.max(0, bill - paid);
      phaseBilled += bill;
      phaseBreakdown.push({ phaseId: ph.id, phaseName: ph.name, bill, paid, due });
    }
  }

  const phasePaid = phaseBreakdown.reduce((s, p) => s + p.paid, 0);
  const phaseDue = Math.max(0, phaseBilled - phasePaid);
  const totalDue = landDue + phaseDue;

  return {
    totalShares,
    landTotal,
    landPaid,
    landDue,
    phaseBilled,
    phasePaid,
    phaseDue,
    totalDue,
    phaseBreakdown,
  };
}

export function getPhaseFinancials(phase, shareholders, phasePayments, materials) {
  let totalSharesInLand = 0;
  for (const sh of shareholders) {
    for (const h of sh.holdings) {
      if (h.landId === phase.landId) totalSharesInLand += Number(h.shares);
    }
  }

  const totalBilled = totalSharesInLand * Number(phase.perShareBill);
  const totalCollected = phasePayments
    .filter((p) => p.phaseId === phase.id)
    .reduce((s, p) => s + Number(p.amount), 0);
  const receivableDue = Math.max(0, totalBilled - totalCollected);

  const materialCost = materials
    .filter((m) => m.phaseId === phase.id)
    .reduce((s, m) => s + Number(m.totalCost), 0);
  const otherExpense = Number(phase.otherExpense) || 0;
  const actualCost = materialCost + otherExpense;

  // Any extra cost paid by company beyond collected phase amount = Company Loss / Extra Expense
  const companyLoss = Math.max(0, actualCost - totalCollected);

  return {
    totalSharesInLand,
    totalBilled,
    totalCollected,
    receivableDue,
    materialCost,
    otherExpense,
    actualCost,
    companyLoss,
  };
}

export function getSupplierLedger(supplier, materials, supplierPayments) {
  const billed = materials
    .filter((m) => m.supplierId === supplier.id)
    .reduce((s, m) => s + Number(m.totalCost), 0);
  const paid = supplierPayments
    .filter((p) => p.supplierId === supplier.id)
    .reduce((s, p) => s + Number(p.amount), 0);
  const payable = Math.max(0, billed - paid);
  return { billed, paid, payable };
}

export function getProjectDues(land, shareholders, phases, phasePayments) {
  let landBilled = 0;
  let landPaid = 0;
  let sharesSold = 0;

  for (const sh of shareholders) {
    for (const h of sh.holdings) {
      if (h.landId === land.id) {
        sharesSold += Number(h.shares) || 0;
        landBilled += Number(h.totalPrice) || 0;
        landPaid += Number(h.paid) || 0;
      }
    }
  }
  const landDue = Math.max(0, landBilled - landPaid);

  const projectPhases = phases.filter((p) => p.landId === land.id);
  let phaseBilled = 0;
  let phasePaid = 0;

  for (const ph of projectPhases) {
    phaseBilled += sharesSold * (Number(ph.perShareBill) || 0);
    phasePaid += phasePayments
      .filter((p) => p.phaseId === ph.id)
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
  }
  const phaseDue = Math.max(0, phaseBilled - phasePaid);

  return {
    sharesSold,
    landBilled,
    landPaid,
    landDue,
    phaseBilled,
    phasePaid,
    phaseDue,
    totalDue: landDue + phaseDue,
  };
}
