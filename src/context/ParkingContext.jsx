import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import {
  VEHICLE_TYPES,
  createInitialSlots,
  isSlotCompatible,
  findOptimalSlot,
  calculateParkingCharge,
} from '../data/parkingConfig';
import { playParkingSound, speakParkingAlert } from '../utils/audioFeedback';

const ParkingContext = createContext(null);

function nowStr() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function ParkingProvider({ children }) {
  const [activeScreen, setActiveScreen] = useState('welcome');
  const [userSession, setUserSession] = useState({
    loggedIn: false,
    role: 'driver',
    name: 'Rithish V.',
  });

  const [slots, setSlots] = useState(createInitialSlots);

  const [entryDraft, setEntryDraft] = useState({
    plate: '',
    type: 'sedan',
    owner: '',
    heightM: VEHICLE_TYPES.sedan.heightM,
    lengthM: VEHICLE_TYPES.sedan.lengthM,
    weightKg: VEHICLE_TYPES.sedan.maxWeightKg,
    selectedSlotId: null,
  });

  const [lastParkedTicket, setLastParkedTicket] = useState(null);
  const [pendingExit, setPendingExit] = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);

  const [liftState, setLiftState] = useState({
    active: false,
    mode: null, // 'park' | 'retrieve' | 'move' | 'jog'
    level: 0, // 0 = Bay G, 1..6 = Stack Levels
    targetSlotId: null,
    vehiclePlate: null,
    stageLabel: 'Lift Ready at Ground Bay G',
    etaSeconds: 0,
  });

  const [emergencyStopped, setEmergencyStopped] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [easyMode, setEasyMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [revenueToday, setRevenueToday] = useState(1420);

  const [history, setHistory] = useState([
    {
      id: 1,
      plate: 'TN-09-CX-2045',
      type: 'suv',
      slotId: 'L1-A',
      action: 'Parked',
      time: '08:50 PM',
      amount: null,
    },
    {
      id: 2,
      plate: 'TN-01-EV-7721',
      type: 'ev',
      slotId: 'L1-C',
      action: 'Parked',
      time: '09:37 PM',
      amount: null,
    },
    {
      id: 3,
      plate: 'TN-10-XY-9902',
      type: 'sedan',
      slotId: 'L2-A',
      action: 'Exited',
      time: '09:15 PM',
      amount: 94,
    },
    {
      id: 4,
      plate: 'TN-07-ZZ-5501',
      type: 'hatchback',
      slotId: 'L3-A',
      action: 'Reserved',
      time: '09:45 PM',
      amount: null,
    },
  ]);

  const simTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const inTransitRef = useRef(null); // { vehicle, fallbackSlotId }
  const stateRef = useRef({});

  stateRef.current = {
    slots,
    emergencyStopped,
    soundEnabled,
    voiceEnabled,
    liftState,
    userRole: userSession.role,
  };

  const totalSlots = slots.length;
  const availableCount = slots.filter((s) => s.status === 'available').length;
  const occupiedCount = slots.filter((s) => s.status === 'occupied').length;
  const reservedCount = slots.filter((s) => s.status === 'reserved').length;
  const maintenanceCount = slots.filter((s) => s.status === 'maintenance').length;
  const occupancyPct = Math.round((occupiedCount / totalSlots) * 100);

  const showToast = useCallback((message, type = 'info') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const announce = useCallback((msg) => {
    if (stateRef.current.voiceEnabled) {
      speakParkingAlert(msg, true);
    }
  }, []);

  const clearSimTimer = useCallback(() => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
  }, []);

  const addHistory = useCallback((entry) => {
    setHistory((prev) => [{ id: Date.now() + Math.random(), time: nowStr(), ...entry }, ...prev]);
  }, []);

  const loginUser = useCallback((role, name) => {
    setUserSession({
      loggedIn: true,
      role,
      name: name || (role === 'operator' ? 'Tower Operator' : 'Driver Guest'),
    });
    playParkingSound('success', stateRef.current.soundEnabled);
    setActiveScreen('dashboard');
  }, []);

  const findParkedByPlate = useCallback(
    (query) => {
      const q = (query || '').trim().toUpperCase();
      return slots.filter(
        (s) =>
          s.status === 'occupied' &&
          s.vehicle &&
          (!q ||
            s.vehicle.plate.toUpperCase().includes(q) ||
            s.id.toUpperCase().includes(q) ||
            (s.vehicle.owner || '').toUpperCase().includes(q) ||
            (lastParkedTicket &&
              lastParkedTicket.plate === s.vehicle.plate &&
              lastParkedTicket.ticketId.toUpperCase().includes(q)))
      );
    },
    [slots, lastParkedTicket]
  );

  // Continuous smooth vertical lift travel (Operator only)
  const jogLift = useCallback(
    (delta) => {
      if (stateRef.current.userRole !== 'operator') {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Operator role required for manual lift jog.', 'warning');
        return;
      }
      if (stateRef.current.emergencyStopped) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Emergency Stop active! Reset system first.', 'error');
        return;
      }
      if (stateRef.current.liftState.active && stateRef.current.liftState.mode !== 'jog') {
        showToast('Lift is currently executing a stacking operation.', 'warning');
        return;
      }

      clearSimTimer();

      if (delta === 0) {
        // Return smoothly to Ground Bay G
        if (stateRef.current.liftState.level === 0) {
          showToast('Lift is already at Ground Bay G.', 'info');
          return;
        }
        playParkingSound('lift', stateRef.current.soundEnabled);
        let curr = stateRef.current.liftState.level;
        setLiftState((prev) => ({
          ...prev,
          active: true,
          mode: 'jog',
          stageLabel: `Returning lift to Ground Bay G...`,
          etaSeconds: curr,
        }));
        simTimerRef.current = setInterval(() => {
          if (stateRef.current.emergencyStopped) {
            clearSimTimer();
            return;
          }
          curr -= 1;
          if (curr <= 0) {
            clearSimTimer();
            setLiftState({
              active: false,
              mode: null,
              level: 0,
              targetSlotId: null,
              vehiclePlate: null,
              stageLabel: 'Lift Ready at Ground Bay G',
              etaSeconds: 0,
            });
          } else {
            setLiftState((prev) => ({
              ...prev,
              level: curr,
              etaSeconds: curr,
              stageLabel: `Lowering lift through Level L${curr}...`,
            }));
          }
        }, 450);
        return;
      }

      const dir = delta > 0 ? 1 : -1;
      const startLvl = stateRef.current.liftState.level;
      if ((dir > 0 && startLvl >= 6) || (dir < 0 && startLvl <= 0)) {
        showToast(dir > 0 ? 'Lift already at Top Level L6.' : 'Lift already at Ground Bay G.', 'info');
        return;
      }

      playParkingSound('lift', stateRef.current.soundEnabled);
      let curr = startLvl;
      setLiftState((prev) => ({
        ...prev,
        active: true,
        mode: 'jog',
        stageLabel: dir > 0 ? `Moving Lift Up (L${curr} → L6)...` : `Moving Lift Down (L${curr} → Bay G)...`,
        etaSeconds: dir > 0 ? 6 - curr : curr,
      }));

      simTimerRef.current = setInterval(() => {
        if (stateRef.current.emergencyStopped) {
          clearSimTimer();
          return;
        }
        curr += dir;
        const done = (dir > 0 && curr >= 6) || (dir < 0 && curr <= 0);
        if (done) {
          clearSimTimer();
          setLiftState({
            active: false,
            mode: null,
            level: curr,
            targetSlotId: null,
            vehiclePlate: null,
            stageLabel:
              curr === 0 ? 'Lift Positioned at Ground Bay G' : `Lift Positioned at Top Level L${curr}`,
            etaSeconds: 0,
          });
        } else {
          setLiftState((prev) => ({
            ...prev,
            level: curr,
            etaSeconds: dir > 0 ? 6 - curr : curr,
            stageLabel: dir > 0 ? `Moving Lift Up • Level L${curr}` : `Moving Lift Down • Level L${curr}`,
          }));
        }
      }, 550);
    },
    [clearSimTimer, showToast]
  );

  const stopLiftMotion = useCallback(() => {
    if (stateRef.current.userRole !== 'operator') {
      showToast('Operator role required to stop tower machinery.', 'warning');
      return;
    }
    clearSimTimer();
    setLiftState((prev) => ({
      ...prev,
      active: false,
      mode: null,
      etaSeconds: 0,
      stageLabel: `Lift Halted at ${prev.level === 0 ? 'Bay G' : `Level L${prev.level}`}`,
    }));
    playParkingSound('warning', stateRef.current.soundEnabled);
    showToast('Lift movement stopped.', 'warning');
  }, [clearSimTimer, showToast]);

  // PARK VEHICLE SIMULATION (Driver role, or Operator Check-In of reserved slot)
  const startParkVehicle = useCallback(
    (vehicleInfo, preferredSlotId = null, options = {}) => {
      const fromReservation = Boolean(options?.fromReservation);
      if (!fromReservation && stateRef.current.userRole !== 'driver') {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Switch to Driver App role to park a vehicle.', 'warning');
        return false;
      }
      if (stateRef.current.emergencyStopped) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Emergency Stop active! Reset system before operating lift.', 'error');
        return false;
      }
      if (stateRef.current.liftState.active) {
        showToast('Mechanical lift is currently busy. Please wait.', 'warning');
        return false;
      }

      const cleanPlate = vehicleInfo.plate.trim().toUpperCase();
      if (!cleanPlate) {
        showToast('Enter a valid vehicle number first.', 'warning');
        return false;
      }

      const duplicate = stateRef.current.slots.find(
        (s) => s.status === 'occupied' && s.vehicle?.plate === cleanPlate
      );
      if (duplicate) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast(`Vehicle ${cleanPlate} is already parked at ${duplicate.id}!`, 'error');
        return false;
      }

      const dims = {
        heightM: vehicleInfo.heightM,
        lengthM: vehicleInfo.lengthM,
        weightKg: vehicleInfo.weightKg,
      };

      const targetSlot = preferredSlotId
        ? stateRef.current.slots.find((s) => s.id === preferredSlotId)
        : findOptimalSlot(stateRef.current.slots, vehicleInfo.type, dims);

      if (!targetSlot) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('No compatible slot within vehicle size/weight limits!', 'error');
        return false;
      }

      const slotForCompat =
        fromReservation && targetSlot.status === 'reserved'
          ? { ...targetSlot, status: 'available' }
          : targetSlot;
      const compat = isSlotCompatible(slotForCompat, vehicleInfo.type, dims);
      if (!compat.ok) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast(compat.reason, 'error');
        return false;
      }

      const spec = VEHICLE_TYPES[vehicleInfo.type] || VEHICLE_TYPES.sedan;
      const newVehicle = {
        plate: cleanPlate,
        type: vehicleInfo.type,
        owner: vehicleInfo.owner?.trim() || 'Guest Driver',
        heightM: Number(dims.heightM ?? spec.heightM),
        lengthM: Number(dims.lengthM ?? spec.lengthM),
        weightKg: Number(dims.weightKg ?? spec.maxWeightKg),
        entryTime: Date.now(),
      };

      clearSimTimer();
      setActiveScreen('tower');
      playParkingSound('lift', stateRef.current.soundEnabled);
      announce(`Stacking vehicle ${cleanPlate} to Level ${targetSlot.level}, Bay ${targetSlot.bay}.`);

      let currLvl = 0;
      let phase = 'lifting';
      setLiftState({
        active: true,
        mode: 'park',
        level: 0,
        targetSlotId: targetSlot.id,
        vehiclePlate: cleanPlate,
        stageLabel: `Bay G: Locking ${cleanPlate} onto lift pallet...`,
        etaSeconds: targetSlot.level + 2,
      });

      simTimerRef.current = setInterval(() => {
        if (stateRef.current.emergencyStopped) {
          clearSimTimer();
          return;
        }

        if (phase === 'lifting') {
          if (currLvl < targetSlot.level) {
            currLvl += 1;
            setLiftState({
              active: true,
              mode: 'park',
              level: currLvl,
              targetSlotId: targetSlot.id,
              vehiclePlate: cleanPlate,
              stageLabel: `Elevating to Level ${currLvl} / ${targetSlot.level}...`,
              etaSeconds: Math.max(1, targetSlot.level - currLvl + 1),
            });
          } else {
            phase = 'sliding';
            setLiftState({
              active: true,
              mode: 'park',
              level: currLvl,
              targetSlotId: targetSlot.id,
              vehiclePlate: cleanPlate,
              stageLabel: `Transferring horizontally into ${targetSlot.id}...`,
              etaSeconds: 1,
            });
          }
        } else {
          clearSimTimer();
          const ticket = {
            ticketId: `VP-${Math.floor(1000 + Math.random() * 9000)}`,
            plate: cleanPlate,
            slotId: targetSlot.id,
            type: spec.label,
            time: nowStr(),
          };
          setLastParkedTicket(ticket);
          setSlots((prev) =>
            prev.map((s) =>
              s.id === targetSlot.id
                ? { ...s, status: 'occupied', vehicle: newVehicle, reservation: null }
                : s
            )
          );
          setLiftState({
            active: false,
            mode: null,
            level: 0,
            targetSlotId: null,
            vehiclePlate: null,
            stageLabel: `Lift Ready at Ground Bay G (Parked ${cleanPlate} → ${targetSlot.id})`,
            etaSeconds: 0,
          });
          if (!fromReservation) {
            setEntryDraft({
              plate: '',
              type: 'sedan',
              owner: '',
              heightM: VEHICLE_TYPES.sedan.heightM,
              lengthM: VEHICLE_TYPES.sedan.lengthM,
              weightKg: VEHICLE_TYPES.sedan.maxWeightKg,
              selectedSlotId: null,
            });
          }
          addHistory({
            plate: cleanPlate,
            type: newVehicle.type,
            slotId: targetSlot.id,
            action: 'Parked',
            amount: null,
          });
          playParkingSound('success', stateRef.current.soundEnabled);
          announce(`Vehicle ${cleanPlate} parked successfully at ${targetSlot.id}.`);
          showToast(`Parked ${cleanPlate} at ${targetSlot.id}! Ticket ${ticket.ticketId}`, 'success');
        }
      }, 700);

      return true;
    },
    [clearSimTimer, addHistory, showToast, announce]
  );

  // RETRIEVE VEHICLE SIMULATION
  const startRetrieveVehicle = useCallback(
    (slotId) => {
      if (stateRef.current.emergencyStopped) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Emergency Stop active! Reset system first.', 'error');
        return false;
      }
      if (stateRef.current.liftState.active) {
        showToast('Mechanical lift is currently busy.', 'warning');
        return false;
      }
      if (pendingExit) {
        showToast(`Complete payment for ${pendingExit.vehicle.plate} at Exit Gate first.`, 'warning');
        setActiveScreen('payment');
        return false;
      }

      const targetSlot = stateRef.current.slots.find((s) => s.id === slotId);
      if (!targetSlot || targetSlot.status !== 'occupied' || !targetSlot.vehicle) {
        showToast('Selected slot does not contain a parked vehicle.', 'warning');
        return false;
      }

      const vehicle = targetSlot.vehicle;
      clearSimTimer();
      setActiveScreen('tower');
      playParkingSound('lift', stateRef.current.soundEnabled);
      announce(`Retrieving ${vehicle.plate} from Level ${targetSlot.level}.`);

      let currLvl = 0;
      let phase = 'ascend';
      setLiftState({
        active: true,
        mode: 'retrieve',
        level: 0,
        targetSlotId: targetSlot.id,
        vehiclePlate: vehicle.plate,
        stageLabel: `Dispatching lift from Bay G to ${targetSlot.id}...`,
        etaSeconds: targetSlot.level * 2 + 1,
      });

      simTimerRef.current = setInterval(() => {
        if (stateRef.current.emergencyStopped) {
          clearSimTimer();
          return;
        }

        if (phase === 'ascend') {
          if (currLvl < targetSlot.level) {
            currLvl += 1;
            setLiftState({
              active: true,
              mode: 'retrieve',
              level: currLvl,
              targetSlotId: targetSlot.id,
              vehiclePlate: vehicle.plate,
              stageLabel: `Ascending to Level ${currLvl}...`,
              etaSeconds: targetSlot.level - currLvl + targetSlot.level + 1,
            });
          } else {
            phase = 'extract';
            setLiftState({
              active: true,
              mode: 'retrieve',
              level: currLvl,
              targetSlotId: targetSlot.id,
              vehiclePlate: vehicle.plate,
              stageLabel: `Extracting ${vehicle.plate} from ${targetSlot.id}...`,
              etaSeconds: targetSlot.level + 1,
            });
          }
        } else if (phase === 'extract') {
          phase = 'descend';
          setSlots((prev) =>
            prev.map((s) => (s.id === targetSlot.id ? { ...s, status: 'available', vehicle: null } : s))
          );
          setLiftState({
            active: true,
            mode: 'retrieve',
            level: currLvl,
            targetSlotId: targetSlot.id,
            vehiclePlate: vehicle.plate,
            stageLabel: `Lowering ${vehicle.plate} to Ground Exit Bay G...`,
            etaSeconds: currLvl,
          });
        } else {
          if (currLvl > 0) {
            currLvl -= 1;
            setLiftState({
              active: true,
              mode: 'retrieve',
              level: currLvl,
              targetSlotId: targetSlot.id,
              vehiclePlate: vehicle.plate,
              stageLabel:
                currLvl === 0
                  ? `Arrived at Ground Exit Bay G!`
                  : `Descending through Level ${currLvl}...`,
              etaSeconds: currLvl,
            });
          } else {
            clearSimTimer();
            const charge = calculateParkingCharge(vehicle);
            setPendingExit({ vehicle, fromSlotId: targetSlot.id, charge });
            setLiftState({
              active: false,
              mode: null,
              level: 0,
              targetSlotId: null,
              vehiclePlate: null,
              stageLabel: `Vehicle ${vehicle.plate} docked at Ground Bay G`,
              etaSeconds: 0,
            });
            playParkingSound('success', stateRef.current.soundEnabled);
            if (stateRef.current.userRole === 'driver') {
              announce(`Vehicle ${vehicle.plate} ready at Exit Bay G. Please complete payment.`);
              showToast(`${vehicle.plate} ready for collection at Bay G!`, 'success');
              setActiveScreen('payment');
            } else {
              announce(`Vehicle ${vehicle.plate} dispatched to Exit Bay G.`);
              showToast(`${vehicle.plate} at Exit Bay G — awaiting driver payment or gate release.`, 'success');
            }
          }
        }
      }, 600);

      return true;
    },
    [pendingExit, clearSimTimer, showToast, announce]
  );

  // STACK MANAGEMENT: Move parked vehicle via Ground Bay G (Retrieve to Bay G -> Re-verify -> Stack to Target)
  const moveVehicleBetweenSlots = useCallback(
    (fromSlotId, toSlotId) => {
      if (stateRef.current.userRole !== 'operator') {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Operator role required to move vehicles between levels.', 'warning');
        return false;
      }
      if (stateRef.current.emergencyStopped) {
        showToast('Emergency Stop active! Cannot move vehicles.', 'error');
        return false;
      }
      if (stateRef.current.liftState.active) {
        showToast('Lift is currently busy.', 'warning');
        return false;
      }

      const fromSlot = stateRef.current.slots.find((s) => s.id === fromSlotId);
      const toSlot = stateRef.current.slots.find((s) => s.id === toSlotId);
      if (!fromSlot || fromSlot.status !== 'occupied' || !fromSlot.vehicle) {
        showToast('Source slot is empty.', 'warning');
        return false;
      }
      const compat = isSlotCompatible(toSlot, fromSlot.vehicle.type, fromSlot.vehicle);
      if (!compat.ok) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast(compat.reason, 'error');
        return false;
      }

      const movingVehicle = fromSlot.vehicle;
      inTransitRef.current = { vehicle: movingVehicle, fallbackSlotId: fromSlotId };
      clearSimTimer();
      playParkingSound('lift', stateRef.current.soundEnabled);
      announce(
        `Moving ${movingVehicle.plate} from ${fromSlotId} via Bay G to ${toSlotId}.`
      );

      let currLvl = stateRef.current.liftState.level;
      let phase = currLvl === fromSlot.level ? 'extract' : 'fetch';
      // Phases: 'fetch' (to fromSlot.level) -> 'extract' -> 'toBayG' (descend to 0) -> 'verifyBayG' -> 'ascendTarget' -> 'insertTarget'

      setLiftState({
        active: true,
        mode: 'move',
        level: currLvl,
        targetSlotId: toSlotId,
        vehiclePlate: movingVehicle.plate,
        stageLabel: `Dispatching lift to ${fromSlotId}...`,
        etaSeconds: Math.abs(fromSlot.level - currLvl) + fromSlot.level + toSlot.level + 2,
      });

      simTimerRef.current = setInterval(() => {
        if (stateRef.current.emergencyStopped) {
          clearSimTimer();
          return;
        }

        if (phase === 'fetch') {
          if (currLvl !== fromSlot.level) {
            currLvl += fromSlot.level > currLvl ? 1 : -1;
            setLiftState((prev) => ({
              ...prev,
              level: currLvl,
              stageLabel: `Moving lift to ${fromSlotId} (L${currLvl})...`,
              etaSeconds: Math.max(1, prev.etaSeconds - 1),
            }));
          } else {
            phase = 'extract';
            setSlots((prev) =>
              prev.map((s) => (s.id === fromSlotId ? { ...s, status: 'available', vehicle: null } : s))
            );
            setLiftState((prev) => ({
              ...prev,
              level: currLvl,
              stageLabel: `Retrieved ${movingVehicle.plate} from ${fromSlotId} → lowering to Bay G...`,
              etaSeconds: currLvl + toSlot.level + 2,
            }));
          }
        } else if (phase === 'extract') {
          setSlots((prev) =>
            prev.map((s) => (s.id === fromSlotId ? { ...s, status: 'available', vehicle: null } : s))
          );
          phase = 'toBayG';
          setLiftState((prev) => ({
            ...prev,
            level: currLvl,
            stageLabel: `Retrieved ${movingVehicle.plate} → descending to Bay G...`,
            etaSeconds: currLvl + toSlot.level + 2,
          }));
        } else if (phase === 'toBayG') {
          if (currLvl > 0) {
            currLvl -= 1;
            setLiftState((prev) => ({
              ...prev,
              level: currLvl,
              stageLabel:
                currLvl === 0
                  ? `Bay G: Checking weight (${movingVehicle.weightKg}kg) & height (${movingVehicle.heightM}m)...`
                  : `Lowering ${movingVehicle.plate} to Bay G (L${currLvl})...`,
              etaSeconds: currLvl + toSlot.level + 1,
            }));
            if (currLvl === 0) {
              phase = 'verifyBayG';
            }
          } else {
            phase = 'verifyBayG';
          }
        } else if (phase === 'verifyBayG') {
          phase = 'ascendTarget';
          setLiftState((prev) => ({
            ...prev,
            level: 0,
            stageLabel: `Bay G Verified (${VEHICLE_TYPES[movingVehicle.type]?.label}) → lifting to ${toSlotId}...`,
            etaSeconds: toSlot.level + 1,
          }));
        } else if (phase === 'ascendTarget') {
          if (currLvl < toSlot.level) {
            currLvl += 1;
            setLiftState((prev) => ({
              ...prev,
              level: currLvl,
              stageLabel: `Elevating ${movingVehicle.plate} to ${toSlotId} (L${currLvl})...`,
              etaSeconds: Math.max(1, toSlot.level - currLvl + 1),
            }));
          } else {
            phase = 'insertTarget';
            setLiftState((prev) => ({
              ...prev,
              level: currLvl,
              stageLabel: `Placing ${movingVehicle.plate} into ${toSlotId}...`,
              etaSeconds: 1,
            }));
          }
        } else {
          clearSimTimer();
          inTransitRef.current = null;
          setSlots((prev) =>
            prev.map((s) =>
              s.id === toSlotId ? { ...s, status: 'occupied', vehicle: movingVehicle } : s
            )
          );
          setLiftState({
            active: false,
            mode: null,
            level: 0,
            targetSlotId: null,
            vehiclePlate: null,
            stageLabel: `Lift Ready at Bay G (Moved ${movingVehicle.plate}: ${fromSlotId} → ${toSlotId})`,
            etaSeconds: 0,
          });
          addHistory({
            plate: movingVehicle.plate,
            type: movingVehicle.type,
            slotId: `${fromSlotId} → Bay G → ${toSlotId}`,
            action: 'Moved',
            amount: null,
          });
          playParkingSound('success', stateRef.current.soundEnabled);
          showToast(`Moved ${movingVehicle.plate} via Bay G to ${toSlotId}!`, 'success');
        }
      }, 520);

      return true;
    },
    [clearSimTimer, addHistory, showToast, announce]
  );

  // Shift a parked vehicle 1 level up (+1) or down (-1) to the nearest compatible free bay
  const shiftVehicleStep = useCallback(
    (fromSlotId, direction) => {
      if (stateRef.current.userRole !== 'operator') {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Operator role required to shift stacked vehicles.', 'warning');
        return null;
      }
      const fromSlot = stateRef.current.slots.find((s) => s.id === fromSlotId);
      if (!fromSlot || fromSlot.status !== 'occupied' || !fromSlot.vehicle) {
        showToast('Select a parked vehicle first.', 'warning');
        return null;
      }

      const candidates = stateRef.current.slots
        .filter((s) => {
          const dirOk = direction > 0 ? s.level > fromSlot.level : s.level < fromSlot.level;
          return dirOk && isSlotCompatible(s, fromSlot.vehicle.type, fromSlot.vehicle).ok;
        })
        .sort((a, b) => {
          const distA = Math.abs(a.level - fromSlot.level);
          const distB = Math.abs(b.level - fromSlot.level);
          if (distA !== distB) return distA - distB;
          // Prefer same bay column (e.g. L1-A -> L2-A)
          if ((a.bay === fromSlot.bay) !== (b.bay === fromSlot.bay)) {
            return a.bay === fromSlot.bay ? -1 : 1;
          }
          return a.bay.localeCompare(b.bay);
        });

      if (candidates.length === 0) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast(
          direction > 0
            ? `No compatible free bay above Level ${fromSlot.level}.`
            : `No compatible free bay below Level ${fromSlot.level}.`,
          'warning'
        );
        return null;
      }

      const target = candidates[0];
      const ok = moveVehicleBetweenSlots(fromSlotId, target.id);
      return ok ? target.id : null;
    },
    [moveVehicleBetweenSlots, showToast]
  );

  // BOOKING / RESERVATION (Driver role only)
  const reserveSlot = useCallback(
    (slotId, reservationInfo) => {
      if (stateRef.current.userRole !== 'driver') {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Switch to Driver App role to book a slot.', 'warning');
        return false;
      }
      const slot = stateRef.current.slots.find((s) => s.id === slotId);
      const compat = isSlotCompatible(slot, reservationInfo.type);
      if (!compat.ok) {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast(compat.reason, 'error');
        return false;
      }
      const cleanPlate = reservationInfo.plate.trim().toUpperCase();
      if (!cleanPlate) {
        showToast('Enter vehicle number to reserve slot.', 'warning');
        return false;
      }

      setSlots((prev) =>
        prev.map((s) =>
          s.id === slotId
            ? {
                ...s,
                status: 'reserved',
                reservation: {
                  plate: cleanPlate,
                  type: reservationInfo.type,
                  owner: reservationInfo.owner || 'Reserved Driver',
                  window: reservationInfo.window || 'Next 1 Hour',
                },
              }
            : s
        )
      );
      addHistory({
        plate: cleanPlate,
        type: reservationInfo.type,
        slotId,
        action: 'Reserved',
        amount: null,
      });
      playParkingSound('success', stateRef.current.soundEnabled);
      announce(`Slot ${slotId} reserved for ${cleanPlate}.`);
      showToast(`Reserved ${slotId} for ${cleanPlate}`, 'success');
      return true;
    },
    [addHistory, showToast, announce]
  );

  const cancelReservation = useCallback(
    (slotId) => {
      setSlots((prev) =>
        prev.map((s) =>
          s.id === slotId && s.status === 'reserved'
            ? { ...s, status: 'available', reservation: null }
            : s
        )
      );
      showToast(`Reservation cleared for ${slotId}`, 'info');
    },
    [showToast]
  );

  const checkInReservation = useCallback(
    (slotId) => {
      const slot = stateRef.current.slots.find((s) => s.id === slotId);
      if (!slot || slot.status !== 'reserved' || !slot.reservation) return false;
      const res = slot.reservation;
      return startParkVehicle(
        { plate: res.plate, type: res.type, owner: res.owner },
        slotId,
        { fromReservation: true }
      );
    },
    [startParkVehicle]
  );

  const releaseExitGateByOperator = useCallback(() => {
    if (stateRef.current.userRole !== 'operator' || !pendingExit) return;
    const { vehicle, fromSlotId } = pendingExit;
    addHistory({
      plate: vehicle.plate,
      type: vehicle.type,
      slotId: fromSlotId,
      action: 'Exited',
      amount: 0,
    });
    setPendingExit(null);
    playParkingSound('success', stateRef.current.soundEnabled);
    announce(`Exit gate released by operator for ${vehicle.plate}.`);
    showToast(`Gate released for ${vehicle.plate} (Operator clearance).`, 'success');
  }, [pendingExit, addHistory, showToast, announce]);

  const completePayment = useCallback(
    (method = 'UPI') => {
      if (stateRef.current.userRole !== 'driver') {
        showToast('Billing & gate payment is only for Driver App role.', 'warning');
        return;
      }
      if (!pendingExit) return;
      const { vehicle, fromSlotId, charge } = pendingExit;
      setRevenueToday((r) => r + charge.total);
      setLastReceipt({
        receiptId: `VP-${Math.floor(100000 + Math.random() * 900000)}`,
        plate: vehicle.plate,
        type: VEHICLE_TYPES[vehicle.type]?.label || vehicle.type,
        slotId: fromSlotId,
        method,
        paidAt: nowStr(),
        ...charge,
      });
      addHistory({
        plate: vehicle.plate,
        type: vehicle.type,
        slotId: fromSlotId,
        action: 'Exited',
        amount: charge.total,
      });
      setPendingExit(null);
      playParkingSound('success', stateRef.current.soundEnabled);
      announce(`Payment received via ${method}. Exit gate open. Safe drive.`);
      showToast(`Paid ₹${charge.total} via ${method}. Driver collection confirmed!`, 'success');
    },
    [pendingExit, addHistory, showToast, announce]
  );

  const triggerEmergencyStop = useCallback(() => {
    clearSimTimer();
    setEmergencyStopped(true);
    setLiftState((prev) => ({
      ...prev,
      active: false,
      stageLabel: 'EMERGENCY STOP ENGAGED — MOTORS LOCKED',
      etaSeconds: 0,
    }));
    playParkingSound('emergency', stateRef.current.soundEnabled);
    announce('Emergency stop activated. All mechanical lifts halted.');
    showToast('EMERGENCY STOP ACTIVATED!', 'error');
  }, [clearSimTimer, showToast, announce]);

  const resetEmergencyStop = useCallback(() => {
    if (stateRef.current.userRole !== 'operator') {
      playParkingSound('warning', stateRef.current.soundEnabled);
      showToast('Only Tower Operator can reset Emergency Stop.', 'error');
      return;
    }
    if (inTransitRef.current) {
      const { vehicle, fallbackSlotId } = inTransitRef.current;
      setSlots((prev) =>
        prev.map((s) =>
          s.id === fallbackSlotId && s.status === 'available'
            ? { ...s, status: 'occupied', vehicle }
            : s
        )
      );
      inTransitRef.current = null;
    }
    setEmergencyStopped(false);
    setLiftState({
      active: false,
      mode: null,
      level: 0,
      targetSlotId: null,
      vehiclePlate: null,
      stageLabel: 'Lift Ready at Ground Bay G',
      etaSeconds: 0,
    });
    playParkingSound('success', stateRef.current.soundEnabled);
    announce('System safety checks passed. Stack tower online.');
    showToast('Emergency cleared. Tower operational.', 'success');
  }, [showToast, announce]);

  const toggleSlotMaintenance = useCallback(
    (slotId) => {
      if (stateRef.current.userRole !== 'operator') {
        playParkingSound('warning', stateRef.current.soundEnabled);
        showToast('Operator role required to change bay maintenance.', 'warning');
        return;
      }
      setSlots((prev) =>
        prev.map((s) => {
          if (s.id !== slotId) return s;
          if (s.status === 'occupied') {
            showToast('Cannot set occupied slot to maintenance. Retrieve car first.', 'warning');
            return s;
          }
          const nextStatus = s.status === 'maintenance' ? 'available' : 'maintenance';
          showToast(`${slotId} marked ${nextStatus}`, 'info');
          return { ...s, status: nextStatus, reservation: null };
        })
      );
    },
    [showToast]
  );

  useEffect(() => {
    return () => {
      clearSimTimer();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [clearSimTimer]);

  return (
    <ParkingContext.Provider
      value={{
        activeScreen,
        setActiveScreen,
        userSession,
        loginUser,
        slots,
        totalSlots,
        availableCount,
        occupiedCount,
        reservedCount,
        maintenanceCount,
        occupancyPct,
        entryDraft,
        setEntryDraft,
        lastParkedTicket,
        setLastParkedTicket,
        pendingExit,
        lastReceipt,
        setLastReceipt,
        liftState,
        emergencyStopped,
        soundEnabled,
        setSoundEnabled,
        voiceEnabled,
        setVoiceEnabled,
        easyMode,
        setEasyMode,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
        revenueToday,
        history,
        findParkedByPlate,
        jogLift,
        stopLiftMotion,
        startParkVehicle,
        startRetrieveVehicle,
        moveVehicleBetweenSlots,
        shiftVehicleStep,
        reserveSlot,
        cancelReservation,
        checkInReservation,
        completePayment,
        releaseExitGateByOperator,
        triggerEmergencyStop,
        resetEmergencyStop,
        toggleSlotMaintenance,
      }}
    >
      {children}
    </ParkingContext.Provider>
  );
}

export function useParking() {
  const ctx = useContext(ParkingContext);
  if (!ctx) throw new Error('useParking must be used inside ParkingProvider');
  return ctx;
}
