import React, { useState } from 'react';
import {
  CarFront,
  CheckCircle2,
  Sparkles,
  Grid3X3,
  AlertTriangle,
  Zap,
  ShieldCheck,
  QrCode,
  OctagonAlert,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';
import {
  VEHICLE_TYPES,
  SAMPLE_PLATES,
  isSlotCompatible,
  findOptimalSlot,
} from '../data/parkingConfig';

export default function EntryScreen() {
  const {
    slots,
    availableCount,
    entryDraft,
    setEntryDraft,
    lastParkedTicket,
    setLastParkedTicket,
    startParkVehicle,
    setActiveScreen,
    emergencyStopped,
    easyMode,
  } = useParking();

  const [safetyChecked, setSafetyChecked] = useState({
    aligned: true,
    handbrake: true,
    exited: true,
  });

  const dims = {
    heightM: entryDraft.heightM,
    lengthM: entryDraft.lengthM,
    weightKg: entryDraft.weightKg,
  };

  const compatibleSlots = slots.filter((s) => isSlotCompatible(s, entryDraft.type, dims).ok);
  const recommendedSlot = findOptimalSlot(slots, entryDraft.type, dims);
  const chosenSlotId =
    entryDraft.selectedSlotId && compatibleSlots.some((s) => s.id === entryDraft.selectedSlotId)
      ? entryDraft.selectedSlotId
      : recommendedSlot?.id || null;

  const allSafe = safetyChecked.aligned && safetyChecked.handbrake && safetyChecked.exited;

  const selectVehicleType = (vt) => {
    setEntryDraft({
      ...entryDraft,
      type: vt.id,
      heightM: vt.heightM,
      lengthM: vt.lengthM,
      weightKg: vt.maxWeightKg,
      selectedSlotId: null,
    });
  };

  const handleAutoPark = (e) => {
    e.preventDefault();
    if (!allSafe) return;
    startParkVehicle(entryDraft, chosenSlotId);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-extrabold text-white">Park Vehicle</h1>
          <p className="text-[11px] text-slate-400">
            Auto-checks dimensions &amp; assigns optimal bay.
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
            {availableCount} Bays Free
          </span>
          <button
            type="button"
            onClick={() => setActiveScreen('slots')}
            className="inline-flex items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1 text-[11px] font-bold text-cyan-200"
          >
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {emergencyStopped && (
        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-red-400 bg-red-600/20 p-3.5 text-xs">
          <div className="flex items-start gap-2.5 min-w-0">
            <OctagonAlert className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-extrabold text-red-200">
                EMERGENCY STOP ACTIVE — Parking Locked
              </div>
              <div className="text-[11px] text-red-200/85 mt-0.5">
                All lift motors are locked. Operator must reset E-STOP before stacking cars.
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

      {lastParkedTicket && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-emerald-400/60 bg-emerald-500/10 p-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {lastParkedTicket.plate} • {lastParkedTicket.slotId}
              </span>
            </div>
            <div className="font-mono-tech text-[11px] text-slate-300 mt-0.5">
              ID: {lastParkedTicket.ticketId} • {lastParkedTicket.time}
            </div>
            <button
              type="button"
              onClick={() => setLastParkedTicket(null)}
              className="mt-1 text-[10px] font-semibold text-cyan-300 underline"
            >
              Clear Ticket
            </button>
          </div>
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-slate-950 p-1">
            <QrCode className="h-10 w-10" />
          </div>
        </div>
      )}

      <form onSubmit={handleAutoPark} className="space-y-4">
        <div className="space-y-3.5 rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5 sm:p-4">
          <div>
            <label htmlFor="plate-input" className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-1.5">
              Registration Number
            </label>
            <input
              id="plate-input"
              type="text"
              required
              value={entryDraft.plate}
              onChange={(e) => setEntryDraft({ ...entryDraft, plate: e.target.value.toUpperCase() })}
              placeholder="e.g. TN-11-XY-4455"
              className={`font-mono-tech w-full rounded-xl border border-[#183844] bg-[#07161C] px-3.5 font-bold uppercase text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none ${
                easyMode ? 'py-3 text-base' : 'py-2.5 text-sm'
              }`}
            />

            <div className="mt-2 flex flex-wrap gap-1.5">
              {SAMPLE_PLATES.map((sample) => {
                const vt = VEHICLE_TYPES[sample.type];
                return (
                  <button
                    key={sample.plate}
                    type="button"
                    onClick={() =>
                      setEntryDraft({
                        ...entryDraft,
                        plate: sample.plate,
                        type: sample.type,
                        owner: sample.owner,
                        heightM: vt.heightM,
                        lengthM: vt.lengthM,
                        weightKg: vt.maxWeightKg,
                      })
                    }
                    className="font-mono-tech rounded-lg border border-[#183844] bg-[#07161C] px-2 py-1 text-[10px] text-cyan-200 hover:border-cyan-400"
                  >
                    {sample.plate}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 mb-2">
              Vehicle Type
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(VEHICLE_TYPES).map((vt) => (
                <button
                  key={vt.id}
                  type="button"
                  onClick={() => selectVehicleType(vt)}
                  className={`rounded-xl border p-2.5 text-left transition ${
                    entryDraft.type === vt.id
                      ? 'border-[#FF6B2C] bg-[#FF6B2C]/15 text-white'
                      : 'border-[#183844] bg-[#07161C] text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">{vt.label}</span>
                    {vt.id === 'ev' && <Zap className="h-3.5 w-3.5 text-cyan-300" />}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">
                    ₹{vt.baseFee} base • {vt.heightM}m
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label htmlFor="dim-h" className="block text-[10px] font-semibold text-slate-400 mb-1">
                Height (m)
              </label>
              <input
                id="dim-h"
                type="number"
                step="0.01"
                value={entryDraft.heightM}
                onChange={(e) => setEntryDraft({ ...entryDraft, heightM: Number(e.target.value) })}
                className="font-mono-tech w-full rounded-xl border border-[#183844] bg-[#07161C] px-2.5 py-2 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label htmlFor="dim-l" className="block text-[10px] font-semibold text-slate-400 mb-1">
                Length (m)
              </label>
              <input
                id="dim-l"
                type="number"
                step="0.01"
                value={entryDraft.lengthM}
                onChange={(e) => setEntryDraft({ ...entryDraft, lengthM: Number(e.target.value) })}
                className="font-mono-tech w-full rounded-xl border border-[#183844] bg-[#07161C] px-2.5 py-2 text-xs font-bold text-white"
              />
            </div>
            <div>
              <label htmlFor="dim-w" className="block text-[10px] font-semibold text-slate-400 mb-1">
                Weight (kg)
              </label>
              <input
                id="dim-w"
                type="number"
                step="10"
                value={entryDraft.weightKg}
                onChange={(e) => setEntryDraft({ ...entryDraft, weightKg: Number(e.target.value) })}
                className="font-mono-tech w-full rounded-xl border border-[#183844] bg-[#07161C] px-2.5 py-2 text-xs font-bold text-white"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-slate-300">Compatible Bays</span>
              <span
                className={`text-[11px] font-bold ${
                  compatibleSlots.length > 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {compatibleSlots.length > 0 ? 'Within Limits' : 'Exceeds Limits'}
              </span>
            </div>

            {compatibleSlots.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {compatibleSlots.slice(0, 8).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setEntryDraft({ ...entryDraft, selectedSlotId: s.id })}
                    className={`font-mono-tech rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                      chosenSlotId === s.id
                        ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                        : 'border-emerald-500/40 bg-[#07161C] text-emerald-300'
                    }`}
                  >
                    {s.id}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Vehicle dimensions exceed available rack limits.</span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-1.5 rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Bay G Safety Check</span>
          </div>
          {[
            { key: 'aligned', label: 'Wheels aligned in Bay G' },
            { key: 'handbrake', label: 'Handbrake ON & engine OFF' },
            { key: 'exited', label: 'Passengers exited cabin' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2.5 rounded-xl border border-[#183844] bg-[#07161C] px-3 py-2 text-xs text-slate-200 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={safetyChecked[item.key]}
                onChange={(e) =>
                  setSafetyChecked({ ...safetyChecked, [item.key]: e.target.checked })
                }
                className="h-4 w-4 accent-[#FF6B2C]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={!chosenSlotId || !allSafe || emergencyStopped || !entryDraft.plate.trim()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg hover:brightness-110 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition"
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>
            {chosenSlotId ? `Confirm Parking (${chosenSlotId})` : 'No Compatible Bay'}
          </span>
        </button>
      </form>
    </div>
  );
}
