import { useSystem } from '../../context/SystemContext';
import { SENSOR_CONFIGS } from '../../config/sensors';
import { LanguageSwitch } from '../LanguageSwitch/LanguageSwitch';
import { useI18n } from '../../i18n/LanguageContext';
import './HeroSection.css';

export function HeroSection() {
  const { lockState, alarmActive, sensors, auditLog, startDemo } = useSystem();
  const { t } = useI18n();

  const activeSensors = SENSOR_CONFIGS.filter((s) => {
    const st = sensors[s.id]?.status;
    return st === 'watching' || st === 'warning' || st === 'alarm';
  }).length;

  const lastEvent = auditLog[0];

  return (
    <header className="hero">
      <div className="hero-grid-bg" aria-hidden />
      <LanguageSwitch />
      <div className="hero-inner">
        <div className="hero-badge">{t('hero.badge')}</div>
        <h1 className="hero-title">
          <span className="hero-title-accent">DormGuard</span> IoT Hub
        </h1>
        <p className="hero-subtitle">{t('hero.subtitle')}</p>

        <div className="hero-status-row">
          <div className="hero-stat">
            <span className="hero-stat-label">{t('hero.access')}</span>
            <span className={`hero-stat-value ${lockState === 'unlocked' ? 'ok' : 'locked'}`}>
              {lockState === 'unlocked' ? t('hero.unlocked') : t('hero.locked')}
            </span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-label">{t('hero.alarm')}</span>
            <span className={`hero-stat-value ${alarmActive ? 'alarm' : 'ok'}`}>
              {alarmActive ? t('hero.alarmActive') : t('hero.alarmStandby')}
            </span>
          </div>
          <div className="hero-stat">
            <span className="hero-stat-label">{t('hero.activeSensors')}</span>
            <span className="hero-stat-value">{activeSensors}</span>
          </div>
          <div className="hero-stat hero-stat-wide">
            <span className="hero-stat-label">{t('hero.lastEvent')}</span>
            <span className="hero-stat-value muted">
              {lastEvent ? lastEvent.message : t('hero.noEvents')}
            </span>
          </div>
        </div>

        <button type="button" className="hero-cta" onClick={startDemo}>
          {t('hero.cta')}
          <span className="hero-cta-arrow">↓</span>
        </button>
      </div>
    </header>
  );
}
