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
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';

export default function WelcomeScreen() {
  const {
    loginUser,
    availableCount,
    totalSlots,
    voiceEnabled,
    setVoiceEnabled,
    easyMode,
    setEasyMode,
  } = useParking();

  const [name, setName] = useState('');
  const [role, setRole] = useState('driver');

  return (
    <div className="flex min-h-full flex-col justify-between gap-4 py-1">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF6B2C] to-amber-500 text-slate-950 shadow-lg shadow-orange-500/25">
              <CarFront className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-white">VertiPark</h1>
              <p className="text-xs text-cyan-300 font-semibold">
                Smart Vertical Stack Parking
              </p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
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
