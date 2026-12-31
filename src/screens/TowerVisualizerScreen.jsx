import React, { useState } from 'react';
import {
  CarFront,
  Zap,
  CalendarClock,
  CheckCircle2,
  MoveRight,
  OctagonAlert,
  Wrench,
  ArrowUp,
  ArrowDown,
  Square,
  LogIn,
  LogOut,
  XCircle,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';
import { LEVELS, VEHICLE_TYPES, isSlotCompatible } from '../data/parkingConfig';

export default function TowerVisualizerScreen() {
  const {
    userSession,
    slots,
    liftState,
    emergencyStopped,
    triggerEmergencyStop,
    jogLift,
    stopLiftMotion,
    startRetrieveVehicle,
    moveVehicleBetweenSlots,
    shiftVehicleStep,
    pendingExit,
    releaseExitGateByOperator,
    checkInReservation,
    cancelReservation,
    toggleSlotMaintenance,
    setActiveScreen,
    setEntryDraft,
    entryDraft,
    showToast,
  } = useParking();

  const isOperator = userSession.role === 'operator';

  const [inspectedSlotId, setInspectedSlotId] = useState('L1-A');
  const [movingFromSlotId, setMovingFromSlotId] = useState(null);

  const inspectedSlot = slots.find((s) => s.id === inspectedSlotId) || slots[0];
  const moveSourceSlot = movingFromSlotId ? slots.find((s) => s.id === movingFromSlotId) : null;
  const moveCompatibleSlots =
    moveSourceSlot && moveSourceSlot.vehicle
      ? slots.filter(
          (s) =>
            s.id !== moveSourceSlot.id &&
            isSlotCompatible(s, moveSourceSlot.vehicle.type, moveSourceSlot.vehicle).ok
        )
      : [];

  const handleRackSlotClick = (slot) => {
    setInspectedSlotId(slot.id);

    if (movingFromSlotId && movingFromSlotId !== slot.id) {
      const source = slots.find((s) => s.id === movingFromSlotId);
      const compat = isSlotCompatible(slot, source?.vehicle?.type || 'sedan', source?.vehicle);
      if (compat.ok) {
        const ok = moveVehicleBetweenSlots(movingFromSlotId, slot.id);
        if (ok) setMovingFromSlotId(null);
      } else {
        showToast(compat.reason, 'warning');
      }
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#183844] bg-[#0B1D24] p-3">
        <div className="min-w-0">
          <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
            Hydraulic Lift • {liftState.level === 0 ? 'Ground Bay G' : `Level L${liftState.level}`}
          </div>
          <div className="text-xs font-extrabold text-white truncate mt-0.5">
            {liftState.stageLabel}
          </div>
        </div>

        {liftState.active ? (
          <span className="font-mono-tech shrink-0 rounded-xl bg-[#FF6B2C] px-2.5 py-1 text-[11px] font-extrabold text-slate-950">
            ~{liftState.etaSeconds}s
          </span>
        ) : !emergencyStopped ? (
          <button
            type="button"
            onClick={triggerEmergencyStop}
            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-red-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white"
          >
            <OctagonAlert className="h-3.5 w-3.5" /> E-STOP
          </button>
        ) : null}
      </div>

      {isOperator && pendingExit && (
        <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-white truncate">
                Exit Bay G: {pendingExit.vehicle.plate}
              </div>
              <div className="text-[11px] text-emerald-200">
                Dispatched from {pendingExit.fromSlotId} • Bill ₹{pendingExit.charge.total} (Awaiting Driver)
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={releaseExitGateByOperator}
              className="rounded-xl bg-emerald-400 py-2 text-[11px] font-extrabold text-slate-950 hover:brightness-110"
            >
              Release Gate (Clear)
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('welcome')}
              className="rounded-xl border border-cyan-400/40 bg-[#07161C] py-2 text-[11px] font-bold text-cyan-200"
            >
              Switch to Driver
            </button>
          </div>
        </div>
      )}

      {movingFromSlotId && moveSourceSlot?.vehicle && (
        <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] text-white">
              Moving <strong className="font-mono-tech text-cyan-300">{moveSourceSlot.vehicle.plate}</strong>{' '}
              <span className="rounded bg-[#07161C] px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                {VEHICLE_TYPES[moveSourceSlot.vehicle.type]?.label} • {moveSourceSlot.vehicle.weightKg}kg
              </span>
              <div className="text-[10px] text-emerald-200 mt-0.5">
                Via Bay G → Only compatible bays shown below ({moveCompatibleSlots.length} eligible):
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMovingFromSlotId(null)}
              className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] text-slate-200 shrink-0"
            >
              Cancel
            </button>
          </div>

          {moveCompatibleSlots.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {moveCompatibleSlots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    const ok = moveVehicleBetweenSlots(movingFromSlotId, s.id);
                    if (ok) {
                      setMovingFromSlotId(null);
                      setInspectedSlotId(s.id);
                    }
                  }}
                  className="font-mono-tech rounded-lg border border-emerald-400/60 bg-emerald-500/20 px-2 py-1 text-[10px] font-extrabold text-emerald-200 hover:bg-emerald-400 hover:text-slate-950 transition"
                >
                  {s.id}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-[11px] text-rose-300">
              No compatible free bay available for this vehicle&apos;s size/weight.
            </div>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-[#183844] bg-[#07161C] p-2 sm:p-2.5 space-y-1.5">
        <div className="grid grid-cols-10 gap-1 sm:gap-1.5 text-[9px] font-bold uppercase tracking-wider text-slate-400 px-0.5 pb-0.5">
          <div className="col-span-1 text-center">Lvl</div>
          <div className="col-span-2 text-center">A</div>
          <div className="col-span-3 text-center text-[#FF6B2C]">Lift</div>
          <div className="col-span-2 text-center">B</div>
          <div className="col-span-2 text-center">C</div>
        </div>

        {LEVELS.map((lvl) => {
          const bayA = slots.find((s) => s.id === `L${lvl}-A`);
          const bayB = slots.find((s) => s.id === `L${lvl}-B`);
          const bayC = slots.find((s) => s.id === `L${lvl}-C`);
          const liftHere = liftState.level === lvl;

          const renderCell = (slot) => {
            if (!slot) return null;
            const isTarget = liftState.targetSlotId === slot.id;
            const isInspected = inspectedSlotId === slot.id;
            const isMoving = Boolean(movingFromSlotId && moveSourceSlot?.vehicle && slot.id !== movingFromSlotId);
            const compatForMove = isMoving
              ? isSlotCompatible(slot, moveSourceSlot.vehicle.type, moveSourceSlot.vehicle)
              : null;
            const canMoveInto = Boolean(isMoving && compatForMove?.ok);
            const blockedForMove = Boolean(isMoving && slot.status === 'available' && !compatForMove?.ok);

            return (
              <button
                type="button"
                onClick={() => handleRackSlotClick(slot)}
                className={`w-full min-h-[48px] rounded-xl border p-1 flex flex-col justify-between text-left transition ${
                  isTarget
                    ? 'border-[#FF6B2C] bg-[#FF6B2C]/20 ring-1 ring-[#FF6B2C]'
                    : canMoveInto
                      ? 'border-emerald-400 bg-emerald-500/25 ring-1 ring-emerald-400 animate-pulse'
                      : blockedForMove
                        ? 'border-slate-700 bg-[#07161C] opacity-40 cursor-not-allowed'
                        : isInspected
                          ? 'border-cyan-400 bg-cyan-500/20 ring-1 ring-cyan-400'
                          : slot.status === 'occupied'
                            ? 'border-rose-500/40 bg-rose-500/15'
                            : slot.status === 'reserved'
                              ? 'border-amber-400/50 bg-amber-500/15'
                              : slot.status === 'maintenance'
                                ? 'border-slate-700 bg-slate-800/50 opacity-60'
                                : 'border-emerald-500/30 bg-[#0B1D24]'
                }`}
              >
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-mono-tech font-bold text-slate-300">{slot.bay}</span>
                  {slot.isEvCapable && <Zap className="h-2.5 w-2.5 text-cyan-300" />}
                </div>
                <div className="text-[9px] font-bold truncate">
                  {slot.status === 'occupied' ? (
                    <span className="text-rose-200 font-mono-tech">
                      {slot.vehicle?.plate?.slice(-4)}
                    </span>
                  ) : slot.status === 'reserved' ? (
                    <span className="text-amber-300 flex items-center gap-0.5">
                      <CalendarClock className="h-2.5 w-2.5" /> Book
                    </span>
                  ) : slot.status === 'maintenance' ? (
                    <span className="text-slate-400 flex items-center gap-0.5">
                      <Wrench className="h-2.5 w-2.5" /> Maint
                    </span>
                  ) : canMoveInto ? (
                    <span className="text-emerald-300 flex items-center gap-0.5">
                      <MoveRight className="h-2.5 w-2.5" /> Move
                    </span>
                  ) : blockedForMove ? (
                    <span className="text-slate-400">Limit</span>
                  ) : (
                    <span className="text-emerald-400/80 flex items-center gap-0.5">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Free
                    </span>
                  )}
                </div>
              </button>
            );
          };

          return (
            <div key={lvl} className="grid grid-cols-10 gap-1 sm:gap-1.5 items-center">
              <div className="col-span-1 text-center">
                <div className="font-mono-tech text-[10px] sm:text-[11px] font-extrabold text-white">L{lvl}</div>
                {lvl <= 3 && <div className="text-[7px] sm:text-[8px] text-cyan-300">SUV</div>}
              </div>

              <div className="col-span-2">{renderCell(bayA)}</div>

              <div className="col-span-3 min-h-[48px] rounded-xl border border-[#183844] bg-[#040C10] flex items-center justify-center px-1">
                {liftHere ? (
                  <div
                    className={`flex items-center gap-1 rounded-lg px-1.5 py-1 text-[9px] font-extrabold ${
                      emergencyStopped
                        ? 'bg-red-600 text-white'
                        : 'bg-[#FF6B2C] text-slate-950'
                    }`}
                  >
                    <CarFront className="h-3 w-3 shrink-0" />
                    <span className="font-mono-tech truncate max-w-[52px]">
                      {liftState.vehiclePlate?.slice(-4) || 'LIFT'}
                    </span>
                  </div>
                ) : (
                  <span className="text-[10px] text-slate-600">│</span>
                )}
              </div>

              <div className="col-span-2">{renderCell(bayB)}</div>
              <div className="col-span-2">{renderCell(bayC)}</div>
            </div>
          );
        })}

        <div className="mt-1.5 pt-2 border-t border-[#183844] grid grid-cols-10 gap-1.5 items-center">
          <div className="col-span-1 text-center font-mono-tech text-[11px] font-extrabold text-cyan-300">
            G
          </div>
          <div className="col-span-2 rounded-xl border border-dashed border-cyan-500/40 bg-[#0B1D24] py-2 text-center text-[9px] font-bold text-cyan-200">
            IN →
          </div>
          <div className="col-span-3 h-10 rounded-xl border border-cyan-500/30 bg-[#040C10] flex items-center justify-center px-1">
            {liftState.level === 0 ? (
              <div className="rounded-lg bg-[#FF6B2C] px-2 py-0.5 text-[9px] font-extrabold text-slate-950 flex items-center gap-1">
                <CarFront className="h-3 w-3" />
                <span>{liftState.vehiclePlate?.slice(-4) || 'BAY G'}</span>
              </div>
            ) : (
              <span className="text-[9px] text-slate-500">Base</span>
            )}
          </div>
          <div className="col-span-4 rounded-xl border border-dashed border-emerald-500/40 bg-[#0B1D24] py-2 text-center text-[9px] font-bold text-emerald-200">
            ← EXIT GATE
          </div>
        </div>
      </div>

      {/* Stack Controller Deck (Operator Mechanical Controls vs Driver Actions) */}
      <section className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-2.5">
        {isOperator ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-1.5">
            <button
              type="button"
              onClick={() => jogLift(1)}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-2 py-2 text-xs sm:text-[11px] font-extrabold text-white shadow-sm hover:bg-blue-500 active:scale-95 transition"
            >
              <ArrowUp className="h-3.5 w-3.5 shrink-0" /> Move Up
            </button>
            <button
              type="button"
              onClick={() => jogLift(-1)}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#183844] bg-[#07161C] px-2 py-2 text-xs sm:text-[11px] font-bold text-slate-200 hover:border-cyan-400 active:scale-95 transition"
            >
              <ArrowDown className="h-3.5 w-3.5 shrink-0" /> Move Down
            </button>
            <button
              type="button"
              onClick={stopLiftMotion}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#FF6B2C]/60 bg-[#FF6B2C]/15 px-2 py-2 text-xs sm:text-[11px] font-extrabold text-[#FF6B2C] active:scale-95 transition"
            >
              <Square className="h-3 w-3 fill-current shrink-0" /> Stop
            </button>

            <button
              type="button"
              onClick={() => jogLift(0)}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-cyan-400/50 bg-[#07161C] px-2 py-2 text-xs sm:text-[11px] font-bold text-cyan-300 hover:bg-cyan-500/15 active:scale-95 transition"
            >
              <CarFront className="h-3.5 w-3.5 shrink-0" /> Bay G
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('slots')}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-2 py-2 text-xs sm:text-[11px] font-bold text-amber-200 active:scale-95 transition"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" /> Bay Maint
            </button>
            <button
              type="button"
              onClick={() => {
                triggerEmergencyStop();
                setActiveScreen('emergency');
              }}
              className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-red-600 px-2 py-2 text-xs sm:text-[11px] font-extrabold text-white hover:bg-red-700 active:scale-95 transition"
            >
              <OctagonAlert className="h-3.5 w-3.5 shrink-0" /> E-Stop
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setActiveScreen('entry')}
              className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-emerald-500 px-2 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110 active:scale-95 transition"
            >
              <CarFront className="h-3.5 w-3.5 shrink-0" /> Park
            </button>
            <button
              type="button"
              onClick={() => {
                if (inspectedSlot?.status === 'occupied') {
                  startRetrieveVehicle(inspectedSlot.id);
                } else {
                  setActiveScreen('exit');
                }
              }}
              className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-cyan-400/50 bg-[#07161C] px-2 py-2 text-xs font-bold text-cyan-300 hover:bg-cyan-500/15 active:scale-95 transition"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" /> Retrieve
            </button>
            <button
              type="button"
              onClick={() => {
                triggerEmergencyStop();
                setActiveScreen('emergency');
              }}
              className="flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-red-600 px-2 py-2 text-xs font-extrabold text-white hover:bg-red-700 active:scale-95 transition"
            >
              <OctagonAlert className="h-3.5 w-3.5 shrink-0" /> E-Stop
            </button>
          </div>
        )}
      </section>

      {inspectedSlot && (
        <section className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-mono-tech rounded-lg bg-[#07161C] border border-[#183844] px-2 py-1 text-xs font-extrabold text-white">
                {inspectedSlot.id}
              </span>
              <div className="text-xs font-bold text-slate-200">
                Level {inspectedSlot.level} • Bay {inspectedSlot.bay}
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                inspectedSlot.status === 'occupied'
                  ? 'bg-rose-500/20 text-rose-300'
                  : inspectedSlot.status === 'reserved'
                    ? 'bg-amber-500/20 text-amber-300'
                    : inspectedSlot.status === 'maintenance'
                      ? 'bg-slate-600/40 text-slate-300'
                      : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {inspectedSlot.status}
            </span>
          </div>

          {inspectedSlot.status === 'occupied' && inspectedSlot.vehicle ? (
            <>
              <div className="rounded-xl border border-[#183844] bg-[#07161C] p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CarFront className="h-6 w-6 text-[#FF6B2C] shrink-0" />
                    <div className="min-w-0">
                      <div className="font-mono-tech text-sm font-extrabold text-white truncate">
                        {inspectedSlot.vehicle.plate}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {inspectedSlot.vehicle.heightM}m × {inspectedSlot.vehicle.lengthM}m •{' '}
                        {inspectedSlot.vehicle.weightKg}kg
                      </div>
                    </div>
                  </div>
                  <span className="rounded-lg bg-cyan-500/15 border border-cyan-400/30 px-2 py-1 text-[10px] font-extrabold text-cyan-200 shrink-0">
                    {VEHICLE_TYPES[inspectedSlot.vehicle.type]?.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-1 pt-1 border-t border-[#183844] text-[10px]">
                  <span className="text-slate-300 font-semibold">
                    {inspectedSlot.vehicle.type === 'suv' || inspectedSlot.vehicle.weightKg > 1750 || inspectedSlot.vehicle.heightM > 1.65
                      ? 'Allowed Levels: L1–L3 (High Rack)'
                      : 'Allowed Levels: L1–L6 (All Racks)'}
                  </span>
                  <span className="text-emerald-300 font-bold">
                    {
                      slots.filter(
                        (s) =>
                          s.id !== inspectedSlot.id &&
                          isSlotCompatible(s, inspectedSlot.vehicle.type, inspectedSlot.vehicle).ok
                      ).length
                    }{' '}
                    compatible free
                  </span>
                </div>
              </div>

              {isOperator ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={liftState.active || emergencyStopped}
                      onClick={() => {
                        const nextId = shiftVehicleStep(inspectedSlot.id, 1);
                        if (nextId) setInspectedSlotId(nextId);
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-xs font-extrabold text-white hover:bg-blue-500 active:scale-95 disabled:opacity-40 transition"
                    >
                      <ArrowUp className="h-3.5 w-3.5" /> Shift Car Up
                    </button>
                    <button
                      type="button"
                      disabled={liftState.active || emergencyStopped}
                      onClick={() => {
                        const nextId = shiftVehicleStep(inspectedSlot.id, -1);
                        if (nextId) setInspectedSlotId(nextId);
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-[#183844] bg-[#07161C] py-2.5 text-xs font-bold text-slate-200 hover:border-cyan-400 active:scale-95 disabled:opacity-40 transition"
                    >
                      <ArrowDown className="h-3.5 w-3.5" /> Shift Car Down
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={liftState.active || emergencyStopped}
                      onClick={() => setMovingFromSlotId(inspectedSlot.id)}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 py-2.5 text-xs font-bold text-cyan-200 disabled:opacity-40"
                    >
                      <MoveRight className="h-3.5 w-3.5" /> Pick Any Bay
                    </button>
                    <button
                      type="button"
                      disabled={liftState.active || emergencyStopped}
                      onClick={() => startRetrieveVehicle(inspectedSlot.id)}
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6B2C] py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-40"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Dispatch Exit
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => startRetrieveVehicle(inspectedSlot.id)}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#FF6B2C] py-2.5 text-xs font-extrabold text-slate-950"
                >
                  <LogOut className="h-3.5 w-3.5" /> Retrieve to Bay G
                </button>
              )}
            </>
          ) : inspectedSlot.status === 'reserved' && inspectedSlot.reservation ? (
            <>
              <div className="rounded-xl border border-[#183844] bg-[#07161C] p-3 text-xs">
                <div className="font-mono-tech font-extrabold text-amber-300">
                  {inspectedSlot.reservation.plate}
                </div>
                <div className="text-slate-400 mt-0.5">
                  Window: {inspectedSlot.reservation.window}
                </div>
              </div>
              {isOperator ? (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => checkInReservation(inspectedSlot.id)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950"
                  >
                    <LogIn className="h-3.5 w-3.5" /> Check-In
                  </button>
                  <button
                    type="button"
                    onClick={() => cancelReservation(inspectedSlot.id)}
                    className="flex items-center justify-center gap-1 rounded-xl border border-rose-500/40 bg-rose-500/15 py-2.5 text-xs font-bold text-rose-200"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Cancel Book
                  </button>
                </div>
              ) : (
                <div className="text-[11px] text-amber-200">
                  Reserved bay. Use Exit/Check-in or switch to Operator to manage booking.
                </div>
              )}
            </>
          ) : isOperator ? (
            <button
              type="button"
              onClick={() => toggleSlotMaintenance(inspectedSlot.id)}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-[#183844] bg-[#07161C] py-2.5 text-xs font-bold text-slate-200"
            >
              <Wrench className="h-3.5 w-3.5" />{' '}
              {inspectedSlot.status === 'maintenance' ? 'Set Available' : 'Set Maintenance'}
            </button>
          ) : (
            <button
              type="button"
              disabled={inspectedSlot.status !== 'available'}
              onClick={() => {
                setEntryDraft({ ...entryDraft, selectedSlotId: inspectedSlot.id });
                setActiveScreen('entry');
              }}
              className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-400 py-2.5 text-xs font-extrabold text-slate-950 disabled:opacity-40"
            >
              <LogIn className="h-3.5 w-3.5" />{' '}
              {inspectedSlot.status === 'available' ? 'Park Here' : 'Bay Unavailable'}
            </button>
          )}
        </section>
      )}
    </div>
  );
}
