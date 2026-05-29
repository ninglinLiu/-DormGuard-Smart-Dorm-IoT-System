import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import { CLIMATE_HARDWARE } from '../../config/climate';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import { CanvasErrorBoundary, canUseWebGL } from './CanvasErrorBoundary';
import { DormFallback } from './DormFallback';
import { LifestyleScene } from './LifestyleScene';
import './LifestyleRoom.css';

function GaugeBar({ value, max, color }: { value: number; max: number; color: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="gauge-bar">
      <div className="gauge-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

function LifestyleHud() {
  const {
    climate,
    noiseDb,
    sensors,
    selectedSensorId,
    selectSensor,
    alarmActive,
  } = useSystem();
  const { t } = useI18n();

  const flameAlert = sensors.flame?.status === 'alarm';
  const gasWarn = sensors.gas?.status === 'warning' || sensors.gas?.status === 'alarm';
  const pirActive = sensors.pir?.status === 'alarm';
  const fanState = climate.fanOn ? t('hud.fanOn') : t('hud.fanOff');

  return (
    <div className="room-hud">
      <button
        type="button"
        className={`hud-panel temp-panel ${selectedSensorId === 'climate' ? 'selected' : ''}`}
        style={{ top: '12%', left: '4%' }}
        onClick={() => selectSensor('climate')}
      >
        <span className="hud-label">{t('hud.temp')}</span>
        <span className="hud-value">{climate.temperature.toFixed(1)}°C</span>
        <GaugeBar value={climate.temperature} max={35} color="#e85a5a" />
        <span className="hud-sub">
          {t('hud.fanPin', {
            pin: CLIMATE_HARDWARE.dhtPin,
            state: fanState,
            temp: CLIMATE_HARDWARE.fanOnTemp,
          })}
        </span>
      </button>

      <button
        type="button"
        className={`hud-panel hum-panel ${selectedSensorId === 'climate' ? 'selected' : ''}`}
        style={{ top: '12%', left: '22%' }}
        onClick={() => selectSensor('climate')}
      >
        <span className="hud-label">{t('hud.humidity')}</span>
        <span className="hud-value">{climate.humidity}%</span>
        <GaugeBar value={climate.humidity} max={100} color="#3498db" />
        <span className="hud-sub">{t('hud.comfortBand')}</span>
      </button>

      <button
        type="button"
        className={`hud-panel noise-panel ${selectedSensorId === 'sound' ? 'selected' : ''}`}
        style={{ top: '12%', right: '22%' }}
        onClick={() => selectSensor('sound')}
      >
        <span className="hud-label">{t('hud.noise')}</span>
        <span className="hud-value">{noiseDb} dB</span>
        <GaugeBar value={noiseDb} max={85} color={noiseDb > 60 ? '#d4a054' : '#5ec482'} />
        <span className="hud-sub">{noiseDb > 60 ? t('hud.noiseElevated') : t('hud.quietOk')}</span>
      </button>

      <button
        type="button"
        className={`hud-panel flame-panel ${flameAlert ? 'alert' : ''} ${selectedSensorId === 'flame' ? 'selected' : ''}`}
        style={{ top: '12%', right: '4%' }}
        onClick={() => selectSensor('flame')}
      >
        <span className="hud-label">{t('hud.flame')}</span>
        <span className="hud-value">{flameAlert ? t('hud.flameAlert') : t('hud.flameClear')}</span>
        <div className={`flame-indicator ${flameAlert ? 'on' : ''}`} />
      </button>

      {pirActive && <div className="pir-banner">{t('hud.pirDetected')}</div>}
      {gasWarn && <div className="gas-banner">{t('hud.gasElevated')}</div>}
      {alarmActive && <div className="alarm-overlay" />}
    </div>
  );
}

export function LifestyleRoom() {
  const { t } = useI18n();
  const webglOk = canUseWebGL();

  if (!webglOk) {
    return (
      <div className="lifestyle-room">
        <DormFallback />
        <LifestyleHud />
      </div>
    );
  }

  return (
    <div className="lifestyle-room">
      <CanvasErrorBoundary fallback={<DormFallback />}>
        <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: false }}>
          <PerspectiveCamera makeDefault position={[6, 4.5, 7]} fov={42} />
          <Suspense fallback={null}>
            <LifestyleScene />
          </Suspense>
        </Canvas>
      </CanvasErrorBoundary>
      <LifestyleHud />
      <p className="drag-hint">{t('twin.dragHint')}</p>
    </div>
  );
}
