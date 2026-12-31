import React from 'react';
import {
  CarFront,
  LayoutDashboard,
  LogIn,
  Layers,
  LogOut,
  CreditCard,
  Volume2,
  VolumeX,
  Accessibility,
  OctagonAlert,
  CheckCircle2,
  AlertTriangle,
  Info,
  History,
  ShieldAlert,
  Grid3X3,
  ArrowLeft,
} from 'lucide-react';
import { ParkingProvider, useParking } from './context/ParkingContext';
import WelcomeScreen from './screens/WelcomeScreen';
import DashboardScreen from './screens/DashboardScreen';
import EntryScreen from './screens/EntryScreen';
import SlotSelectionScreen from './screens/SlotSelectionScreen';
import TowerVisualizerScreen from './screens/TowerVisualizerScreen';
import ExitScreen from './screens/ExitScreen';
import PaymentScreen from './screens/PaymentScreen';
import HistoryScreen from './screens/HistoryScreen';
import EmergencyScreen from './screens/EmergencyScreen';

function VertiParkShell() {
  const {
    activeScreen,
    setActiveScreen,
    userSession,
    availableCount,
    totalSlots,
    emergencyStopped,
    triggerEmergencyStop,
    voiceEnabled,
    setVoiceEnabled,
    easyMode,
    setEasyMode,
    toast,
    liftState,
    pendingExit,
  } = useParking();

  const isOperator = userSession.role === 'operator';

  const bottomNav = isOperator
    ? [
        { id: 'dashboard', label: 'Console', icon: LayoutDashboard },
        { id: 'tower', label: 'Tower', icon: Layers, pulse: liftState.active },
        { id: 'slots', label: 'Bays', icon: Grid3X3 },
        { id: 'history', label: 'Logs', icon: History },
        { id: 'emergency', label: 'System', icon: ShieldAlert },
      ]
    : [
        { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
        { id: 'entry', label: 'Park', icon: LogIn },
        { id: 'tower', label: 'Tower', icon: Layers, pulse: liftState.active },
        { id: 'exit', label: 'Exit', icon: LogOut },
        { id: 'payment', label: 'Pay', icon: CreditCard, badge: pendingExit ? '1' : null },
      ];

  const renderScreen = () => {
    switch (activeScreen) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'dashboard':
        return <DashboardScreen />;
      case 'entry':
        return <EntryScreen />;
      case 'slots':
        return <SlotSelectionScreen />;
      case 'tower':
        return <TowerVisualizerScreen />;
      case 'exit':
        return <ExitScreen />;
      case 'payment':
        return <PaymentScreen />;
      case 'history':
        return <HistoryScreen />;
      case 'emergency':
        return <EmergencyScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  const isSubScreen = isOperator
    ? false
    : ['slots', 'history', 'emergency'].includes(activeScreen);

  return (
    <div className="min-h-screen w-full flex items-center justify-center sm:px-4 sm:py-3">
      {/* Mobile App Frame (Full-screen on phones, sleek phone frame on desktop) */}
      <div className="relative flex h-[100dvh] sm:h-[min(820px,calc(100dvh-1.5rem))] w-full sm:max-w-[430px] flex-col overflow-hidden bg-[#061318] text-slate-100 sm:rounded-[2.6rem] sm:border-[6px] sm:border-[#122D38] shadow-[0_25px_70px_rgba(0,0,0,0.65)] sm:ring-1 sm:ring-cyan-400/25">
        {/* Subtle Phone Notch on desktop preview */}
        <div className="hidden sm:block mx-auto mt-2 mb-1 h-4 w-28 shrink-0 rounded-full bg-[#030A0D] border border-white/10" />

        {/* Mobile Toast Banner */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`absolute left-3 right-3 top-14 z-50 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-extrabold shadow-2xl backdrop-blur-md ${
              toast.type === 'error'
                ? 'border-red-400 bg-red-600/95 text-white'
                : toast.type === 'warning'
                  ? 'border-amber-300 bg-amber-500/95 text-slate-950'
                  : toast.type === 'success'
                    ? 'border-emerald-300 bg-emerald-500/95 text-slate-950'
                    : 'border-cyan-400 bg-[#0B1D24]/95 text-white'
            }`}
          >
            {toast.type === 'error' || toast.type === 'warning' ? (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-cyan-300" />
            )}
            <span className="truncate">{toast.message}</span>
          </div>
        )}

        {/* Mobile App Header (Hidden on Welcome screen) */}
        {activeScreen !== 'welcome' && (
          <header className="sticky top-0 z-30 border-b border-[#183844] bg-[#061318]/95 px-3 py-2.5 sm:px-4 sm:py-3 backdrop-blur-md">
            <div className="flex items-center justify-between gap-1.5 sm:gap-2">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                {isSubScreen ? (
                  <button
                    type="button"
                    onClick={() => setActiveScreen('dashboard')}
                    aria-label="Back to Dashboard"
                    className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-[#183844] bg-[#0B1D24] text-cyan-300 active:scale-95 transition"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveScreen('welcome')}
                    aria-label="Back to Welcome"
                    className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF6B2C] to-amber-500 text-slate-950 shadow-md"
                  >
                    <CarFront className="h-4 w-4" />
                  </button>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[13px] sm:text-sm font-extrabold tracking-tight text-white">
                      VertiPark
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                        isOperator
                          ? 'bg-[#FF6B2C]/20 border border-[#FF6B2C]/40 text-[#FF6B2C]'
                          : 'bg-cyan-500/15 border border-cyan-400/30 text-cyan-300'
                      }`}
                    >
                      {isOperator ? 'OP' : 'DRV'}
                    </span>
                    <span className="rounded-md bg-emerald-500/15 border border-emerald-400/30 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold text-emerald-300">
                      {availableCount}/{totalSlots}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {liftState.active ? (
                      <span className="text-[#FF6B2C] font-semibold">{liftState.stageLabel}</span>
                    ) : (
                      'Vertical Stack'
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEasyMode((v) => !v)}
                  aria-label="Toggle Easy Large Touch Mode"
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                    easyMode
                      ? 'border-amber-400 bg-amber-400/20 text-amber-200'
                      : 'border-[#183844] bg-[#0B1D24] text-slate-300'
                  }`}
                >
                  <Accessibility className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setVoiceEnabled((v) => !v)}
                  aria-label="Toggle Voice Guidance"
                  className={`flex h-8 w-8 items-center justify-center rounded-xl border transition ${
                    voiceEnabled
                      ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300'
                      : 'border-[#183844] bg-[#0B1D24] text-slate-400'
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <VolumeX className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!emergencyStopped) triggerEmergencyStop();
                    setActiveScreen('emergency');
                  }}
                  className={`flex h-8 items-center gap-1 rounded-xl px-2 sm:px-2.5 text-[10px] sm:text-[11px] font-extrabold transition ${
                    emergencyStopped
                      ? 'bg-red-600 text-white animate-pulse'
                      : 'bg-red-600/20 border border-red-500/50 text-red-200 hover:bg-red-600 hover:text-white'
                  }`}
                >
                  <OctagonAlert className="h-3.5 w-3.5" />
                  <span>STOP</span>
                </button>
              </div>
            </div>
          </header>
        )}

        {/* Scrollable Mobile Content */}
        <main className="custom-scroll flex-1 overflow-y-auto px-3 py-3 sm:px-4 sm:py-4">
          {renderScreen()}
        </main>

        {/* Mobile Bottom Tab Bar (Hidden on Welcome screen) */}
        {activeScreen !== 'welcome' && (
          <nav
            aria-label="VertiPark Mobile Navigation"
            className="sticky bottom-0 z-30 border-t border-[#183844] bg-[#061318]/95 px-2 py-2 backdrop-blur-md"
          >
            <div className="grid grid-cols-5 gap-1">
              {bottomNav.map((item) => {
                const Icon = item.icon;
                const active = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreen(item.id)}
                    className={`relative flex flex-col items-center justify-center rounded-xl transition ${
                      easyMode ? 'py-2.5' : 'py-1.5'
                    } ${
                      active
                        ? 'bg-[#FF6B2C] text-slate-950 font-extrabold shadow-sm'
                        : 'text-slate-300 hover:bg-[#0B1D24]'
                    }`}
                  >
                    <div className="relative">
                      <Icon className={easyMode ? 'h-5 w-5' : 'h-4 w-4'} />
                      {item.pulse && !active && (
                        <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-[#FF6B2C] animate-ping" />
                      )}
                      {item.badge && (
                        <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-400 px-1 text-[9px] font-extrabold text-slate-950">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className={`mt-1 ${easyMode ? 'text-[11px]' : 'text-[10px]'} font-bold`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ParkingProvider>
      <VertiParkShell />
    </ParkingProvider>
  );
}
