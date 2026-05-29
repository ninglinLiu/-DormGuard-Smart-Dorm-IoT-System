import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  AUTO_LOCK_SECONDS,
  CORRECT_PIN,
  MAX_AUDIT_EVENTS,
  PAGE_KEY_MAP,
  SENSOR_CONFIGS,
} from '../config/sensors';
import { CLIMATE_HARDWARE } from '../config/climate';
import { nextClimateTick, noiseFromState } from '../utils/climateSim';
import type {
  ActivePage,
  AuditEvent,
  ClimateReadings,
  LockState,
  SensorRuntime,
  SensorStatus,
  TwinViewMode,
} from '../types';

function createInitialSensors(): Record<string, SensorRuntime> {
  const now = new Date();
  return Object.fromEntries(
    SENSOR_CONFIGS.map((s) => [
      s.id,
      {
        status: 'watching' as SensorStatus,
        qualitativeState:
          s.id === 'climate'
            ? 'Comfortable'
            : s.id === 'light'
              ? 'On'
              : s.id === 'sound'
                ? 'Quiet'
                : 'Clear',
        lastUpdated: now,
      },
    ]),
  );
}

function createEventId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

interface SystemContextValue {
  lockState: LockState;
  pinInput: number[];
  alarmActive: boolean;
  alarmMuted: boolean;
  activePage: ActivePage;
  selectedSensorId: string | null;
  inactivitySeconds: number;
  auditLog: AuditEvent[];
  sensors: Record<string, SensorRuntime>;
  lcdMessage: string;
  lightOn: boolean;
  doorOpen: boolean;
  demoStarted: boolean;
  isUnlocked: boolean;
  twinViewMode: TwinViewMode;
  climate: ClimateReadings;
  noiseDb: number;
  setTwinViewMode: (mode: TwinViewMode) => void;
  toggleSmartLight: () => void;
  toggleDoor: () => void;
  boostTemperature: () => void;
  clearSensorAlert: (sensorId: string) => void;
  runEmergencyDemo: () => void;
  handleKeypad: (key: string) => void;
  selectSensor: (id: string) => void;
  triggerSensorAction: (sensorId: string, actionId: string) => void;
  startDemo: () => void;
  resetInactivity: () => void;
}

const SystemContext = createContext<SystemContextValue | null>(null);

export function SystemProvider({ children }: { children: ReactNode }) {
  const [lockState, setLockState] = useState<LockState>('unlocked');
  const [pinInput, setPinInput] = useState<number[]>([]);
  const [alarmActive, setAlarmActive] = useState(false);
  const [alarmMuted, setAlarmMuted] = useState(false);
  const [activePage, setActivePage] = useState<ActivePage>('overview');
  const [selectedSensorId, setSelectedSensorId] = useState<string | null>(null);
  const [inactivitySeconds, setInactivitySeconds] = useState(AUTO_LOCK_SECONDS);
  const [auditLog, setAuditLog] = useState<AuditEvent[]>([]);
  const [sensors, setSensors] = useState(createInitialSensors);
  const [lcdMessage, setLcdMessage] = useState('PIR: Clear');
  const [lightOn, setLightOn] = useState(true);
  const [doorOpen, setDoorOpen] = useState(false);
  const [demoStarted, setDemoStarted] = useState(false);
  const [twinViewMode, setTwinViewMode] = useState<TwinViewMode>('lifestyle');
  const [climate, setClimate] = useState<ClimateReadings>({
    temperature: 26.2,
    humidity: 58,
    fanOn: false,
    dhtError: false,
    lcdPage: 0,
  });
  const [noiseDb, setNoiseDb] = useState(38);
  const pinInputRef = useRef<number[]>([]);

  const isUnlocked = lockState === 'unlocked';

  const addAuditEvent = useCallback(
    (eventType: string, message: string, severity: AuditEvent['severity'] = 'info') => {
      const event: AuditEvent = {
        id: createEventId(),
        timestamp: new Date(),
        eventType,
        severity,
        message,
      };
      setAuditLog((prev) => [event, ...prev].slice(0, MAX_AUDIT_EVENTS));
    },
    [],
  );

  const resetInactivity = useCallback(() => {
    setInactivitySeconds(AUTO_LOCK_SECONDS);
  }, []);

  const lockSystem = useCallback(
    (reason: 'manual' | 'auto') => {
      setLockState('locked');
      setPinInput([]);
      pinInputRef.current = [];
      setLcdMessage('System Locked');
      addAuditEvent(
        reason === 'auto' ? 'Auto Lock' : 'Manual Lock',
        reason === 'auto' ? 'Session expired — system auto locked' : 'Control panel locked manually',
        reason === 'auto' ? 'warning' : 'info',
      );
    },
    [addAuditEvent],
  );

  const unlockSystem = useCallback(() => {
    setLockState('unlocked');
    setPinInput([]);
    pinInputRef.current = [];
    setLcdMessage('Unlocked!');
    resetInactivity();
    addAuditEvent('System Unlocked', 'Valid PIN entered — access granted', 'info');
    setTimeout(() => {
      setLcdMessage('PIR: Clear');
    }, 2000);
  }, [addAuditEvent, resetInactivity]);

  const denyAccess = useCallback(() => {
    setPinInput([]);
    pinInputRef.current = [];
    setLcdMessage('Access denied. Try again.');
    addAuditEvent('Wrong PIN Attempt', 'Invalid access code entered', 'warning');
    setTimeout(() => {
      setLcdMessage((current) =>
        current === 'Access denied. Try again.' ? 'System Locked' : current,
      );
    }, 2000);
  }, [addAuditEvent]);

  const updateSensor = useCallback(
    (id: string, patch: Partial<SensorRuntime> & { status?: SensorStatus }) => {
      setSensors((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          ...patch,
          lastUpdated: new Date(),
        },
      }));
    },
    [],
  );

  const activateAlarm = useCallback(() => {
    setAlarmActive(true);
    setAlarmMuted(false);
    updateSensor('buzzer', { status: 'alarm', qualitativeState: 'ACTIVE' });
    setLcdMessage('Alarm: ACTIVE');
    addAuditEvent('Alarm Test Started', 'Buzzer and LED alarm activated', 'critical');
  }, [addAuditEvent, updateSensor]);

  const silenceAlarm = useCallback(() => {
    setAlarmActive(false);
    setAlarmMuted(true);
    updateSensor('buzzer', { status: 'muted', qualitativeState: 'Silenced' });
    setLcdMessage('Alarm Muted');
    addAuditEvent('Emergency Silence', 'All alarms silenced via emergency stop', 'warning');
    setTimeout(() => {
      updateSensor('buzzer', { status: 'watching', qualitativeState: 'Standby' });
    }, 1500);
  }, [addAuditEvent, updateSensor]);

  const handlePinDigit = useCallback(
    (digit: number) => {
      const next = [...pinInputRef.current, digit];
      pinInputRef.current = next;
      setPinInput(next);

      if (next.length > CORRECT_PIN.length) {
        denyAccess();
        return;
      }

      const expected = CORRECT_PIN[next.length - 1];
      if (digit !== expected) {
        denyAccess();
        return;
      }

      if (next.length === CORRECT_PIN.length) {
        unlockSystem();
      }
    },
    [denyAccess, unlockSystem],
  );

  const openPage = useCallback(
    (page: ActivePage) => {
      setActivePage(page);
      resetInactivity();

      if (page === 'audit') {
        setLcdMessage('Audit Log');
        setSelectedSensorId(null);
        return;
      }

      const config = SENSOR_CONFIGS.find((s) => s.id === page);
      if (config) {
        setSelectedSensorId(config.id);
        const runtime = sensors[config.id];
        setLcdMessage(
          runtime?.status === 'alarm' || runtime?.status === 'warning'
            ? config.lcdAlarm
            : config.lcdNormal,
        );
      }
    },
    [resetInactivity, sensors],
  );

  const handleKeypad = useCallback(
    (key: string) => {
      if (key === 'OK') {
        if (lockState === 'unlocked') {
          lockSystem('manual');
        }
        return;
      }

      if (key === '#') {
        silenceAlarm();
        if (lockState === 'unlocked') resetInactivity();
        return;
      }

      if (lockState === 'locked') {
        if (/^[0-9]$/.test(key)) {
          handlePinDigit(Number(key));
        }
        return;
      }

      resetInactivity();

      if (key === '*') {
        activateAlarm();
        return;
      }

      if (key === '0') {
        openPage('audit');
        return;
      }

      if (key in PAGE_KEY_MAP) {
        openPage(PAGE_KEY_MAP[key]);
      }
    },
    [
      activateAlarm,
      handlePinDigit,
      lockState,
      lockSystem,
      openPage,
      resetInactivity,
      silenceAlarm,
    ],
  );

  const selectSensor = useCallback(
    (id: string) => {
      setSelectedSensorId(id);
      resetInactivity();

      const pageMap: Record<string, ActivePage> = {
        pir: 'pir',
        sound: 'sound',
        flame: 'flame',
        gas: 'gas',
        climate: 'temp',
        light: 'light',
        buzzer: 'buzzer',
        lcd: 'lcd',
      };

      const page = pageMap[id] ?? 'overview';
      setActivePage(page);

      const config = SENSOR_CONFIGS.find((s) => s.id === id);
      const runtime = sensors[id];
      if (config && runtime) {
        setLcdMessage(
          runtime.status === 'alarm' || runtime.status === 'warning'
            ? config.lcdAlarm
            : config.lcdNormal,
        );
      }
    },
    [resetInactivity, sensors],
  );

  const toggleSmartLight = useCallback(() => {
    setLightOn((on) => {
      const next = !on;
      updateSensor('light', { status: 'normal', qualitativeState: next ? 'On' : 'Off' });
      setLcdMessage(next ? 'Light: On' : 'Light: Off');
      addAuditEvent('Smart Light', next ? 'Ceiling light turned on' : 'Ceiling light turned off', 'info');
      return next;
    });
    resetInactivity();
  }, [addAuditEvent, resetInactivity, updateSensor]);

  const toggleDoor = useCallback(() => {
    setDoorOpen((open) => {
      const next = !open;
      setLcdMessage(next ? 'Door: Open' : 'Door: Closed');
      addAuditEvent(
        'Door Control',
        next ? 'Main door opened remotely' : 'Main door closed and secured',
        'info',
      );
      return next;
    });
    resetInactivity();
  }, [addAuditEvent, resetInactivity]);

  const clearSensorAlert = useCallback(
    (sensorId: string) => {
      const config = SENSOR_CONFIGS.find((s) => s.id === sensorId);
      if (!config) return;

      const defaultState =
        sensorId === 'sound'
          ? 'Quiet'
          : sensorId === 'gas'
            ? 'Normal'
            : sensorId === 'climate'
              ? `T ${climate.temperature.toFixed(1)}°C · H ${climate.humidity}%`
              : 'Clear';

      updateSensor(sensorId, { status: 'watching', qualitativeState: defaultState });
      setLcdMessage(config.lcdNormal);
      addAuditEvent(`${config.shortName} Reset`, `${config.shortName} alert cleared`, 'info');
      resetInactivity();
    },
    [addAuditEvent, climate.humidity, climate.temperature, resetInactivity, updateSensor],
  );

  const runEmergencyDemo = useCallback(() => {
    updateSensor('flame', { status: 'alarm', qualitativeState: 'Flame detected' });
    updateSensor('gas', { status: 'warning', qualitativeState: 'Elevated' });
    setLightOn(true);
    updateSensor('light', { status: 'warning', qualitativeState: 'Safety mode' });
    activateAlarm();
    setLcdMessage('Flame: ALERT');
    addAuditEvent(
      'Emergency Demo',
      'Full emergency scenario — flame, gas warning, alarm, safety lighting',
      'critical',
    );
    resetInactivity();
  }, [activateAlarm, addAuditEvent, resetInactivity, updateSensor]);

  const boostTemperature = useCallback(() => {
    setClimate((c) => {
      const next = { ...c, ...nextClimateTick(c, 1.2) };
      updateSensor('climate', {
        status: next.fanOn ? 'warning' : 'watching',
        qualitativeState: next.fanOn
          ? `T ${next.temperature}°C · Fan ON`
          : `T ${next.temperature}°C · H ${next.humidity}%`,
      });
      if (next.fanOn && !c.fanOn) {
        addAuditEvent('Auto Fan ON', `Temp ≥ ${CLIMATE_HARDWARE.fanOnTemp}°C — relay D8 closed`, 'info');
      }
      return next;
    });
    resetInactivity();
  }, [addAuditEvent, resetInactivity, updateSensor]);

  const triggerSensorAction = useCallback(
    (sensorId: string, actionId: string) => {
      resetInactivity();

      const config = SENSOR_CONFIGS.find((s) => s.id === sensorId);
      if (!config) return;

      switch (actionId) {
        case 'trigger': {
          if (sensorId === 'pir') {
            updateSensor('pir', { status: 'alarm', qualitativeState: 'Person detected' });
            setLcdMessage('PIR: *** PERSON **');
            addAuditEvent('PIR Detection', 'Motion detected in entry zone', 'warning');
            setTimeout(() => {
              updateSensor('pir', { status: 'watching', qualitativeState: 'Clear' });
              if (activePage === 'pir') setLcdMessage('PIR: Clear');
            }, 5000);
          } else if (sensorId === 'gas') {
            updateSensor('gas', { status: 'warning', qualitativeState: 'Elevated' });
            setLcdMessage('Gas: Elevated');
            addAuditEvent('Gas Warning', 'Air quality elevated — ventilation advised', 'warning');
          } else if (sensorId === 'flame') {
            updateSensor('flame', { status: 'alarm', qualitativeState: 'Flame detected' });
            setLcdMessage('Flame: ALERT');
            addAuditEvent('Flame Alert', 'Flame signature detected near desk area', 'critical');
          } else if (sensorId === 'sound') {
            updateSensor('sound', { status: 'warning', qualitativeState: 'High noise' });
            setLcdMessage('Sound: High Noise');
            addAuditEvent('Noise Alert', 'Ambient noise above quiet-hours threshold', 'warning');
          } else if (sensorId === 'climate') {
            boostTemperature();
          } else if (sensorId === 'light') {
            updateSensor('light', { status: 'warning', qualitativeState: 'Safety mode' });
            setLightOn(true);
            setLcdMessage('Light: Safety Mode');
            addAuditEvent('Safety Lighting', 'Relay activated safety lighting mode', 'info');
          } else if (sensorId === 'lcd') {
            setLcdMessage('LCD: Ready');
            addAuditEvent('Display Refresh', 'LCD panel updated with current status', 'info');
          }
          break;
        }
        case 'toggle':
          if (sensorId === 'climate' || sensorId === 'light') {
            toggleSmartLight();
          } else {
            setLightOn((on) => {
              const next = !on;
              updateSensor('light', {
                status: 'normal',
                qualitativeState: next ? 'On' : 'Off',
              });
              setLcdMessage(next ? 'Light: On' : 'Light: Off');
              addAuditEvent('Lighting Toggle', next ? 'Room light turned on' : 'Room light turned off', 'info');
              return next;
            });
          }
          break;
        case 'test':
          activateAlarm();
          break;
        case 'silence':
          silenceAlarm();
          break;
        default:
          break;
      }

      selectSensor(sensorId);
    },
    [
      activateAlarm,
      activePage,
      addAuditEvent,
      resetInactivity,
      selectSensor,
      silenceAlarm,
      boostTemperature,
      toggleSmartLight,
    ],
  );

  const startDemo = useCallback(() => {
    setDemoStarted(true);
    document.getElementById('digital-twin')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setClimate((c) => ({ ...c, ...nextClimateTick(c) }));
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    updateSensor('climate', {
      status: climate.fanOn ? 'warning' : 'watching',
      qualitativeState: `T ${climate.temperature.toFixed(1)}°C · H ${climate.humidity}% · Fan ${climate.fanOn ? 'ON' : 'OFF'}`,
    });
  }, [climate.temperature, climate.humidity, climate.fanOn, updateSensor]);

  useEffect(() => {
    const lcdTimer = setInterval(() => {
      setClimate((c) => ({ ...c, lcdPage: c.lcdPage === 0 ? 1 : 0 }));
    }, 4000);
    return () => clearInterval(lcdTimer);
  }, []);

  useEffect(() => {
    const soundState = sensors.sound?.qualitativeState ?? 'Quiet';
    setNoiseDb(noiseFromState(soundState, alarmActive));
  }, [sensors.sound, alarmActive]);

  useEffect(() => {
    if (lockState !== 'unlocked') return;

    const timer = setInterval(() => {
      setInactivitySeconds((prev) => {
        if (prev <= 1) {
          lockSystem('auto');
          return AUTO_LOCK_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [lockState, lockSystem]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      const keyMap: Record<string, string> = {
        Enter: 'OK',
        '*': '*',
        '#': '#',
        '0': '0',
        '1': '1',
        '2': '2',
        '3': '3',
        '4': '4',
        '5': '5',
        '6': '6',
        '7': '7',
        '8': '8',
        '9': '9',
      };

      if (keyMap[e.key]) {
        e.preventDefault();
        handleKeypad(keyMap[e.key]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeypad]);

  const value = useMemo<SystemContextValue>(
    () => ({
      lockState,
      pinInput,
      alarmActive,
      alarmMuted,
      activePage,
      selectedSensorId,
      inactivitySeconds,
      auditLog,
      sensors,
      lcdMessage,
      lightOn,
      doorOpen,
      demoStarted,
      isUnlocked,
      twinViewMode,
      climate,
      noiseDb,
      setTwinViewMode,
      toggleSmartLight,
      toggleDoor,
      boostTemperature,
      clearSensorAlert,
      runEmergencyDemo,
      handleKeypad,
      selectSensor,
      triggerSensorAction,
      startDemo,
      resetInactivity,
    }),
    [
      lockState,
      pinInput,
      alarmActive,
      alarmMuted,
      activePage,
      selectedSensorId,
      inactivitySeconds,
      auditLog,
      sensors,
      lcdMessage,
      lightOn,
      doorOpen,
      demoStarted,
      isUnlocked,
      twinViewMode,
      climate,
      noiseDb,
      toggleSmartLight,
      toggleDoor,
      boostTemperature,
      clearSensorAlert,
      runEmergencyDemo,
      handleKeypad,
      selectSensor,
      triggerSensorAction,
      startDemo,
      resetInactivity,
    ],
  );

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>;
}

export function useSystem() {
  const ctx = useContext(SystemContext);
  if (!ctx) throw new Error('useSystem must be used within SystemProvider');
  return ctx;
}
