import React from 'react';
import {
  CarFront,
  LogIn,
  LogOut,
  Layers,
  CreditCard,
  History,
  ShieldAlert,
  Search,
  CalendarClock,
  IndianRupee,
  Zap,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';

export default function DashboardScreen() {
  const {
    setActiveScreen,
    totalSlots,
    availableCount,
    occupiedCount,
    reservedCount,
    occupancyPct,
    revenueToday,
    pendingExit,
    emergencyStopped,
    searchQuery,
    setSearchQuery,
    findParkedByPlate,
    startRetrieveVehicle,
    easyMode,
  } = useParking();

  const matchingCars = searchQuery.trim() ? findParkedByPlate(searchQuery) : [];

  const workflows = [
    {
      id: 'entry',
      title: 'Park Incoming Vehicle',
      sub: 'Register plate & auto-stack to optimal level',
      icon: LogIn,
      accent: 'from-[#FF6B2C] to-amber-500 text-slate-950',
    },
    {
      id: 'exit',
      title: 'Retrieve / Exit Vehicle',
      sub: 'Search plate & lower car to Exit Bay G',
      icon: LogOut,
      accent: 'from-cyan-400 to-teal-500 text-slate-950',
    },
    {
      id: 'slots',
      title: 'Slot Selection & Booking',
      sub: 'Pick free/EV/SUV bays or reserve ahead',
      icon: CalendarClock,
      accent: 'from-emerald-400 to-emerald-600 text-slate-950',
    },
    {
      id: 'tower',
      title: 'Live Vertical Tower',
      sub: '6-floor stack visualization & level transfer',
      icon: Layers,
      accent: 'from-sky-400 to-blue-600 text-white',
    },
  ];

  return (
    <div className="space-y-4">
      {pendingExit && (
        <div className="rounded-2xl border border-emerald-400/50 bg-emerald-500/15 p-3.5 space-y-2.5">
          <div className="flex items-center gap-2.5">
            <CarFront className="h-5 w-5 text-emerald-300 shrink-0" />
            <div>
              <div className="text-xs font-extrabold text-white">
                {pendingExit.vehicle.plate} Ready at Exit Gate G
              </div>
              <div className="text-[11px] text-emerald-200">
                From {pendingExit.fromSlotId} • Due: ₹{pendingExit.charge.total}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen('payment')}
            className="w-full rounded-xl bg-emerald-400 py-2 text-xs font-extrabold text-slate-950"
          >
            Pay &amp; Open Gate →
          </button>
        </div>
      )}

      <section className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Available Bays
          </div>
          <div className="font-mono-tech mt-1 text-2xl font-extrabold text-emerald-400">
            {availableCount}
            <span className="text-xs text-slate-400 font-normal"> / {totalSlots}</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">Ready for stacking</div>
        </div>

        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Occupancy
          </div>
          <div className="font-mono-tech mt-1 text-2xl font-extrabold text-white">
            {occupancyPct}%
          </div>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#07161C] overflow-hidden">
            <div
              style={{ width: `${occupancyPct}%` }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-[#FF6B2C]"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Parked / Booked
          </div>
          <div className="font-mono-tech mt-1 text-xl font-extrabold text-cyan-300">
            {occupiedCount}
            <span className="text-[11px] text-amber-300 ml-1.5">+{reservedCount} booked</span>
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400 flex items-center gap-1">
            <Zap className="h-3 w-3 text-cyan-400" /> EV + SUV Ready
          </div>
        </div>

        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Today&apos;s Revenue
          </div>
          <div className="font-mono-tech mt-1 flex items-center text-2xl font-extrabold text-amber-300">
            <IndianRupee className="h-5 w-5 mr-0.5" />
            {revenueToday}
          </div>
          <div className="mt-0.5 text-[10px] text-slate-400">Dynamic billing</div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-white flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 text-cyan-400" />
            Quick Vehicle Locator
          </h2>
          <button
            type="button"
            onClick={() => setActiveScreen('exit')}
            className="text-[11px] font-bold text-cyan-300"
          >
            All ({occupiedCount}) →
          </button>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search plate e.g. TN-09-CX-2045..."
          className="font-mono-tech w-full rounded-xl border border-[#183844] bg-[#07161C] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
        />

        {searchQuery.trim() && (
          <div className="space-y-1.5">
            {matchingCars.length === 0 ? (
              <div className="text-[11px] text-slate-400">No parked match found.</div>
            ) : (
              matchingCars.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#183844] bg-[#07161C] px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="font-mono-tech text-xs font-bold text-white truncate">
                      {slot.vehicle.plate}
                    </div>
                    <div className="text-[10px] text-cyan-300">{slot.id}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => startRetrieveVehicle(slot.id)}
                    className="rounded-lg bg-[#FF6B2C] px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shrink-0"
                  >
                    Retrieve
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </section>

      <section className="space-y-2">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
          Essential Operations
        </h2>
        <div className="grid grid-cols-1 gap-2.5">
          {workflows.map((wf) => {
            const Icon = wf.icon;
            return (
              <button
                key={wf.id}
                type="button"
                onClick={() => setActiveScreen(wf.id)}
                className={`flex items-center gap-3.5 rounded-2xl border border-[#183844] bg-[#0B1D24] text-left active:scale-[0.99] transition ${
                  easyMode ? 'p-4' : 'p-3.5'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-md ${wf.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className={`font-extrabold text-white ${easyMode ? 'text-sm' : 'text-xs'}`}>
                    {wf.title}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">{wf.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => setActiveScreen('payment')}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-[#183844] bg-[#0B1D24] py-2.5 text-[11px] font-bold text-slate-200"
        >
          <CreditCard className="h-3.5 w-3.5 text-emerald-400" />
          <span>Billing</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('history')}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-[#183844] bg-[#0B1D24] py-2.5 text-[11px] font-bold text-slate-200"
        >
          <History className="h-3.5 w-3.5 text-cyan-400" />
          <span>History</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveScreen('emergency')}
          className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-[11px] font-bold ${
            emergencyStopped
              ? 'border-red-400 bg-red-600 text-white animate-pulse'
              : 'border-rose-500/40 bg-rose-500/15 text-rose-200'
          }`}
        >
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>System</span>
        </button>
      </section>
    </div>
  );
}
