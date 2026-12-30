export const LEVELS = [6, 5, 4, 3, 2, 1]; // Top (Level 6) down to Level 1
export const BAYS = ['A', 'B', 'C'];

export const VEHICLE_TYPES = {
  hatchback: {
    id: 'hatchback',
    label: 'Hatchback',
    heightM: 1.52,
    lengthM: 3.99,
    maxWeightKg: 1180,
    baseFee: 40,
    hourlyRate: 25,
    color: 'text-emerald-300',
  },
  sedan: {
    id: 'sedan',
    label: 'Sedan',
    heightM: 1.48,
    lengthM: 4.58,
    maxWeightKg: 1520,
    baseFee: 50,
    hourlyRate: 30,
    color: 'text-sky-300',
  },
  suv: {
    id: 'suv',
    label: 'SUV / MPV',
    heightM: 1.85,
    lengthM: 4.72,
    maxWeightKg: 2150,
    baseFee: 70,
    hourlyRate: 45,
    color: 'text-amber-300',
  },
  ev: {
    id: 'ev',
    label: 'Electric (EV)',
    heightM: 1.62,
    lengthM: 4.45,
    maxWeightKg: 1880,
    baseFee: 50,
    hourlyRate: 35,
    evChargeRate: 40,
    color: 'text-cyan-300',
  },
};

export const SAMPLE_PLATES = [
  { plate: 'TN-11-XY-4455', type: 'sedan', owner: 'Karthik R.' },
  { plate: 'TN-22-MN-9087', type: 'hatchback', owner: 'Priya M.' },
  { plate: 'TN-01-EV-9044', type: 'ev', owner: 'Ananya S.' },
  { plate: 'KA-05-MH-7712', type: 'suv', owner: 'Vikram D.' },
];

export function createInitialSlots() {
  const now = Date.now();
  const seeded = {
    'L1-A': {
      status: 'occupied',
      vehicle: {
        plate: 'TN-09-CX-2045',
        type: 'suv',
        owner: 'Arjun K.',
        heightM: 1.85,
        lengthM: 4.72,
        weightKg: 2150,
        entryTime: now - 1000 * 60 * 95,
      },
    },
    'L1-C': {
      status: 'occupied',
      vehicle: {
        plate: 'TN-01-EV-7721',
        type: 'ev',
        owner: 'Meera N.',
        heightM: 1.62,
        lengthM: 4.45,
        weightKg: 1880,
        entryTime: now - 1000 * 60 * 48,
      },
    },
    'L2-B': {
      status: 'occupied',
      vehicle: {
        plate: 'TN-22-BT-8810',
        type: 'sedan',
        owner: 'Sanjay P.',
        heightM: 1.48,
        lengthM: 4.58,
        weightKg: 1520,
        entryTime: now - 1000 * 60 * 140,
      },
    },
    'L3-A': {
      status: 'reserved',
      reservation: {
        plate: 'TN-07-ZZ-5501',
        type: 'hatchback',
        owner: 'Deepak V.',
        window: '10:30 PM – 11:30 PM',
      },
    },
    'L4-B': {
      status: 'occupied',
      vehicle: {
        plate: 'KA-03-MN-3319',
        type: 'hatchback',
        owner: 'Rohan S.',
        heightM: 1.52,
        lengthM: 3.99,
        weightKg: 1180,
        entryTime: now - 1000 * 60 * 32,
      },
    },
    'L5-A': {
      status: 'occupied',
      vehicle: {
        plate: 'TN-11-AQ-6120',
        type: 'sedan',
        owner: 'Nisha R.',
        heightM: 1.48,
        lengthM: 4.58,
        weightKg: 1520,
        entryTime: now - 1000 * 60 * 185,
      },
    },
    'L6-C': {
      status: 'maintenance',
    },
  };

  const slots = [];
  for (const level of LEVELS) {
    for (const bay of BAYS) {
      const id = `L${level}-${bay}`;
      const isSuvCapable = level <= 3;
      const isEvCapable = (level === 1 || level === 2 || level === 3) && bay === 'C';
      const preset = seeded[id];
      slots.push({
        id,
        level,
        bay,
        isSuvCapable,
        isEvCapable,
        maxHeightM: isSuvCapable ? 2.05 : 1.65,
        maxLengthM: 5.1,
        maxWeightKg: isSuvCapable ? 2500 : 1750,
        status: preset ? preset.status : 'available',
        vehicle: preset?.vehicle || null,
        reservation: preset?.reservation || null,
      });
    }
  }
  return slots;
}

export function isSlotCompatible(slot, vehicleTypeId, dims = null) {
  if (!slot) return { ok: false, reason: 'Invalid slot' };
  if (slot.status !== 'available') return { ok: false, reason: `Slot is ${slot.status}` };

  const spec = VEHICLE_TYPES[vehicleTypeId] || VEHICLE_TYPES.sedan;
  const h = Number(dims?.heightM ?? spec.heightM);
  const l = Number(dims?.lengthM ?? spec.lengthM);
  const w = Number(dims?.weightKg ?? spec.maxWeightKg);

  if (h > slot.maxHeightM) {
    return {
      ok: false,
      reason: `Height ${h.toFixed(2)}m exceeds ${slot.id} limit (${slot.maxHeightM}m). Use Levels 1–3.`,
    };
  }
  if (l > slot.maxLengthM) {
    return {
      ok: false,
      reason: `Length ${l.toFixed(2)}m exceeds tower bay limit (${slot.maxLengthM}m).`,
    };
  }
  if (w > slot.maxWeightKg) {
    return {
      ok: false,
      reason: `Weight ${w}kg exceeds ${slot.id} pallet limit (${slot.maxWeightKg}kg).`,
    };
  }
  if (vehicleTypeId === 'suv' && !slot.isSuvCapable) {
    return {
      ok: false,
      reason: `SUV clearance requires Levels 1–3 (Level ${slot.level} is compact height).`,
    };
  }
  return { ok: true, reason: 'Within Limits' };
}

export function findOptimalSlot(slots, vehicleTypeId, dims = null) {
  const candidates = slots.filter((s) => isSlotCompatible(s, vehicleTypeId, dims).ok);
  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    if (vehicleTypeId === 'ev') {
      if (a.isEvCapable !== b.isEvCapable) return a.isEvCapable ? -1 : 1;
    }
    if (a.level !== b.level) return a.level - b.level;
    return a.bay.localeCompare(b.bay);
  });
  return candidates[0];
}

export function calculateParkingCharge(vehicle, nowMs = Date.now()) {
  if (!vehicle) return { hours: 1, baseFee: 40, timeFee: 25, evFee: 0, gst: 12, total: 77, minutes: 30 };
  const vType = VEHICLE_TYPES[vehicle.type] || VEHICLE_TYPES.sedan;
  const elapsedMs = Math.max(1000 * 60 * 15, nowMs - vehicle.entryTime);
  const minutes = Math.round(elapsedMs / 60000);
  const billableHours = Math.max(1, Math.ceil(minutes / 60));
  const baseFee = vType.baseFee;
  const timeFee = (billableHours - 1) * vType.hourlyRate;
  const evFee = vehicle.type === 'ev' ? vType.evChargeRate : 0;
  const subtotal = baseFee + timeFee + evFee;
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;
  return {
    minutes,
    hours: billableHours,
    baseFee,
    timeFee,
    evFee,
    subtotal,
    gst,
    total,
  };
}
