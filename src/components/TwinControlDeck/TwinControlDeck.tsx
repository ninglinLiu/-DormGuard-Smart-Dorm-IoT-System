import type { ReactNode } from 'react';
import { CLIMATE_HARDWARE } from '../../config/climate';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import type { SensorStatus } from '../../types';
import './TwinControlDeck.css';

function statusClass(status: SensorStatus): string {
  return `ctrl-status ctrl-status-${status}`;
}

interface ControlCardProps {
  icon: string;
  title: string;
  value: string;
  status?: SensorStatus;
  active?: boolean;
  children: ReactNode;
}

function ControlCard({ icon, title, value, status = 'watching', active, children }: ControlCardProps) {
  return (
    <article className={`control-card glass-panel ${active ? 'control-card-active' : ''}`}>
      <div className="control-card-head">
        <span className="control-icon" aria-hidden>
          {icon}
        </span>
        <div>
          <h4>{title}</h4>
          <span className={statusClass(status)}>{value}</span>
        </div>
      </div>
      <div className="control-card-actions">{children}</div>
    </article>
  );
}

function CtrlBtn({
  onClick,
  variant = 'default',
  children,
}: {
  onClick: () => void;
  variant?: 'default' | 'warn' | 'danger' | 'primary';
  children: ReactNode;
}) {
  return (
    <button type="button" className={`ctrl-btn ctrl-btn-${variant}`} onClick={onClick}>
      {children}
    </button>
  );
}

export function TwinControlDeck() {
  const { t } = useI18n();
  const {
    lightOn,
    doorOpen,
    climate,
    noiseDb,
    alarmActive,
    sensors,
    toggleSmartLight,
    toggleDoor,
    boostTemperature,
    clearSensorAlert,
    runEmergencyDemo,
    triggerSensorAction,
    selectSensor,
  } = useSystem();

  const fanState = climate.fanOn ? t('hud.fanOn') : t('hud.fanOff');

  return (
    <div className="twin-control-deck">
      <div className="deck-header">
        <h3>{t('controls.title')}</h3>
        <p>{t('controls.subtitle')}</p>
      </div>

      <div className="control-grid">
        <ControlCard
          icon="💡"
          title={t('controls.light.title')}
          value={lightOn ? t('controls.light.on') : t('controls.light.off')}
          status={lightOn ? 'normal' : 'watching'}
          active={lightOn}
        >
          <CtrlBtn variant="primary" onClick={() => { selectSensor('light'); toggleSmartLight(); }}>
            {lightOn ? t('controls.light.turnOff') : t('controls.light.turnOn')}
          </CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🌡️"
          title={t('controls.climate.title')}
          value={`${climate.temperature.toFixed(1)}°C · ${climate.humidity}%`}
          status={climate.fanOn ? 'warning' : 'watching'}
        >
          <span className="ctrl-meta">
            {t('controls.climate.fan')}: {fanState} @ {CLIMATE_HARDWARE.fanOnTemp}°C
          </span>
          <CtrlBtn onClick={() => { selectSensor('climate'); boostTemperature(); }}>
            {t('controls.climate.heat')}
          </CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🚪"
          title={t('controls.door.title')}
          value={doorOpen ? t('controls.door.open') : t('controls.door.closed')}
          status={doorOpen ? 'warning' : 'normal'}
          active={doorOpen}
        >
          <CtrlBtn variant="primary" onClick={toggleDoor}>
            {doorOpen ? t('controls.door.close') : t('controls.door.openAction')}
          </CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🔥"
          title={t('controls.flame.title')}
          value={sensors.flame?.qualitativeState ?? 'Clear'}
          status={sensors.flame?.status ?? 'watching'}
          active={sensors.flame?.status === 'alarm'}
        >
          <CtrlBtn variant="warn" onClick={() => triggerSensorAction('flame', 'trigger')}>
            {t('controls.flame.trigger')}
          </CtrlBtn>
          <CtrlBtn onClick={() => clearSensorAlert('flame')}>{t('controls.flame.clear')}</CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🚶"
          title={t('controls.pir.title')}
          value={sensors.pir?.qualitativeState ?? 'Clear'}
          status={sensors.pir?.status ?? 'watching'}
          active={sensors.pir?.status === 'alarm'}
        >
          <CtrlBtn variant="warn" onClick={() => triggerSensorAction('pir', 'trigger')}>
            {t('controls.pir.trigger')}
          </CtrlBtn>
          <CtrlBtn onClick={() => clearSensorAlert('pir')}>{t('controls.pir.clear')}</CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="💨"
          title={t('controls.gas.title')}
          value={sensors.gas?.qualitativeState ?? 'Normal'}
          status={sensors.gas?.status ?? 'watching'}
          active={sensors.gas?.status === 'warning' || sensors.gas?.status === 'alarm'}
        >
          <CtrlBtn variant="warn" onClick={() => triggerSensorAction('gas', 'trigger')}>
            {t('controls.gas.trigger')}
          </CtrlBtn>
          <CtrlBtn onClick={() => clearSensorAlert('gas')}>{t('controls.gas.clear')}</CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🔊"
          title={t('controls.sound.title')}
          value={`${noiseDb} dB · ${sensors.sound?.qualitativeState ?? 'Quiet'}`}
          status={sensors.sound?.status ?? 'watching'}
        >
          <CtrlBtn variant="warn" onClick={() => triggerSensorAction('sound', 'trigger')}>
            {t('controls.sound.trigger')}
          </CtrlBtn>
          <CtrlBtn onClick={() => clearSensorAlert('sound')}>{t('controls.sound.clear')}</CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🌀"
          title={t('controls.fan.title')}
          value={climate.fanOn ? t('controls.fan.running') : t('controls.fan.idle')}
          status={climate.fanOn ? 'warning' : 'normal'}
          active={climate.fanOn}
        >
          <span className="ctrl-meta">{t('controls.fan.auto')}</span>
          <CtrlBtn onClick={() => selectSensor('climate')}>{t('controls.fan.view')}</CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🔔"
          title={t('controls.alarm.title')}
          value={alarmActive ? t('controls.alarm.active') : t('controls.alarm.standby')}
          status={alarmActive ? 'alarm' : 'watching'}
          active={alarmActive}
        >
          <CtrlBtn variant="danger" onClick={() => triggerSensorAction('buzzer', 'test')}>
            {t('controls.alarm.test')}
          </CtrlBtn>
          <CtrlBtn onClick={() => triggerSensorAction('buzzer', 'silence')}>
            {t('controls.alarm.silence')}
          </CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="📟"
          title={t('controls.lcd.title')}
          value={t('controls.lcd.ready')}
          status="normal"
        >
          <CtrlBtn onClick={() => triggerSensorAction('lcd', 'trigger')}>{t('controls.lcd.refresh')}</CtrlBtn>
        </ControlCard>

        <ControlCard
          icon="🚨"
          title={t('controls.emergency.title')}
          value={t('controls.emergency.desc')}
          status="alarm"
        >
          <CtrlBtn variant="danger" onClick={runEmergencyDemo}>
            {t('controls.emergency.run')}
          </CtrlBtn>
        </ControlCard>
      </div>
    </div>
  );
}
