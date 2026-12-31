import React, { useState } from 'react';
import {
  Search,
  CarFront,
  KeyRound,
  Clock,
  IndianRupee,
  Zap,
  ArrowRight,
  AlertTriangle,
  OctagonAlert,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';
import { VEHICLE_TYPES, calculateParkingCharge } from '../data/parkingConfig';

export default function ExitScreen() {
  const {
    slots,
    findParkedByPlate,
    startRetrieveVehicle,
    checkInReservation,
    pendingExit,
    setActiveScreen,
    emergencyStopped,
  } = useParking();

  const [query, setQuery] = useState('');
  const allOccupied = slots.filter((s) => s.status === 'occupied' && s.vehicle);
  const allReserved = slots.filter((s) => s.status === 'reserved' && s.reservation);
  const parkedMatches = findParkedByPlate(query);

  const qUpper = query.trim().toUpperCase();
  const reservedMatches = qUpper
    ? allReserved.filter(
        (s) =>
          s.reservation.plate.toUpperCase().includes(qUpper) ||
          s.id.toUpperCase().includes(qUpper)
      )
    : [];

  const primaryMatch = parkedMatches[0] || null;
  const primaryReserved = !primaryMatch ? reservedMatches[0] || null : null;
  const suggestionPlates = allOccupied
    .slice(0, 2)
    .map((s) => s.vehicle.plate)
    .concat(allReserved.slice(0, 1).map((s) => s.reservation.plate))
    .join(', ');

  const handlePrimaryRetrieve = () => {
    if (primaryMatch) {
      startRetrieveVehicle(primaryMatch.id);
    } else if (primaryReserved) {
      checkInReservation(primaryReserved.id);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-cyan-400" />
          <h1 className="text-base font-extrabold text-white">Retrieve Vehicle</h1>
        </div>
        <span className="rounded-full bg-cyan-500/15 border border-cyan-400/30 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300">
          {allOccupied.length} Active
        </span>
      </div>

      {emergencyStopped && (
        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-red-400 bg-red-600/20 p-3.5 text-xs">
          <div className="flex items-start gap-2.5 min-w-0">
            <OctagonAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-extrabold text-red-200">
                EMERGENCY STOP ACTIVE — Retrieval Locked
              </div>
              <div className="text-[11px] text-red-200/85 mt-0.5">
                All lift motors are locked. Operator must reset E-STOP before retrieving cars.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen('emergency')}
            className="shrink-0 rounded-xl bg-red-500 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-red-400"
          >
            Safety
          </button>
        </div>
      )}

      {pendingExit && (
        <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3.5 space-y-2">
          <div className="text-xs font-extrabold text-white">
            100% Ready for Collection • {pendingExit.vehicle.plate} at Bay G
          </div>
          <div className="text-[11px] text-emerald-200">
            Bill Due: ₹{pendingExit.charge.total} — Complete payment to open barrier.
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen('payment')}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 py-2 text-xs font-extrabold text-slate-950"
          >
            <span>Proceed to Payment &amp; Collection</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Retrieve Card (matching Image 1 bottom UX) */}
      <section className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-4 space-y-3">
        {allOccupied.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {allOccupied.map((slot) => (
              <button
                key={slot.id}
                type="button"
                onClick={() => setQuery(slot.vehicle.plate)}
                className={`font-mono-tech rounded-lg border px-2 py-1 text-[10px] font-bold transition ${
                  qUpper === slot.vehicle.plate
                    ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                    : 'border-[#183844] bg-[#07161C] text-cyan-200 hover:border-cyan-400'
                }`}
              >
                {slot.id}: {slot.vehicle.plate}
              </button>
            ))}
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter plate, bay (L1-A), or ticket ID..."
            className="font-mono-tech w-full rounded-xl border border-[#183844] bg-[#07161C] pl-10 pr-4 py-2.5 text-xs font-semibold text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        {/* Live Matched Bay Preview */}
        {qUpper ? (
          primaryMatch ? (
            <div className="flex items-center justify-between rounded-xl border border-cyan-400/40 bg-[#07161C] px-3 py-2.5 text-xs">
              <div className="font-mono-tech font-bold text-white">
                {primaryMatch.id} • {primaryMatch.vehicle.plate}
              </div>
              <span className="font-bold text-cyan-300">Occupied</span>
            </div>
          ) : primaryReserved ? (
            <div className="flex items-center justify-between rounded-xl border border-amber-400/40 bg-[#07161C] px-3 py-2.5 text-xs">
              <div className="font-mono-tech font-bold text-amber-200">
                {primaryReserved.id} • {primaryReserved.reservation.plate}
              </div>
              <span className="font-bold text-amber-300">Booked</span>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="rounded-xl border border-[#183844] bg-[#07161C] px-3 py-2 text-xs text-slate-400">
                No matched bay for &ldquo;{query}&rdquo;
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-xs text-rose-200">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                <span>
                  No vehicle or booking found matching &ldquo;{query}&rdquo;. Try{' '}
                  <strong className="font-mono-tech">{suggestionPlates || 'L1-A'}</strong>.
                </span>
              </div>
            </div>
          )
        ) : null}

        <button
          type="button"
          disabled={emergencyStopped || (!primaryMatch && !primaryReserved)}
          onClick={handlePrimaryRetrieve}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 py-3 text-xs font-extrabold text-white shadow-md hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <KeyRound className="h-4 w-4" />
          <span>
            {primaryMatch
              ? `Retrieve Vehicle (${primaryMatch.id})`
              : primaryReserved
                ? `Check-In Booking (${primaryReserved.id})`
                : 'Retrieve Vehicle'}
          </span>
        </button>
      </section>

      {/* Active Parked Vehicles List */}
      <div className="space-y-2.5">
        {parkedMatches.map((slot) => {
          const v = slot.vehicle;
          const vInfo = VEHICLE_TYPES[v.type] || VEHICLE_TYPES.sedan;
          const est = calculateParkingCharge(v);

          return (
            <div
              key={slot.id}
              className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3 sm:p-3.5 flex flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#07161C] border border-[#183844] text-[#FF6B2C]">
                  <CarFront className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-tech text-xs font-extrabold text-white truncate">
                      {v.plate}
                    </span>
                    <span className="rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] font-bold text-cyan-300">
                      {slot.id}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-[10px] text-slate-400">
                    <span>{vInfo.label}</span>
                    <span className="flex items-center gap-0.5">
                      <Clock className="h-3 w-3 text-cyan-400" /> {est.minutes}m
                    </span>
                    <span className="flex items-center font-bold text-amber-300">
                      <IndianRupee className="h-2.5 w-2.5" /> {est.total}
                    </span>
                    {v.type === 'ev' && <Zap className="h-3 w-3 text-emerald-300" />}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={emergencyStopped}
                onClick={() => startRetrieveVehicle(slot.id)}
                className="rounded-xl bg-[#FF6B2C] px-3 py-2 text-[11px] font-extrabold text-slate-950 shrink-0 disabled:opacity-40"
              >
                Retrieve
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
