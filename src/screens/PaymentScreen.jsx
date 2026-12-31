import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  CheckCircle2,
  IndianRupee,
  Receipt,
  CarFront,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { useParking } from '../context/ParkingContext';

export default function PaymentScreen() {
  const {
    userSession,
    pendingExit,
    lastReceipt,
    completePayment,
    releaseExitGateByOperator,
    setActiveScreen,
  } = useParking();
  const [method, setMethod] = useState('UPI');
  const isOperator = userSession.role === 'operator';

  const methods = [
    { id: 'UPI', label: 'UPI / QR', icon: QrCode },
    { id: 'FASTag', label: 'FASTag', icon: Zap },
    { id: 'Card', label: 'Card', icon: CreditCard },
    { id: 'Cash', label: 'Cash', icon: IndianRupee },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-base font-extrabold text-white">Payment &amp; Billing</h1>
        <p className="text-[11px] text-slate-400">
          Dynamic charges with instant Exit Gate barrier release.
        </p>
      </div>

      {pendingExit ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#183844] pb-3">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  Exit Gate G • Invoice
                </div>
                <div className="font-mono-tech text-lg font-extrabold text-white">
                  {pendingExit.vehicle.plate}
                </div>
              </div>
              <span className="rounded-xl bg-[#07161C] border border-[#183844] px-2.5 py-1 text-[11px] font-bold text-slate-200">
                {pendingExit.fromSlotId}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span>Duration</span>
                <span className="font-mono-tech font-bold text-white">
                  {pendingExit.charge.minutes}m ({pendingExit.charge.hours}h slab)
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Base Stacking Fee</span>
                <span className="font-mono-tech font-bold text-white">
                  ₹{pendingExit.charge.baseFee}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Hourly Charge</span>
                <span className="font-mono-tech font-bold text-white">
                  ₹{pendingExit.charge.timeFee}
                </span>
              </div>
              {pendingExit.charge.evFee > 0 && (
                <div className="flex justify-between text-cyan-300">
                  <span>EV Charging</span>
                  <span className="font-mono-tech font-bold">₹{pendingExit.charge.evFee}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-300">
                <span>GST (18%)</span>
                <span className="font-mono-tech font-bold text-white">
                  ₹{pendingExit.charge.gst}
                </span>
              </div>

              <div className="border-t border-[#183844] pt-2.5 flex items-center justify-between text-sm font-extrabold text-white">
                <span>Total Payable</span>
                <span className="font-mono-tech text-2xl text-emerald-400">
                  ₹{pendingExit.charge.total}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-4 space-y-3">
            {isOperator ? (
              <>
                <div className="text-xs text-amber-200">
                  Operator View: Driver pays at kiosk/app, or you can override &amp; release the exit gate.
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={releaseExitGateByOperator}
                    className="rounded-xl bg-emerald-400 py-3 text-xs font-extrabold text-slate-950"
                  >
                    Release Gate
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveScreen('tower')}
                    className="rounded-xl border border-[#183844] bg-[#07161C] py-3 text-xs font-bold text-cyan-200"
                  >
                    Back to Tower
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  Payment Method
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {methods.map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMethod(m.id)}
                        className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-bold transition ${
                          method === m.id
                            ? 'border-emerald-400 bg-emerald-500/15 text-white'
                            : 'border-[#183844] bg-[#07161C] text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => completePayment(method)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg hover:brightness-110 active:scale-[0.98] transition"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  <span>Pay ₹{pendingExit.charge.total} &amp; Open Gate</span>
                </button>
              </>
            )}
          </div>
        </div>
      ) : lastReceipt ? (
        <div className="rounded-2xl border border-emerald-400/40 bg-[#0B1D24] p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                Paid • Exit Gate Open
              </div>
              <div className="text-base font-extrabold text-white">
                Receipt #{lastReceipt.receiptId}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#183844] bg-[#07161C] p-3.5 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Vehicle</span>
              <span className="font-mono-tech font-bold text-white">{lastReceipt.plate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">From Bay</span>
              <span className="font-mono-tech font-bold text-cyan-300">{lastReceipt.slotId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Method</span>
              <span className="font-bold text-white">{lastReceipt.method}</span>
            </div>
            <div className="border-t border-[#183844] pt-2 mt-2 flex justify-between text-sm font-extrabold text-emerald-400">
              <span>Amount Paid</span>
              <span className="font-mono-tech">₹{lastReceipt.total}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveScreen('dashboard')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-400 py-3 text-xs font-extrabold text-slate-950"
          >
            <span>Return to Dashboard</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#183844] bg-[#0B1D24] p-6 text-center space-y-3">
          <CarFront className="mx-auto h-9 w-9 text-cyan-400/70" />
          <div className="text-sm font-bold text-white">No vehicle at Exit Gate G</div>
          <p className="text-xs text-slate-400">
            {isOperator
              ? 'Dispatch an exit from the Live Tower screen to clear vehicles at Bay G.'
              : 'Retrieve a parked vehicle first — its bill appears here automatically.'}
          </p>
          <button
            type="button"
            onClick={() => setActiveScreen(isOperator ? 'tower' : 'exit')}
            className="inline-flex items-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-xs font-extrabold text-slate-950"
          >
            <span>{isOperator ? 'Go to Tower Console' : 'Go to Retrieval'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
