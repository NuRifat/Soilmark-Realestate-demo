export const MODULES = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'lands', label: 'Land Projects' },
  { id: 'shareholders', label: 'Shareholders & Dues' },
  { id: 'phases', label: 'Construction Phases' },
  { id: 'materials', label: 'Materials & Suppliers' },
  { id: 'accounts', label: 'Accounts & Bank' },
  { id: 'sales', label: 'Sales & Incentives' },
  { id: 'crm', label: 'CRM & Leads' },
  { id: 'roles', label: 'Roles & Users' },
  { id: 'activity', label: 'Activity Log' },
];

export const INITIAL_ROLES = [
  {
    id: 'admin',
    name: 'Admin',
    permissions: ['dashboard', 'lands', 'shareholders', 'phases', 'materials', 'accounts', 'sales', 'crm', 'roles', 'activity'],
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
    permissions: ['lands', 'sales', 'crm'],
  },
];

export const INITIAL_USERS = [
  { id: 'u1', name: 'Tariq Hasan', email: 'admin@soilmark.com', roleId: 'admin' },
  { id: 'u2', name: 'Nadia Islam', email: 'accounts@soilmark.com', roleId: 'accountant' },
  { id: 'u3', name: 'Kamal Uddin', email: 'site@soilmark.com', roleId: 'site_manager' },
  { id: 'u4', name: 'Rafiq Ahmed', email: 'rafiq@soilmark.com', roleId: 'salesman' },
  { id: 'u5', name: 'Sadia Rahman', email: 'sadia@soilmark.com', roleId: 'salesman' },
  { id: 'u6', name: 'Tanvir Mahmud', email: 'tanvir@soilmark.com', roleId: 'salesman' },
];

export const INITIAL_LANDS = [
  {
    id: 'l1',
    name: 'Soilmark Green Valley',
    location: 'Purbachal Sector 12',
    landArea: '10 Katha',
    buildingPlan: '5 Floors · 20 Flats',
    floors: 5,
    unitsPerFloor: 4,
    totalShares: 20,
    sharePrice: 500000,
    flatSellPrice: 4800000,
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
    buildingPlan: '4 Floors · 12 Flats',
    floors: 4,
    unitsPerFloor: 3,
    totalShares: 12,
    sharePrice: 750000,
    flatSellPrice: 6200000,
    status: 'Running',
    stage: 1,
    startDate: '2026-11-05',
    handoverDate: '2028-12-30',
  },
  {
    id: 'l5',
    name: 'Soilmark Horizon',
    location: 'Aftabnagar Block F',
    landArea: '7 Katha',
    buildingPlan: '4 Floors · 16 Flats',
    floors: 4,
    unitsPerFloor: 4,
    totalShares: 16,
    sharePrice: 550000,
    flatSellPrice: 5200000,
    status: 'Running',
    stage: 2,
    startDate: '2026-05-15',
    handoverDate: '2028-03-30',
  },
  {
    id: 'l3',
    name: 'Soilmark Lakefront',
    location: 'Uttara Sector 15',
    landArea: '5 Katha',
    buildingPlan: '5 Floors · 10 Flats',
    floors: 5,
    unitsPerFloor: 2,
    totalShares: 10,
    sharePrice: 600000,
    flatSellPrice: 5800000,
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
    buildingPlan: '4 Floors · 8 Flats',
    floors: 4,
    unitsPerFloor: 2,
    totalShares: 8,
    sharePrice: 650000,
    flatSellPrice: 6000000,
    status: 'Completed',
    stage: 3,
    startDate: '2024-09-01',
    handoverDate: '2026-03-15',
  },
  {
    id: 'l6',
    name: 'Soilmark Crescent',
    location: 'Mohammadpur Bosila',
    landArea: '6 Katha',
    buildingPlan: '4 Floors · 12 Flats',
    floors: 4,
    unitsPerFloor: 3,
    totalShares: 12,
    sharePrice: 450000,
    flatSellPrice: 4200000,
    status: 'Completed',
    stage: 3,
    startDate: '2024-05-10',
    handoverDate: '2026-01-20',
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
      { id: 'h7', landId: 'l3', shares: 2, totalPrice: 1200000, paid: 1200000, schedule: 'Full Paid' },
    ],
  },
  {
    id: 's3',
    name: 'Zahidul Islam',
    phone: '01911-556677',
    holdings: [
      { id: 'h3', landId: 'l1', shares: 2, totalPrice: 1000000, paid: 750000, schedule: 'Quarterly 150,000' },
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
      { id: 'h9', landId: 'l3', shares: 2, totalPrice: 1200000, paid: 1200000, schedule: 'Full Paid' },
      { id: 'h10', landId: 'l4', shares: 2, totalPrice: 1300000, paid: 1300000, schedule: 'Full Paid' },
    ],
  },
  {
    id: 's6',
    name: 'Anisur Rahman',
    phone: '01733-445566',
    holdings: [
      { id: 'h11', landId: 'l1', shares: 3, totalPrice: 1500000, paid: 1200000, schedule: 'Monthly 150,000' },
      { id: 'h12', landId: 'l5', shares: 4, totalPrice: 2200000, paid: 1800000, schedule: 'Monthly 200,000' },
    ],
  },
  {
    id: 's7',
    name: 'Taslima Akter',
    phone: '01844-667788',
    holdings: [
      { id: 'h13', landId: 'l5', shares: 3, totalPrice: 1650000, paid: 1650000, schedule: 'Full Paid' },
      { id: 'h14', landId: 'l6', shares: 4, totalPrice: 1800000, paid: 1800000, schedule: 'Full Paid' },
    ],
  },
  {
    id: 's8',
    name: 'Shafiqul Alam',
    phone: '01922-334411',
    holdings: [
      { id: 'h15', landId: 'l6', shares: 3, totalPrice: 1350000, paid: 1350000, schedule: 'Full Paid' },
      { id: 'h16', landId: 'l2', shares: 2, totalPrice: 1500000, paid: 900000, schedule: 'Monthly 200,000' },
    ],
  },
];

// Company-owned remaining flats sold after completion (or pre-booked from company quota)
export const INITIAL_COMPANY_FLAT_SALES = [
  {
    id: 'cf1',
    landId: 'l3',
    unitCode: '4A',
    buyerName: 'Dr. Ashraful Alam',
    buyerPhone: '01715-908070',
    price: 5800000,
    paid: 5800000,
    salesmanId: 'u4',
    date: '2026-10-05',
  },
  {
    id: 'cf2',
    landId: 'l3',
    unitCode: '5B',
    buyerName: 'Mst. Nasrin Sultana',
    buyerPhone: '01819-304050',
    price: 5900000,
    paid: 4500000,
    salesmanId: 'u5',
    date: '2026-11-12',
  },
  {
    id: 'cf3',
    landId: 'l4',
    unitCode: '3B',
    buyerName: 'Engr. Kabir Hossain',
    buyerPhone: '01912-607080',
    price: 6000000,
    paid: 6000000,
    salesmanId: 'u4',
    date: '2026-04-18',
  },
  {
    id: 'cf4',
    landId: 'l6',
    unitCode: '4A',
    buyerName: 'Faisal Ahmed',
    buyerPhone: '01788-112200',
    price: 4200000,
    paid: 4200000,
    salesmanId: 'u6',
    date: '2026-03-10',
  },
  {
    id: 'cf5',
    landId: 'l6',
    unitCode: '4C',
    buyerName: 'Sabina Yasmin',
    buyerPhone: '01677-334422',
    price: 4200000,
    paid: 3500000,
    salesmanId: 'u5',
    date: '2026-05-22',
  },
];

export const INITIAL_SALES_TARGETS = [
  {
    id: 'st1',
    salesmanId: 'u4',
    targetUnits: 5,
    targetAmount: 20000000,
    incentivePerUnit: 50000,
    paidIncentive: 50000,
  },
  {
    id: 'st2',
    salesmanId: 'u5',
    targetUnits: 4,
    targetAmount: 16000000,
    incentivePerUnit: 50000,
    paidIncentive: 50000,
  },
  {
    id: 'st3',
    salesmanId: 'u6',
    targetUnits: 4,
    targetAmount: 15000000,
    incentivePerUnit: 45000,
    paidIncentive: 0,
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
    id: 'p7',
    landId: 'l5',
    name: 'Phase 1: Piling & Foundation',
    perShareBill: 140000,
    otherExpense: 180000,
    status: 'Billed',
    date: '2026-09-10',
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
  {
    id: 'p8',
    landId: 'l6',
    name: 'Phase 1: Structure & Finishing',
    perShareBill: 280000,
    otherExpense: 190000,
    status: 'Completed',
    date: '2025-10-05',
  },
];

export const INITIAL_PHASE_PAYMENTS = [
  { id: 'pp1', phaseId: 'p1', shareholderId: 's1', amount: 200000, date: '2026-10-20' },
  { id: 'pp2', phaseId: 'p1', shareholderId: 's2', amount: 360000, date: '2026-10-22' },
  { id: 'pp3', phaseId: 'p1', shareholderId: 's3', amount: 120000, date: '2026-10-25' },
  { id: 'pp14', phaseId: 'p1', shareholderId: 's6', amount: 300000, date: '2026-10-28' },
  { id: 'pp4', phaseId: 'p2', shareholderId: 's2', amount: 300000, date: '2026-11-25' },
  { id: 'pp5', phaseId: 'p3', shareholderId: 's4', amount: 200000, date: '2026-12-05' },
  { id: 'pp15', phaseId: 'p7', shareholderId: 's6', amount: 400000, date: '2026-09-20' },
  { id: 'pp16', phaseId: 'p7', shareholderId: 's7', amount: 420000, date: '2026-09-25' },
  // Completed l3 payments
  { id: 'pp6', phaseId: 'p4', shareholderId: 's1', amount: 500000, date: '2025-11-20' },
  { id: 'pp7', phaseId: 'p4', shareholderId: 's2', amount: 500000, date: '2025-11-22' },
  { id: 'pp8', phaseId: 'p4', shareholderId: 's5', amount: 500000, date: '2025-11-25' },
  { id: 'pp9', phaseId: 'p5', shareholderId: 's1', amount: 400000, date: '2026-07-25' },
  { id: 'pp10', phaseId: 'p5', shareholderId: 's2', amount: 400000, date: '2026-07-28' },
  { id: 'pp11', phaseId: 'p5', shareholderId: 's5', amount: 400000, date: '2026-08-02' },
  // Completed l4 payments
  { id: 'pp12', phaseId: 'p6', shareholderId: 's4', amount: 1050000, date: '2026-01-10' },
  { id: 'pp13', phaseId: 'p6', shareholderId: 's5', amount: 700000, date: '2026-01-15' },
  // Completed l6 payments
  { id: 'pp17', phaseId: 'p8', shareholderId: 's7', amount: 1120000, date: '2025-10-15' },
  { id: 'pp18', phaseId: 'p8', shareholderId: 's8', amount: 840000, date: '2025-10-18' },
];

export const INITIAL_SUPPLIERS = [
  { id: 'sup1', name: 'Bashundhara Cement Ltd', phone: '01700-111222' },
  { id: 'sup2', name: 'BSRM Steel Mills', phone: '01700-333444' },
  { id: 'sup3', name: 'Padma Sand & Stone', phone: '01700-555666' },
  { id: 'sup4', name: 'Mirpur Bricks & Tiles', phone: '01700-777888' },
];

export const INITIAL_MATERIALS = [
  { id: 'm1', phaseId: 'p1', supplierId: 'sup1', item: 'OPC Cement', qty: 400, unit: 'Bags', unitCost: 550, totalCost: 220000, date: '2026-10-16' },
  { id: 'm2', phaseId: 'p1', supplierId: 'sup2', item: '60G Steel Rod', qty: 6, unit: 'Tons', unitCost: 92000, totalCost: 552000, date: '2026-10-18' },
  { id: 'm3', phaseId: 'p2', supplierId: 'sup1', item: 'PCC Cement', qty: 300, unit: 'Bags', unitCost: 520, totalCost: 156000, date: '2026-11-22' },
  { id: 'm4', phaseId: 'p3', supplierId: 'sup3', item: 'Sylhet Sand & Brick', qty: 20, unit: 'Truck', unitCost: 14000, totalCost: 280000, date: '2026-12-02' },
  { id: 'm8', phaseId: 'p7', supplierId: 'sup2', item: 'Piling Steel Rod', qty: 5, unit: 'Tons', unitCost: 92000, totalCost: 460000, date: '2026-09-14' },
  { id: 'm9', phaseId: 'p7', supplierId: 'sup1', item: 'OPC Cement', qty: 350, unit: 'Bags', unitCost: 540, totalCost: 189000, date: '2026-09-16' },
  { id: 'm5', phaseId: 'p4', supplierId: 'sup2', item: '60G Steel Rod', qty: 14, unit: 'Tons', unitCost: 90000, totalCost: 1260000, date: '2025-11-12' },
  { id: 'm6', phaseId: 'p5', supplierId: 'sup4', item: 'Finishing Tiles & Paint', qty: 1800, unit: 'Sqft', unitCost: 550, totalCost: 990000, date: '2026-07-18' },
  { id: 'm7', phaseId: 'p6', supplierId: 'sup2', item: 'Steel & Cement Package', qty: 15, unit: 'Lots', unitCost: 95000, totalCost: 1425000, date: '2025-12-22' },
  { id: 'm10', phaseId: 'p8', supplierId: 'sup4', item: '1st Class Bricks', qty: 40000, unit: 'Pcs', unitCost: 14, totalCost: 560000, date: '2025-10-08' },
];

export const INITIAL_SUPPLIER_PAYMENTS = [
  { id: 'sp1', supplierId: 'sup1', amount: 450000, date: '2026-10-25', note: 'Cement bills' },
  { id: 'sp2', supplierId: 'sup2', amount: 3100000, date: '2026-10-28', note: 'Steel supply bills' },
  { id: 'sp3', supplierId: 'sup3', amount: 200000, date: '2026-12-06', note: 'Sand & brick payment' },
  { id: 'sp4', supplierId: 'sup4', amount: 1200000, date: '2026-08-05', note: 'Bricks & tiles partial' },
];

export const INITIAL_BANK_ACCOUNTS = [
  { id: 'b1', name: 'BRAC Bank — Main A/C', number: '1501-2044-8891', balance: 12450000 },
  { id: 'b2', name: 'Dutch-Bangla Bank — Ops', number: '1011-1100-3321', balance: 3680000 },
  { id: 'b3', name: 'Petty Cash', number: 'CASH-01', balance: 245000 },
];

export const INITIAL_TRANSACTIONS = [
  { id: 't1', accountId: 'b1', type: 'Credit', category: 'Company Flat Sale', description: 'Mst. Nasrin Sultana — Lakefront 5B', amount: 4500000, date: '2026-11-12' },
  { id: 't2', accountId: 'b1', type: 'Credit', category: 'Share Payment', description: 'Farhana Yasmin — Phase 2', amount: 300000, date: '2026-11-25' },
  { id: 't3', accountId: 'b1', type: 'Credit', category: 'Phase Payment', description: 'Nusrat Jahan — Skyview Phase 1', amount: 200000, date: '2026-12-05' },
  { id: 't4', accountId: 'b2', type: 'Debit', category: 'Supplier Payment', description: 'Padma Sand & Stone', amount: 200000, date: '2026-12-06' },
  { id: 't5', accountId: 'b1', type: 'Credit', category: 'Company Flat Sale', description: 'Dr. Ashraful Alam — Lakefront 4A', amount: 5800000, date: '2026-10-05' },
  { id: 't6', accountId: 'b2', type: 'Debit', category: 'Supplier Payment', description: 'BSRM Steel Mills', amount: 250000, date: '2026-10-28' },
  { id: 't7', accountId: 'b1', type: 'Debit', category: 'Supplier Payment', description: 'Bashundhara Cement Ltd', amount: 300000, date: '2026-10-25' },
  { id: 't8', accountId: 'b3', type: 'Debit', category: 'Incentive Payout', description: 'Rafiq Ahmed — Flat Sale Incentive', amount: 50000, date: '2026-10-12' },
];

export const INITIAL_LEADS = [
  { id: 'ld1', name: 'Ariful Islam', phone: '01755-102030', landId: 'l1', sharesInterested: 2, stage: 'Negotiating', ownerId: 'u4', note: 'Wants 3rd floor corner flat' },
  { id: 'ld2', name: 'Tanvir Hossain', phone: '01855-405060', landId: 'l2', sharesInterested: 1, stage: 'Site Visit', ownerId: 'u4', note: 'Visit scheduled Friday' },
  { id: 'ld3', name: 'Mehedi Hasan', phone: '01955-708090', landId: 'l3', sharesInterested: 1, stage: 'New', ownerId: 'u4', note: 'Asking for Lakefront remaining flat' },
  { id: 'ld4', name: 'Shaila Parvin', phone: '01655-112233', landId: 'l2', sharesInterested: 2, stage: 'Contacted', ownerId: 'u5', note: 'Requested brochure' },
  { id: 'ld5', name: 'Kamrul Hasan', phone: '01766-998877', landId: 'l1', sharesInterested: 3, stage: 'Won', ownerId: 'u5', note: 'Booked 3 shares' },
  { id: 'ld6', name: 'Mizanur Rahman', phone: '01711-998811', landId: 'l5', sharesInterested: 2, stage: 'Site Visit', ownerId: 'u6', note: 'Interested in Horizon 2nd floor' },
  { id: 'ld7', name: 'Nayeem Chowdhury', phone: '01822-334499', landId: 'l4', sharesInterested: 1, stage: 'Negotiating', ownerId: 'u6', note: 'Asking for Gardenia ready flat' },
  { id: 'ld8', name: 'Roksana Begum', phone: '01911-220033', landId: 'l6', sharesInterested: 1, stage: 'Lost', ownerId: 'u4', note: 'Budget mismatch' },
];

export const INITIAL_ACTIVITY_LOG = [
  { id: 'a1', time: '2026-12-06 11:20', user: 'Nadia Islam', role: 'Accountant', action: 'Supplier Payment', details: 'Paid 200,000 to Padma Sand & Stone' },
  { id: 'a2', time: '2026-12-05 15:40', user: 'Nadia Islam', role: 'Accountant', action: 'Phase Payment', details: 'Collected 200,000 from Nusrat Jahan' },
  { id: 'a3', time: '2026-12-01 10:05', user: 'Tariq Hasan', role: 'Admin', action: 'Phase Billed', details: 'Billed Phase 1: Boundary & Site Prep (100,000/share)' },
  { id: 'a4', time: '2026-11-12 14:30', user: 'Sadia Rahman', role: 'Salesman', action: 'Company Flat Sold', details: 'Sold Lakefront Flat 5B to Mst. Nasrin Sultana' },
  { id: 'a5', time: '2026-10-05 12:15', user: 'Rafiq Ahmed', role: 'Salesman', action: 'Company Flat Sold', details: 'Sold Lakefront Flat 4A to Dr. Ashraful Alam' },
  { id: 'a6', time: '2026-09-20 16:00', user: 'Tariq Hasan', role: 'Admin', action: 'Project Completed', details: 'Soilmark Lakefront flats handed over to shareholders' },
];
