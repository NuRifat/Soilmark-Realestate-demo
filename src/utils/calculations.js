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

export function getProjectUnitBreakdown(land, shareholders, companyFlatSales) {
  const totalUnits = Number(land.totalShares) || 0;
  const shareholderBooked = getLandSoldShares(land.id, shareholders);
  const companySales = companyFlatSales.filter((c) => c.landId === land.id);
  const companySold = companySales.length;
  const companyRemaining = Math.max(0, totalUnits - shareholderBooked - companySold);

  return {
    totalUnits,
    shareholderBooked,
    companyOwnedTotal: Math.max(0, totalUnits - shareholderBooked),
    companySold,
    companyRemaining,
    companySales,
  };
}

/**
 * Generates floor-by-floor unit slots (top floor down to 1st floor)
 * assigning Shareholder bookings first, then Company flat sales, then Available (Company Owned).
 */
export function buildFloorGrid(land, shareholders, companyFlatSales) {
  const floors = Number(land.floors) || Math.max(1, Math.ceil((land.totalShares || 8) / 4));
  const unitsPerFloor = Number(land.unitsPerFloor) || Math.max(1, Math.ceil((land.totalShares || 8) / floors));
  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

  // Collect shareholder unit labels
  const shareholderUnits = [];
  for (const sh of shareholders) {
    for (const h of sh.holdings) {
      if (h.landId === land.id) {
        for (let i = 0; i < (Number(h.shares) || 0); i++) {
          shareholderUnits.push({ owner: sh.name, type: 'shareholder' });
        }
      }
    }
  }

  const companySalesByCode = {};
  const extraCompanySales = [];
  for (const cs of companyFlatSales.filter((c) => c.landId === land.id)) {
    if (cs.unitCode) {
      companySalesByCode[cs.unitCode] = cs;
    } else {
      extraCompanySales.push(cs);
    }
  }

  // First generate all unit codes bottom-up to assign shareholder units sequentially,
  // skipping any unitCode explicitly bought from company
  const allCodesBottomUp = [];
  for (let f = 1; f <= floors; f++) {
    for (let u = 0; u < unitsPerFloor; u++) {
      if (allCodesBottomUp.length < land.totalShares) {
        allCodesBottomUp.push({ floor: f, code: `${f}${letters[u] || u + 1}` });
      }
    }
  }

  const slotMap = {};
  let shIdx = 0;
  let extraCsIdx = 0;

  for (const item of allCodesBottomUp) {
    if (companySalesByCode[item.code]) {
      const cs = companySalesByCode[item.code];
      slotMap[item.code] = {
        code: item.code,
        status: 'company-sold',
        label: 'Company Sold',
        owner: cs.buyerName,
      };
    } else if (shIdx < shareholderUnits.length) {
      slotMap[item.code] = {
        code: item.code,
        status: 'shareholder',
        label: 'Shareholder',
        owner: shareholderUnits[shIdx].owner,
      };
      shIdx++;
    } else if (extraCsIdx < extraCompanySales.length) {
      const cs = extraCompanySales[extraCsIdx];
      slotMap[item.code] = {
        code: item.code,
        status: 'company-sold',
        label: 'Company Sold',
        owner: cs.buyerName,
      };
      extraCsIdx++;
    } else {
      slotMap[item.code] = {
        code: item.code,
        status: 'available',
        label: 'Company Owned',
        owner: 'Available',
      };
    }
  }

  // Return top-floor-first for building visualization
  const rows = [];
  for (let f = floors; f >= 1; f--) {
    const units = [];
    for (let u = 0; u < unitsPerFloor; u++) {
      const code = `${f}${letters[u] || u + 1}`;
      if (slotMap[code]) units.push(slotMap[code]);
    }
    if (units.length > 0) rows.push({ floor: f, units });
  }
  return rows;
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
  const estimatedCost = Number(phase.estimatedCost) || actualCost;
  const estimateVariance = actualCost - estimatedCost; // > 0 = Over Estimate (Red), <= 0 = Saved (Green)
  const companyLoss = Math.max(0, actualCost - totalCollected);

  return {
    totalSharesInLand,
    totalBilled,
    totalCollected,
    receivableDue,
    materialCost,
    otherExpense,
    actualCost,
    estimatedCost,
    estimateVariance,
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
