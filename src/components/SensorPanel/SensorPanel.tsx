import { SENSOR_CONFIGS } from '../../config/sensors';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import type { TranslationKey } from '../../i18n/en';
import type { ActivePage, SensorStatus } from '../../types';
import './SensorPanel.css';

const STATUS_KEYS: Record<SensorStatus, TranslationKey> = {
  normal: 'status.normal',
  watching: 'status.watching',
  warning: 'status.warning',
  alarm: 'status.alarm',
  muted: 'status.muted',
};

const PAGE_KEYS: Record<ActivePage, TranslationKey> = {
  overview: 'sensor.page.overview',
  pir: 'sensor.page.pir',
  sound: 'sensor.page.sound',
  flame: 'sensor.page.flame',
  gas: 'sensor.page.gas',
  temp: 'sensor.page.temp',
  light: 'sensor.page.light',
  buzzer: 'sensor.page.buzzer',
  lcd: 'sensor.page.lcd',
  audit: 'sensor.page.audit',
};

function formatUpdated(date: Date): string {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function SensorPanel() {
  const {
    activePage,
    selectedSensorId,
    sensors,
    alarmActive,
    triggerSensorAction,
    handleKeypad,
  } = useSystem();
  const { t } = useI18n();

  const displayId =
    selectedSensorId ??
    (activePage !== 'overview' && activePage !== 'audit' ? activePage : 'pir');

  const config =
    SENSOR_CONFIGS.find((s) => s.id === displayId) ??
    SENSOR_CONFIGS.find((s) => s.id === activePage) ??
    SENSOR_CONFIGS[0];

  const runtime = sensors[config.id];
  const status = runtime?.status ?? 'watching';

  if (activePage === 'audit') {
    return (
      <div className="sensor-panel glass-panel sensor-panel-note">
        <p>{t('sensor.auditOpen')}</p>
      </div>
    );
  }

  return (
    <div className="sensor-panel glass-panel">
      <div className="sensor-panel-nav">
        {SENSOR_CONFIGS.filter((s) => s.pageKey).map((s) => (
          <button
            key={s.id}
            type="button"
            className={`nav-chip ${activePage === s.id ? 'active' : ''}`}
            onClick={() => handleKeypad(s.pageKey!)}
          >
            {s.pageKey} · {s.shortName}
          </button>
        ))}
      </div>

      <div className="panel-header">
        <h3>{t(PAGE_KEYS[activePage] ?? (config.nameKey as TranslationKey))}</h3>
        <span className={`status-pill status-${status}`}>{t(STATUS_KEYS[status])}</span>
      </div>

      <div className="sensor-reading">
        <span className="reading-label">{t('sensor.currentState')}</span>
        <span className="reading-value">{runtime?.qualitativeState ?? '—'}</span>
      </div>

      <p className="sensor-desc">{t(config.descKey as TranslationKey)}</p>
      <p className="sensor-privacy">
        <span>{t('sensor.privacy')}</span> {t(config.privacyKey as TranslationKey)}
      </p>

      <div className="sensor-meta">
        {t('sensor.lastUpdate')} · {runtime ? formatUpdated(runtime.lastUpdated) : '—'}
        {config.pageKey && (
          <span className="key-hint">
            {t('sensor.keypad')} {config.pageKey}
          </span>
        )}
      </div>

      {config.id === 'buzzer' && alarmActive && (
        <div className="buzzer-active-banner">
          <span className="buzzer-pulse" />
          {t('sensor.buzzerBanner')}
        </div>
      )}

      <div className="sensor-actions">
        {config.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className={`action-btn ${action.id === 'silence' ? 'action-danger' : action.id === 'test' ? 'action-warn' : ''}`}
            onClick={() => triggerSensorAction(config.id, action.id)}
          >
            {t(action.labelKey as TranslationKey)}
          </button>
        ))}
      </div>
    </div>
  );
}
