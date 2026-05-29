import { CLIMATE_HARDWARE } from '../config/climate';

export function nextClimateTick(
  prev: { temperature: number; humidity: number; fanOn: boolean },
  heatBoost = 0,
): { temperature: number; humidity: number; fanOn: boolean } {
  const drift = (Math.random() - 0.48) * 0.35 + heatBoost;
  let temperature = Math.round((prev.temperature + drift) * 10) / 10;
  temperature = Math.max(22, Math.min(32, temperature));

  let humidity = Math.round(prev.humidity + (Math.random() - 0.5) * 2);
  humidity = Math.max(40, Math.min(85, humidity));

  let fanOn = prev.fanOn;
  if (temperature >= CLIMATE_HARDWARE.fanOnTemp) fanOn = true;
  else if (temperature <= CLIMATE_HARDWARE.fanOffTemp) fanOn = false;

  return { temperature, humidity, fanOn };
}

export function noiseFromState(soundState: string, alarmActive: boolean): number {
  if (alarmActive) return 78 + Math.round(Math.random() * 8);
  if (soundState === 'High noise' || soundState === 'warning') return 62 + Math.round(Math.random() * 10);
  return 34 + Math.round(Math.random() * 12);
}
