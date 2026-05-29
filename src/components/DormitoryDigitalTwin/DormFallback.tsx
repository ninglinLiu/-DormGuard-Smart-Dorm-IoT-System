import { SENSOR_CONFIGS } from '../../config/sensors';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/en';
import type { SensorStatus } from '../../types';
import './DormFallback.css';

const STATUS_CLASS: Record<SensorStatus, string> = {
  normal: 'st-normal',
  watching: 'st-watching',
  warning: 'st-warning',
  alarm: 'st-alarm',
  muted: 'st-muted',
};

const SENSOR_POS: Record<string, { top: string; left: string }> = {
  pir: { top: '38%', left: '18%' },
  gas: { top: '72%', left: '78%' },
  flame: { top: '22%', left: '42%' },
  sound: { top: '12%', left: '55%' },
  climate: { top: '30%', left: '82%' },
  light: { top: '8%', left: '50%' },
  buzzer: { top: '18%', left: '22%' },
  lcd: { top: '55%', left: '85%' },
};

export function DormFallback() {
  const { sensors, selectedSensorId, selectSensor, lightOn, alarmActive } = useSystem();
  const { t } = useI18n();

  return (
    <div className={`dorm-fallback ${alarmActive ? 'alarm-active' : ''}`}>
      <div className="iso-scene">
        <div className="iso-room">
          <div className="iso-floor" />
          <div className="iso-wall-back" />
          <div className="iso-wall-left" />
          <div className="iso-wall-right" />

          <div className="iso-bed">
            <span>Bed</span>
          </div>
          <div className="iso-desk">
            <span>Desk</span>
          </div>
          <div className="iso-door">
            <span>Door</span>
          </div>
          <div className="iso-window">
            <span>Window</span>
          </div>
          <div className={`iso-light ${lightOn ? 'on' : 'off'}`} />
        </div>

        {SENSOR_CONFIGS.map((s) => {
          const pos = SENSOR_POS[s.id];
          const status = sensors[s.id]?.status ?? 'watching';
          const selected = selectedSensorId === s.id;
          return (
            <button
              key={s.id}
              type="button"
              className={`iso-sensor ${STATUS_CLASS[status]} ${selected ? 'selected' : ''}`}
              style={{ top: pos.top, left: pos.left }}
              onClick={() => selectSensor(s.id)}
              title={t(s.nameKey as TranslationKey)}
            >
              <span className="iso-sensor-dot" />
              <span className="iso-sensor-label">{s.shortName}</span>
            </button>
          );
        })}
      </div>
      <p className="fallback-note">{t('twin.fallbackNote')}</p>
    </div>
  );
}
