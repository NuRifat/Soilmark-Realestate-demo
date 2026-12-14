export const MODULES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'lands', label: 'Land Projects' },
  { id: 'shareholders', label: 'Shareholders & Dues' },
  { id: 'phases', label: 'Construction Phases' },
  { id: 'materials', label: 'Materials & Suppliers' },
  { id: 'accounts', label: 'Accounts & Bank' },
  { id: 'crm', label: 'CRM & Leads' },
  { id: 'roles', label: 'Roles & Users' },
  { id: 'activity', label: 'Activity Log' },
];

export const INITIAL_ROLES = [
  {
    id: 'admin',
    name: 'Admin',
    permissions: ['dashboard', 'lands', 'shareholders', 'phases', 'materials', 'accounts', 'crm', 'roles', 'activity'],
  },
  {
    id: 'accountant',
    name: 'Accountant',
    permissions: ['dashboard', 'shareholders', 'phases', 'materials', 'accounts'],
  },
  {
    id: 'site_manager',
    name: 'Site Manager',
    permissions: ['phases', 'materials'],
  },
  {
    id: 'salesman',
    name: 'Salesman',
    permissions: ['lands', 'crm'],
  },
];

export const INITIAL_USERS = [
  { id: 'u1', name: 'Tariq Hasan', email: 'admin@soilmark.com', roleId: 'admin' },
  { id: 'u2', name: 'Nadia Islam', email: 'accounts@soilmark.com', roleId: 'accountant' },
  { id: 'u3', name: 'Kamal Uddin', email: 'site@soilmark.com', roleId: 'site_manager' },
  { id: 'u4', name: 'Rafiq Ahmed', email: 'rafiq@soilmark.com', roleId: 'salesman' },
  { id: 'u5', name: 'Sadia Rahman', email: 'sadia@soilmark.com', roleId: 'salesman' },
];

export const INITIAL_LANDS = [
  {
    id: 'l1',
    name: 'Soilmark Green Valley',
    location: 'Purbachal Sector 12',
    landArea: '10 Katha',
    buildingPlan: 'G+8 Residential (20 Flats)',
    totalShares: 20,
    sharePrice: 500000,
    status: 'Running',
    stage: 2, // 1: Land Sale to Shareholders, 2: Construction, 3: Flat Handover
    startDate: '2026-08-10',
    handoverDate: '2028-06-30',
  },
  {
    id: 'l2',
    name: 'Soilmark Skyview Plot',
    location: 'Bashundhara Block K',
    landArea: '6 Katha',
    buildingPlan: 'G+6 Residential (12 Flats)',
    totalShares: 12,
    sharePrice: 750000,
    status: 'Running',
    stage: 1,
    startDate: '2026-11-05',
    handoverDate: '2028-12-30',
  },
  {
    id: 'l3',
    name: 'Soilmark Lakefront',
    location: 'Uttara Sector 15',
    landArea: '5 Katha',
    buildingPlan: 'G+5 Residential (10 Flats)',
    totalShares: 10,
    sharePrice: 600000,
    status: 'Completed',
    stage: 3,
    startDate: '2025-02-15',
    handoverDate: '2026-09-20',
  },
  {
    id: 'l4',
    name: 'Soilmark Gardenia',
    location: 'Mirpur DOHS',
    landArea: '4.5 Katha',
    buildingPlan: 'G+4 Residential (8 Flats)',
    totalShares: 8,
    sharePrice: 650000,
    status: 'Completed',
    stage: 3,
    startDate: '2024-09-01',
    handoverDate: '2026-03-15',
  },
];

export const INITIAL_SHAREHOLDERS = [
  {
    id: 's1',
    name: 'Mahmudul Haque',
    phone: '01711-223344',
    holdings: [
      { id: 'h1', landId: 'l1', shares: 2, totalPrice: 1000000, paid: 800000, schedule: 'Monthly 100,000' },
      { id: 'h6', landId: 'l3', shares: 2, totalPrice: 1200000, paid: 1200000, schedule: 'Full Paid' },
    ],
  },
  {
    id: 's2',
    name: 'Farhana Yasmin',
    phone: '01812-334455',
    holdings: [
      { id: 'h2', landId: 'l1', shares: 3, totalPrice: 1500000, paid: 1500000, schedule: 'Full Paid' },
      { id: 'h7', landId: 'l3', shares: 4, totalPrice: 2400000, paid: 2400000, schedule: 'Full Paid' },
    ],
  },
  {
    id: 's3',
    name: 'Zahidul Islam',
    phone: '01911-556677',
    holdings: [
      { id: 'h3', landId: 'l1', shares: 1, totalPrice: 500000, paid: 350000, schedule: 'Quarterly 150,000' },
      { id: 'h4', landId: 'l2', shares: 2, totalPrice: 1500000, paid: 1000000, schedule: 'Monthly 250,000' },
    ],
  },
  {
    id: 's4',
    name: 'Nusrat Jahan',
    phone: '01611-778899',
    holdings: [
      { id: 'h5', landId: 'l2', shares: 2, totalPrice: 1500000, paid: 1500000, schedule: 'Full Paid' },
      { id: 'h8', landId: 'l4', shares: 3, totalPrice: 1950000, paid: 1950000, schedule: 'Full Paid' },
    ],
  },
  {
    id: 's5',
    name: 'Rezaul Karim',
    phone: '01722-889900',
    holdings: [
      { id: 'h9', landId: 'l3', shares: 4, totalPrice: 2400000, paid: 2400000, schedule: 'Full Paid' },
      { id: 'h10', landId: 'l4', shares: 5, totalPrice: 3250000, paid: 3250000, schedule: 'Full Paid' },
    ],
  },
];

export const INITIAL_PHASES = [
  {
    id: 'p1',
    landId: 'l1',
    name: 'Phase 1: Foundation & Piling',
    perShareBill: 120000,
    otherExpense: 210000,
    status: 'Billed',
    date: '2026-10-15',
  },
  {
    id: 'p2',
    landId: 'l1',
    name: 'Phase 2: Ground & 1st Slab',
    perShareBill: 150000,
    otherExpense: 85000,
    status: 'Billed',
    date: '2026-11-20',
  },
  {
    id: 'p3',
    landId: 'l2',
    name: 'Phase 1: Boundary & Site Prep',
    perShareBill: 100000,
    otherExpense: 60000,
    status: 'Billed',
    date: '2026-12-01',
  },
  {
    id: 'p4',
    landId: 'l3',
    name: 'Phase 1: Structure & Roof',
    perShareBill: 250000,
    otherExpense: 180000,
    status: 'Completed',
    date: '2025-11-10',
  },
  {
    id: 'p5',
    landId: 'l3',
    name: 'Phase 2: Finishing & Handover',
    perShareBill: 200000,
    otherExpense: 150000,
    status: 'Completed',
    date: '2026-07-15',
  },
  {
    id: 'p6',
    landId: 'l4',
    name: 'Phase 1: Full Construction & Handover',
    perShareBill: 350000,
    otherExpense: 220000,
    status: 'Completed',
    date: '2025-12-20',
  },
];

export const INITIAL_PHASE_PAYMENTS = [
  { id: 'pp1', phaseId: 'p1', shareholderId: 's1', amount: 200000, date: '2026-10-20' },
  { id: 'pp2', phaseId: 'p1', shareholderId: 's2', amount: 360000, date: '2026-10-22' },
  { id: 'pp3', phaseId: 'p1', shareholderId: 's3', amount: 60000, date: '2026-10-25' },
  { id: 'pp4', phaseId: 'p2', shareholderId: 's2', amount: 300000, date: '2026-11-25' },
  { id: 'pp5', phaseId: 'p3', shareholderId: 's4', amount: 200000, date: '2026-12-05' },
  // Completed project l3 payments (fully paid)
  { id: 'pp6', phaseId: 'p4', shareholderId: 's1', amount: 500000, date: '2025-11-20' },
  { id: 'pp7', phaseId: 'p4', shareholderId: 's2', amount: 1000000, date: '2025-11-22' },
  { id: 'pp8', phaseId: 'p4', shareholderId: 's5', amount: 1000000, date: '2025-11-25' },
  { id: 'pp9', phaseId: 'p5', shareholderId: 's1', amount: 400000, date: '2026-07-25' },
  { id: 'pp10', phaseId: 'p5', shareholderId: 's2', amount: 800000, date: '2026-07-28' },
  { id: 'pp11', phaseId: 'p5', shareholderId: 's5', amount: 800000, date: '2026-08-02' },
  // Completed project l4 payments (fully paid)
  { id: 'pp12', phaseId: 'p6', shareholderId: 's4', amount: 1050000, date: '2026-01-10' },
  { id: 'pp13', phaseId: 'p6', shareholderId: 's5', amount: 1750000, date: '2026-01-15' },
];

export const INITIAL_SUPPLIERS = [
  { id: 'sup1', name: 'Bashundhara Cement Ltd', phone: '01700-111222' },
  { id: 'sup2', name: 'BSRM Steel Mills', phone: '01700-333444' },
  { id: 'sup3', name: 'Padma Sand & Stone', phone: '01700-555666' },
];

export const INITIAL_MATERIALS = [
  { id: 'm1', phaseId: 'p1', supplierId: 'sup1', item: 'OPC Cement', qty: 400, unit: 'Bags', unitCost: 550, totalCost: 220000, date: '2026-10-16' },
  { id: 'm2', phaseId: 'p1', supplierId: 'sup2', item: '60G Steel Rod', qty: 4, unit: 'Tons', unitCost: 92000, totalCost: 368000, date: '2026-10-18' },
  { id: 'm3', phaseId: 'p2', supplierId: 'sup1', item: 'PCC Cement', qty: 300, unit: 'Bags', unitCost: 520, totalCost: 156000, date: '2026-11-22' },
  { id: 'm4', phaseId: 'p3', supplierId: 'sup3', item: 'Sylhet Sand & Brick', qty: 20, unit: 'Truck', unitCost: 14000, totalCost: 280000, date: '2026-12-02' },
  { id: 'm5', phaseId: 'p4', supplierId: 'sup2', item: '60G Steel Rod', qty: 22, unit: 'Tons', unitCost: 90000, totalCost: 1980000, date: '2025-11-12' },
  { id: 'm6', phaseId: 'p5', supplierId: 'sup1', item: 'Finishing Cement & Tiles', qty: 2800, unit: 'Bags', unitCost: 550, totalCost: 1540000, date: '2026-07-18' },
  { id: 'm7', phaseId: 'p6', supplierId: 'sup2', item: 'Steel & Cement Package', qty: 25, unit: 'Lots', unitCost: 95000, totalCost: 2375000, date: '2025-12-22' },
];

export const INITIAL_SUPPLIER_PAYMENTS = [
  { id: 'sp1', supplierId: 'sup1', amount: 1800000, date: '2026-10-25', note: 'Cement bills' },
  { id: 'sp2', supplierId: 'sup2', amount: 4500000, date: '2026-10-28', note: 'Steel supply bills' },
  { id: 'sp3', supplierId: 'sup3', amount: 200000, date: '2026-12-06', note: 'Sand & brick payment' },
];

export const INITIAL_BANK_ACCOUNTS = [
  { id: 'b1', name: 'BRAC Bank — Main A/C', number: '1501-2044-8891', balance: 6850000 },
  { id: 'b2', name: 'Dutch-Bangla Bank — Ops', number: '1011-1100-3321', balance: 2420000 },
  { id: 'b3', name: 'Petty Cash', number: 'CASH-01', balance: 185000 },
];

export const INITIAL_TRANSACTIONS = [
  { id: 't1', accountId: 'b1', type: 'Credit', category: 'Share Payment', description: 'Farhana Yasmin — Phase 1', amount: 360000, date: '2026-10-22' },
  { id: 't2', accountId: 'b1', type: 'Debit', category: 'Supplier Payment', description: 'Bashundhara Cement Ltd', amount: 300000, date: '2026-10-25' },
  { id: 't3', accountId: 'b2', type: 'Debit', category: 'Supplier Payment', description: 'BSRM Steel Mills', amount: 250000, date: '2026-10-28' },
  { id: 't4', accountId: 'b1', type: 'Credit', category: 'Phase Payment', description: 'Farhana Yasmin — Phase 2', amount: 300000, date: '2026-11-25' },
  { id: 't5', accountId: 'b1', type: 'Credit', category: 'Phase Payment', description: 'Nusrat Jahan — Phase 1', amount: 200000, date: '2026-12-05' },
  { id: 't6', accountId: 'b2', type: 'Debit', category: 'Supplier Payment', description: 'Padma Sand & Stone', amount: 200000, date: '2026-12-06' },
];

export const INITIAL_LEADS = [
  { id: 'ld1', name: 'Ariful Islam', phone: '01755-102030', landId: 'l1', sharesInterested: 2, stage: 'Negotiating', ownerId: 'u4', note: 'Wants corner share' },
  { id: 'ld2', name: 'Tanvir Hossain', phone: '01855-405060', landId: 'l2', sharesInterested: 1, stage: 'Site Visit', ownerId: 'u4', note: 'Visit scheduled Friday' },
  { id: 'ld3', name: 'Mehedi Hasan', phone: '01955-708090', landId: 'l1', sharesInterested: 1, stage: 'New', ownerId: 'u4', note: 'Called from Facebook ad' },
  { id: 'ld4', name: 'Shaila Parvin', phone: '01655-112233', landId: 'l2', sharesInterested: 2, stage: 'Contacted', ownerId: 'u5', note: 'Requested brochure' },
  { id: 'ld5', name: 'Kamrul Hasan', phone: '01766-998877', landId: 'l1', sharesInterested: 3, stage: 'Won', ownerId: 'u5', note: 'Booked 3 shares' },
];

export const INITIAL_ACTIVITY_LOG = [
  { id: 'a1', time: '2026-12-06 11:20', user: 'Nadia Islam', role: 'Accountant', action: 'Supplier Payment', details: 'Paid 200,000 to Padma Sand & Stone' },
  { id: 'a2', time: '2026-12-05 15:40', user: 'Nadia Islam', role: 'Accountant', action: 'Phase Payment', details: 'Collected 200,000 from Nusrat Jahan' },
  { id: 'a3', time: '2026-12-01 10:05', user: 'Tariq Hasan', role: 'Admin', action: 'Phase Billed', details: 'Billed Phase 1: Boundary & Site Prep (100,000/share)' },
  { id: 'a4', time: '2026-09-20 16:00', user: 'Tariq Hasan', role: 'Admin', action: 'Project Completed', details: 'Soilmark Lakefront flats handed over to shareholders' },
];
