import React from 'react';
import {
  OctagonAlert,
  RotateCcw,
  Activity,
  Cpu,
  ShieldCheck,
  Wrench,
  Gauge,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';

export default function EmergencyScreen() {
  const {
    userSession,
    setActiveScreen,
    emergencyStopped,
    triggerEmergencyStop,
    resetEmergencyStop,
    liftState,
    slots,
    maintenanceCount,
    toggleSlotMaintenance,
  } = useParking();

  const isOperator = userSession.role === 'operator';

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-extrabold text-white">Emergency &amp; System Status</h1>
        <p className="text-[11px] text-slate-400">
          Mechanical halt controls, safety interlocks &amp; tower diagnostics.
        </p>
      </div>

      <section
        className={`rounded-3xl border p-4 space-y-3 ${
          emergencyStopped
            ? 'border-red-400 bg-red-950/60 shadow-lg shadow-red-600/20'
            : 'border-[#183844] bg-[#0B1D24]'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              emergencyStopped ? 'bg-red-600 text-white animate-pulse' : 'bg-red-500/20 text-red-400'
            }`}
          >
            <OctagonAlert className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-red-300">
              {emergencyStopped ? 'EMERGENCY STOP ENGAGED' : 'Safety Circuit Armed'}
            </div>
            <div className="text-sm font-extrabold text-white mt-0.5">
              {emergencyStopped
                ? 'All hydraulic lift & transfer motors locked.'
                : 'Tap below anytime to halt simulated machinery.'}
            </div>
            <div className="text-[11px] text-slate-300 mt-1">{liftState.stageLabel}</div>
          </div>
        </div>

        {emergencyStopped ? (
          isOperator ? (
            <button
              type="button"
              onClick={resetEmergencyStop}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-400 py-3 text-xs font-extrabold text-slate-950 hover:brightness-110 transition"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset &amp; Resume Tower</span>
            </button>
          ) : (
            <div className="rounded-xl border border-amber-400/40 bg-amber-500/15 p-3 text-xs text-amber-200 flex items-center justify-between gap-2">
              <span>Operator clearance required to reset E-STOP.</span>
              <button
                type="button"
                onClick={() => setActiveScreen('welcome')}
                className="rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shrink-0"
              >
                Switch Role
              </button>
            </div>
          )
        ) : (
          <button
            type="button"
            onClick={triggerEmergencyStop}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 py-3 text-xs font-extrabold text-white shadow-lg shadow-red-600/30 hover:bg-red-700 active:scale-[0.98] transition"
          >
            <OctagonAlert className="h-4 w-4" />
            <span>TRIGGER EMERGENCY STOP</span>
          </button>
        )}
      </section>

      <section className="grid grid-cols-3 gap-1.5 sm:gap-2">
        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-2.5 sm:p-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-cyan-300">
            <Gauge className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" /> Pressure
          </div>
          <div className="font-mono-tech mt-1 text-xs sm:text-sm font-extrabold text-white">
            {emergencyStopped ? '0 BAR' : '185 BAR'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-2.5 sm:p-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-cyan-300">
            <Cpu className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" /> Sensors
          </div>
          <div className="font-mono-tech mt-1 text-xs sm:text-sm font-extrabold text-white">18 / 18</div>
        </div>

        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-2.5 sm:p-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-cyan-300">
            <Activity className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" /> Maint
          </div>
          <div className="font-mono-tech mt-1 text-xs sm:text-sm font-extrabold text-amber-300">
            {maintenanceCount} Bays
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            <Wrench className="h-3.5 w-3.5" />
            <span>Slot Maintenance</span>
          </div>
          <span className="flex items-center gap-1 text-[10px] text-emerald-300">
            <ShieldCheck className="h-3 w-3" /> {isOperator ? 'Tap to toggle' : 'Operator only'}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {slots.map((slot) => (
            <button
              key={slot.id}
              type="button"
              disabled={!isOperator}
              onClick={() => toggleSlotMaintenance(slot.id)}
              className={`rounded-xl border px-2 py-2 text-center text-xs font-bold transition disabled:opacity-60 disabled:cursor-not-allowed ${
                slot.status === 'maintenance'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : slot.status === 'occupied'
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-300 opacity-70'
                    : 'border-[#183844] bg-[#07161C] text-slate-300'
              }`}
            >
              <div className="font-mono-tech text-[11px]">{slot.id}</div>
              <div className="text-[9px] uppercase mt-0.5">{slot.status}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
