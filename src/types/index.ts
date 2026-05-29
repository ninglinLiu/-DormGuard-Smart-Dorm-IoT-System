export type SensorStatus = 'normal' | 'watching' | 'warning' | 'alarm' | 'muted';

export type LockState = 'locked' | 'unlocked';

export type ActivePage =
  | 'overview'
  | 'pir'
  | 'sound'
  | 'flame'
  | 'gas'
  | 'temp'
  | 'light'
  | 'buzzer'
  | 'lcd'
  | 'audit';

export type TwinViewMode = 'lifestyle' | 'circuit';

export interface ClimateReadings {
  temperature: number;
  humidity: number;
  fanOn: boolean;
  dhtError: boolean;
  lcdPage: 0 | 1;
}

export type EventSeverity = 'info' | 'warning' | 'critical';

export interface SensorConfig {
  id: string;
  nameKey: string;
  shortName: string;
  type: string;
  pageKey?: '1' | '2' | '3' | '4';
  locationInDorm: { x: number; y: number; z: number };
  descKey: string;
  privacyKey: string;
  lcdNormal: string;
  lcdAlarm: string;
  actions: { id: string; labelKey: string }[];
}

export interface SensorRuntime {
  status: SensorStatus;
  qualitativeState: string;
  lastUpdated: Date;
}

export interface AuditEvent {
  id: string;
  timestamp: Date;
  eventType: string;
  severity: EventSeverity;
  message: string;
}

export type DemoStepId = 'access' | 'overview' | 'test' | 'alarm' | 'audit' | 'autolock';

export interface DemoStep {
  id: DemoStepId;
}
