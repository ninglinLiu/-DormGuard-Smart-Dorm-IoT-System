import { CLIMATE_HARDWARE } from '../config/climate';
import { useSystem } from '../context/SystemContext';
import { useI18n } from '../i18n/LanguageContext';
import { IosRoom } from './IosRoom';
import './IosApp.css';

function Tile({
  icon,
  label,
  value,
  active,
  warn,
  onClick,
}: {
  icon: string;
  label: string;
  value: string;
  active?: boolean;
  warn?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`ios-tile ${active ? 'active' : ''} ${warn ? 'warn' : ''}`}
      onClick={onClick}
    >
      <span className="ios-tile-icon">{icon}</span>
      <span className="ios-tile-label">{label}</span>
      <span className="ios-tile-value">{value}</span>
    </button>
  );
}

export function IosApp() {
  const { t, lang, setLang } = useI18n();
  const {
    climate,
    noiseDb,
    lightOn,
    doorOpen,
    alarmActive,
    lockState,
    lcdMessage,
    sensors,
    toggleSmartLight,
    toggleDoor,
    boostTemperature,
    runEmergencyDemo,
    triggerSensorAction,
    clearSensorAlert,
    handleKeypad,
  } = useSystem();

  const fanLabel = climate.fanOn ? t('hud.fanOn') : t('hud.fanOff');

  return (
    <div className="ios-app">
      <header className="ios-header">
        <div>
          <h1>DormGuard</h1>
          <p>{t('ios.tagline')}</p>
        </div>
        <button
          type="button"
          className="ios-lang"
          onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
        >
          {lang === 'en' ? '中' : 'EN'}
        </button>
      </header>

      <section className="ios-stats">
        <div>
          <span className="ios-stat-label">{t('hud.temp')}</span>
          <strong>{climate.temperature.toFixed(1)}°C</strong>
        </div>
        <div>
          <span className="ios-stat-label">{t('hud.humidity')}</span>
          <strong>{climate.humidity}%</strong>
        </div>
        <div>
          <span className="ios-stat-label">{t('controls.fan.title')}</span>
          <strong>{fanLabel}</strong>
        </div>
        <div>
          <span className="ios-stat-label">{t('hero.access')}</span>
          <strong>{lockState === 'unlocked' ? t('hero.unlocked') : t('hero.locked')}</strong>
        </div>
      </section>

      <section className="ios-room-wrap">
        <IosRoom />
      </section>

      <div className="ios-lcd">
        <span className="ios-lcd-tag">{t('lcd.module')}</span>
        <span className="ios-lcd-msg">{lcdMessage}</span>
      </div>

      <section className="ios-grid">
        <Tile
          icon="💡"
          label={t('controls.light.title')}
          value={lightOn ? t('controls.light.on') : t('controls.light.off')}
          active={lightOn}
          onClick={toggleSmartLight}
        />
        <Tile
          icon="🚪"
          label={t('controls.door.title')}
          value={doorOpen ? t('controls.door.open') : t('controls.door.closed')}
          active={doorOpen}
          onClick={toggleDoor}
        />
        <Tile
          icon="🌡️"
          label={t('controls.climate.title')}
          value={`${climate.temperature.toFixed(1)}°C`}
          onClick={boostTemperature}
        />
        <Tile
          icon="🔥"
          label={t('controls.flame.title')}
          value={sensors.flame?.qualitativeState ?? 'Clear'}
          warn={sensors.flame?.status === 'alarm'}
          onClick={() =>
            sensors.flame?.status === 'alarm'
              ? clearSensorAlert('flame')
              : triggerSensorAction('flame', 'trigger')
          }
        />
        <Tile
          icon="🚶"
          label={t('controls.pir.title')}
          value={sensors.pir?.qualitativeState ?? 'Clear'}
          warn={sensors.pir?.status === 'alarm'}
          onClick={() =>
            sensors.pir?.status === 'alarm'
              ? clearSensorAlert('pir')
              : triggerSensorAction('pir', 'trigger')
          }
        />
        <Tile
          icon="🔊"
          label={t('controls.sound.title')}
          value={`${noiseDb} dB`}
          warn={sensors.sound?.status === 'warning'}
          onClick={() => triggerSensorAction('sound', 'trigger')}
        />
        <Tile
          icon="💨"
          label={t('controls.gas.title')}
          value={sensors.gas?.qualitativeState ?? 'Normal'}
          warn={sensors.gas?.status === 'warning'}
          onClick={() => triggerSensorAction('gas', 'trigger')}
        />
        <Tile
          icon="🔔"
          label={t('controls.alarm.title')}
          value={alarmActive ? t('controls.alarm.active') : t('controls.alarm.standby')}
          warn={alarmActive}
          onClick={() =>
            alarmActive
              ? triggerSensorAction('buzzer', 'silence')
              : triggerSensorAction('buzzer', 'test')
          }
        />
      </section>

      <button type="button" className="ios-emergency" onClick={runEmergencyDemo}>
        🚨 {t('controls.emergency.run')}
      </button>

      <div className="ios-pin-row">
        <button type="button" className="ios-pin-key" onClick={() => handleKeypad('1')}>1</button>
        <button type="button" className="ios-pin-key" onClick={() => handleKeypad('3')}>3</button>
        <button type="button" className="ios-pin-key" onClick={() => handleKeypad('5')}>5</button>
        <button type="button" className="ios-pin-ok" onClick={() => handleKeypad('OK')}>OK</button>
      </div>

      <footer className="ios-footer">
        <span>{t('app.footer.author')}</span>
        <span>{CLIMATE_HARDWARE.dhtPin} · {CLIMATE_HARDWARE.relayPin}</span>
      </footer>
    </div>
  );
}
