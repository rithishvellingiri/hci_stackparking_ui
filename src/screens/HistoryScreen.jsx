import React, { useState } from 'react';
import { History, Search, IndianRupee } from 'lucide-react';
import { useParking } from '../context/ParkingContext';

export default function HistoryScreen() {
  const { history, revenueToday } = useParking();
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');

  const filtered = history.filter((item) => {
    const matchTab = filter === 'All' || item.action === filter;
    const matchQ = !q.trim() || item.plate.toUpperCase().includes(q.trim().toUpperCase());
    return matchTab && matchQ;
  });

  const tabs = ['All', 'Parked', 'Exited', 'Reserved', 'Moved'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-base font-extrabold text-white">Parking History</h1>
          <p className="text-[11px] text-slate-400">
            Entry, exit, booking &amp; level-transfer audit log.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-[#183844] bg-[#0B1D24] px-3 py-1.5 text-xs">
          <span className="text-slate-400">Today:</span>
          <span className="font-mono-tech flex items-center font-extrabold text-emerald-400">
            <IndianRupee className="h-3.5 w-3.5" />
            {revenueToday}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-2.5 py-1 text-[11px] font-bold border transition ${
                filter === tab
                  ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                  : 'border-[#183844] bg-[#0B1D24] text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter plate..."
            className="font-mono-tech w-full rounded-xl border border-[#183844] bg-[#0B1D24] pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#183844] p-6 text-center text-xs text-slate-400">
            No history records found.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-2xl border border-[#183844] bg-[#0B1D24] px-3.5 py-3"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <History className="h-4 w-4 text-cyan-400 shrink-0" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-tech text-xs font-extrabold text-white truncate">
                      {item.plate}
                    </span>
                    <span className="rounded-md bg-[#07161C] border border-[#183844] px-1.5 py-0.5 font-mono-tech text-[10px] text-cyan-300">
                      {item.slotId}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 capitalize">
                    {item.type} • {item.time}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {item.amount !== null && item.amount !== undefined && (
                  <span className="font-mono-tech text-xs font-extrabold text-emerald-400">
                    ₹{item.amount}
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    item.action === 'Exited'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : item.action === 'Reserved'
                        ? 'bg-amber-500/20 text-amber-300'
                        : item.action === 'Moved'
                          ? 'bg-cyan-500/20 text-cyan-300'
                          : 'bg-[#FF6B2C]/20 text-[#FF6B2C]'
                  }`}
                >
                  {item.action}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
