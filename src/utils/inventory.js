import { todayStr } from './calculations';

export function layout(land) {
  const floors = land.floors || Number(land.buildingPlan?.match(/G\+(\d+)/)?.[1]) || Math.ceil(land.totalShares / 2);
  const flats = [];
  for (let floor = 1; floor <= floors; floor++) {
    const count = Math.floor(land.totalShares / floors) + Number(floor <= land.totalShares % floors);
    for (let i = 0; i < count; i++) {
      const suffix = i < 26 ? String.fromCharCode(65 + i) : `-${i + 1}`;
      flats.push({ floor, id: `${floor}${suffix}` });
    }
  }
  return flats;
}

export function inventory(land, shareholders) {
  const owners = new Map();
  for (const person of shareholders) {
    for (const holding of person.holdings) {
      if (holding.landId !== land.id) continue;
      for (const id of holding.units) owners.set(id, person.name);
    }
  }
  return layout(land).map(flat => ({ ...flat, owner: owners.get(flat.id), delivered: land.handovers[flat.id] }));
}

// Upgrade saved demos once. Persist each allocation so later sales cannot move an existing buyer.
export function prepareDemo(state) {
  if (state.salesPlans) return state;
  const today = todayStr();
  const tower = {
    id: 'tower', name: 'Soilmark Heights', location: 'Banani, Dhaka', landArea: '8 Katha',
    floors: 10, buildingPlan: 'G+10 Residential (20 Flats)', totalShares: 20, sharePrice: 800000,
    stage: 3, status: 'Running', startDate: '2023-05-01', handoverDate: '2027-01-31', handovers: {},
  };
  const lands = [tower, ...state.lands.map(l => ({ ...l, handovers: {} }))];
  const available = new Map(lands.map(l => [l.id, layout(l)]));
  const shareholders = state.shareholders.map(s => ({ ...s, holdings: s.holdings.map(h => {
    const units = available.get(h.landId).splice(0, h.shares).map(f => f.id);
    const land = lands.find(l => l.id === h.landId);
    if (land.status === 'Completed') {
      for (const unit of units) land.handovers[unit] = land.handoverDate || 'Recorded';
    }
    return { ...h, units };
  }) }));
  const buyers = [
    ['Arif Chowdhury', 'u4', ['1A','1B','2A']], ['Samira Khan', 'u5', ['2B','3A','3B']],
    ['Tanvir Alam', 'u4', ['4A','4B','5A']], ['Ishrat Jahan', 'u5', ['6A','6B']],
    ['Faisal Karim', 'u4', ['8A','8B','9A','9B']], ['Nabila Akter', 'u5', ['10A','10B']],
  ];
  buyers.forEach(([name, sellerId, units], i) => {
    const totalPrice = units.length * tower.sharePrice;
    if (i < 4) for (const unit of units) tower.handovers[unit] = today;
    shareholders.push({ id: `tower-s${i}`, name, phone: `01700-11223${i}`, holdings: [{
      id: `tower-h${i}`, landId: tower.id, shares: units.length, units, sellerId, soldOn: today,
      totalPrice, paid: totalPrice, schedule: 'Full Paid',
    }] });
  });
  return { ...state, lands, shareholders,
    roles: state.roles.map(role => {
      const extra = role.id === 'admin' ? ['sales','flats'] : role.id === 'salesman' ? ['sales'] : [];
      return { ...role, permissions: [...new Set([...role.permissions, ...extra])] };
    }),
    salesPlans: { [today.slice(0, 7)]: { u4: { target: 10, rate: 5000 }, u5: { target: 9, rate: 5500 } } },
  };
}
