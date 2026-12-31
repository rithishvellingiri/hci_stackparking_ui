import React, { useState } from 'react';
import {
  CarFront,
  ShieldCheck,
  Volume2,
  Accessibility,
  ArrowRight,
  Layers,
  Zap,
  UserCheck,
  Activity,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';

export default function WelcomeScreen() {
  const {
    loginUser,
    slots,
    availableCount,
    occupiedCount,
    reservedCount,
    maintenanceCount,
    occupancyPct,
    totalSlots,
    emergencyStopped,
    voiceEnabled,
    setVoiceEnabled,
    easyMode,
    setEasyMode,
  } = useParking();

  const [name, setName] = useState('');
  const [role, setRole] = useState('driver');

  const levelsDesc = [6, 5, 4, 3, 2, 1];
  const bays = ['A', 'B', 'C'];

  return (
    <div className="flex min-h-full flex-col justify-between gap-3 py-1">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B2C] to-amber-500 text-slate-950 shadow-lg shadow-orange-500/25">
              <CarFront className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white truncate">VertiPark</h1>
              <p className="text-[11px] sm:text-xs text-cyan-300 font-semibold truncate">
                Smart Vertical Stack Parking
              </p>
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-bold text-emerald-300">
            {availableCount}/{totalSlots} Free
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3">
            <Layers className="mx-auto h-4 w-4 text-[#FF6B2C]" />
            <div className="mt-1 text-xs font-bold text-white">6 Levels</div>
            <div className="text-[10px] text-slate-400">18 Stack Bays</div>
          </div>
          <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3">
            <Zap className="mx-auto h-4 w-4 text-cyan-400" />
            <div className="mt-1 text-xs font-bold text-white">EV + SUV</div>
            <div className="text-[10px] text-slate-400">Auto-Sizing</div>
          </div>
          <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3">
            <ShieldCheck className="mx-auto h-4 w-4 text-emerald-400" />
            <div className="mt-1 text-xs font-bold text-white">Guided</div>
            <div className="text-[10px] text-slate-400">Zero-Error UI</div>
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-[#183844] bg-[#0B1D24] p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Select User Role
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'driver', label: 'Driver App', sub: 'Park, Retrieve & Pay' },
              { id: 'operator', label: 'Operator', sub: 'Tower Control & Maint' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  role === item.id
                    ? 'border-[#FF6B2C] bg-[#FF6B2C]/15 text-white'
                    : 'border-[#183844] bg-[#07161C] text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                <div className="text-xs font-bold">{item.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{item.sub}</div>
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="login-name" className="block text-[11px] font-semibold text-slate-300 mb-1">
              Name or Staff ID (Optional)
            </label>
            <input
              id="login-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={role === 'operator' ? 'e.g. Operator-01' : 'e.g. Rithish'}
              className="w-full rounded-xl border border-[#183844] bg-[#07161C] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setEasyMode((v) => !v)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              easyMode
                ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                : 'border-[#183844] bg-[#0B1D24] text-slate-300'
            }`}
          >
            <Accessibility className="h-4 w-4 shrink-0" />
            <span>Easy Touch</span>
          </button>

          <button
            type="button"
            onClick={() => setVoiceEnabled((v) => !v)}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
              voiceEnabled
                ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                : 'border-[#183844] bg-[#0B1D24] text-slate-300'
            }`}
          >
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>Voice Alerts</span>
          </button>
        </div>

        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span>Live Stack Snapshot</span>
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold ${
                emergencyStopped
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
              }`}
            >
              {emergencyStopped ? 'E-STOP ACTIVE' : `Load ${occupancyPct}% • Bay G Ready`}
            </span>
          </div>

          <div className="grid grid-cols-[auto_1fr] items-center gap-2.5 sm:gap-3">
            <div
              className="rounded-xl border border-[#183844] bg-[#07161C] px-2 sm:px-2.5 py-2 space-y-1"
              aria-label="Live 6-level tower status matrix"
            >
              {levelsDesc.map((lvl) => (
                <div key={lvl} className="flex items-center gap-1.5">
                  <span className="w-4 text-[9px] font-mono-tech font-bold text-slate-400">
                    L{lvl}
                  </span>
                  <div className="flex gap-1">
                    {bays.map((bay) => {
                      const slot = slots.find((s) => s.id === `L${lvl}-${bay}`);
                      const colorClass =
                        slot?.status === 'occupied'
                          ? 'bg-[#FF6B2C]'
                          : slot?.status === 'reserved'
                          ? 'bg-amber-400'
                          : slot?.status === 'maintenance'
                          ? 'bg-rose-500'
                          : 'bg-emerald-400';
                      return (
                        <span
                          key={bay}
                          title={`${slot?.id || `L${lvl}-${bay}`}: ${slot?.status || 'available'}`}
                          className={`h-2 w-3.5 sm:w-4 rounded-sm ${colorClass}`}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2 min-w-0">
              <div className="grid grid-cols-2 gap-1.5 text-[10px] font-semibold">
                <div className="flex items-center gap-1 rounded-lg bg-[#07161C] px-1.5 py-1 text-emerald-300 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                  <span>{availableCount} Free</span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#07161C] px-1.5 py-1 text-orange-300 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-full bg-[#FF6B2C] shrink-0" />
                  <span>{occupiedCount} Parked</span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#07161C] px-1.5 py-1 text-amber-300 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                  <span>{reservedCount} Booked</span>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-[#07161C] px-1.5 py-1 text-rose-300 whitespace-nowrap">
                  <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                  <span>{maintenanceCount} Maint</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-400 leading-snug">
                L1–L3 SUV/EV ≤2.05m • L4–L6 ≤1.65m
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#183844] bg-[#07161C] px-3 py-2 text-[11px] text-slate-300">
            <span className="font-bold text-[#FF6B2C]">
              {role === 'operator' ? 'Operator Mode: ' : 'Driver Mode: '}
            </span>
            {role === 'operator'
              ? 'Jog lift, shift bays via Bay G, check-in bookings & toggle maintenance.'
              : 'Park incoming vehicles, book bays, retrieve via Bay G & pay gate fee.'}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => loginUser(role, name)}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#FF6B2C] to-amber-500 py-4 text-sm font-extrabold text-slate-950 shadow-lg shadow-orange-500/25 hover:brightness-110 active:scale-[0.98] transition"
      >
        <UserCheck className="h-4 w-4" />
        <span>Open VertiPark Mobile</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
