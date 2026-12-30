import React, { useState } from 'react';
import {
  Zap,
  ShieldAlert,
  CalendarClock,
  CarFront,
  CheckCircle2,
  Wrench,
  Lock,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';
import {
  LEVELS,
  BAYS,
  VEHICLE_TYPES,
  isSlotCompatible,
} from '../data/parkingConfig';

export default function SlotSelectionScreen() {
  const {
    userSession,
    slots,
    entryDraft,
    setEntryDraft,
    startParkVehicle,
    reserveSlot,
    checkInReservation,
    toggleSlotMaintenance,
    showToast,
  } = useParking();

  const isOperator = userSession.role === 'operator';
  const [mode, setMode] = useState('park');
  const [reservePlate, setReservePlate] = useState('TN-09-NEW-2026');
  const [reserveWindow, setReserveWindow] = useState('Next 1 Hour');
  const [vehicleType, setVehicleType] = useState(entryDraft.type || 'sedan');

  const handleSlotClick = (slot) => {
    if (isOperator) {
      if (slot.status === 'reserved') {
        checkInReservation(slot.id);
      } else {
        toggleSlotMaintenance(slot.id);
      }
      return;
    }

    if (slot.status === 'reserved') {
      checkInReservation(slot.id);
      return;
    }

    const compat = isSlotCompatible(slot, vehicleType);
    if (!compat.ok) {
      showToast(compat.reason, 'error');
      return;
    }

    if (mode === 'reserve') {
      reserveSlot(slot.id, {
        plate: reservePlate,
        type: vehicleType,
        window: reserveWindow,
      });
    } else {
      setEntryDraft({ ...entryDraft, type: vehicleType, selectedSlotId: slot.id });
      if (entryDraft.plate.trim()) {
        startParkVehicle({ ...entryDraft, type: vehicleType }, slot.id);
      } else {
        showToast(`Selected ${slot.id}! Enter plate number on Park tab.`, 'info');
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-extrabold text-white">
            {isOperator ? 'Bay Status & Maintenance' : 'Slots & Booking'}
          </h1>
          <p className="text-[11px] text-slate-400">
            {isOperator
              ? 'Tap any free/maintenance bay to toggle service lock.'
              : 'L1–L3 support SUVs; Bay C (L1–L3) has EV fast charging.'}
          </p>
        </div>

        {!isOperator && (
          <div className="flex rounded-xl border border-[#183844] bg-[#07161C] p-1">
            <button
              type="button"
              onClick={() => setMode('park')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                mode === 'park' ? 'bg-[#FF6B2C] text-slate-950' : 'text-slate-300'
              }`}
            >
              Park Now
            </button>
            <button
              type="button"
              onClick={() => setMode('reserve')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                mode === 'reserve' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              Book Slot
            </button>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3 space-y-2.5">
        <div className="grid grid-cols-2 gap-1.5">
          {Object.values(VEHICLE_TYPES).map((vt) => (
            <button
              key={vt.id}
              type="button"
              onClick={() => setVehicleType(vt.id)}
              className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold border transition ${
                vehicleType === vt.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-[#183844] bg-[#07161C] text-slate-400'
              }`}
            >
              {vt.label}
            </button>
          ))}
        </div>

        {mode === 'reserve' && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            <input
              type="text"
              value={reservePlate}
              onChange={(e) => setReservePlate(e.target.value.toUpperCase())}
              placeholder="Vehicle No."
              className="font-mono-tech rounded-xl border border-[#183844] bg-[#07161C] px-2.5 py-1.5 text-xs font-bold text-white"
            />
            <select
              value={reserveWindow}
              onChange={(e) => setReserveWindow(e.target.value)}
              className="rounded-xl border border-[#183844] bg-[#07161C] px-2 py-1.5 text-xs text-white"
            >
              <option>Next 1 Hour</option>
              <option>Tonight 11 PM – 7 AM</option>
              <option>Tomorrow Morning</option>
            </select>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5 text-[10px] font-semibold">
        <span className="flex items-center gap-1 text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" /> Free
        </span>
        <span className="flex items-center gap-1 text-rose-300">
          <span className="h-2 w-2 rounded-full bg-rose-500" /> Occupied
        </span>
        <span className="flex items-center gap-1 text-amber-300">
          <span className="h-2 w-2 rounded-full bg-amber-400" /> Booked
        </span>
        <span className="flex items-center gap-1 text-cyan-300">
          <Zap className="h-3 w-3" /> EV
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          <Lock className="h-3 w-3" /> Limit
        </span>
      </div>

      <div className="space-y-2">
        {LEVELS.map((lvl) => (
          <div
            key={lvl}
            className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-2.5 space-y-2"
          >
            <div className="flex items-center justify-between px-1">
              <span className="font-mono-tech text-xs font-extrabold text-white">Level 0{lvl}</span>
              <span className="text-[10px] text-slate-400">
                {lvl <= 3 ? 'High Rack (SUV OK)' : 'Standard Rack'}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {BAYS.map((bay) => {
                const slot = slots.find((s) => s.id === `L${lvl}-${bay}`);
                if (!slot) return null;
                const compat = isSlotCompatible(slot, vehicleType);
                const isSelected = entryDraft.selectedSlotId === slot.id;

                let style = 'border-emerald-500/40 bg-emerald-500/10';
                if (slot.status === 'occupied') {
                  style = 'border-rose-500/40 bg-rose-500/10 opacity-85 cursor-not-allowed';
                } else if (slot.status === 'reserved') {
                  style = 'border-amber-400/50 bg-amber-500/15';
                } else if (slot.status === 'maintenance') {
                  style = 'border-slate-600 bg-slate-800/40 opacity-60 cursor-not-allowed';
                } else if (!compat.ok) {
                  style = 'border-slate-700 bg-[#07161C] opacity-55';
                } else if (isSelected) {
                  style = 'border-[#FF6B2C] bg-[#FF6B2C]/20 ring-1 ring-[#FF6B2C]';
                }

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => handleSlotClick(slot)}
                    className={`rounded-xl border p-2 text-left transition ${style}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[11px] font-extrabold text-white">
                        {slot.id}
                      </span>
                      {slot.isEvCapable && <Zap className="h-3 w-3 text-cyan-300" />}
                    </div>

                    <div className="mt-1 text-[10px] font-semibold truncate">
                      {slot.status === 'occupied' ? (
                        <span className="text-rose-200 flex items-center gap-1">
                          <CarFront className="h-3 w-3 shrink-0" />
                          {slot.vehicle?.plate?.slice(-4)}
                        </span>
                      ) : slot.status === 'reserved' ? (
                        <span className="text-amber-200 flex items-center gap-1">
                          <CalendarClock className="h-3 w-3 shrink-0" />
                          Book
                        </span>
                      ) : slot.status === 'maintenance' ? (
                        <span className="text-slate-400 flex items-center gap-1">
                          <Wrench className="h-3 w-3 shrink-0" /> Maint
                        </span>
                      ) : !compat.ok ? (
                        <span className="text-slate-400 flex items-center gap-1">
                          <ShieldAlert className="h-3 w-3 shrink-0" /> Low Ht
                        </span>
                      ) : (
                        <span className="text-emerald-300 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 shrink-0" />
                          {mode === 'reserve' ? 'Book' : 'Free'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
