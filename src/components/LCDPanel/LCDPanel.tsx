import { useSystem } from '../../context/SystemContext';
import { LockIcon } from '../LockIcon/LockIcon';
import { useI18n } from '../../i18n/LanguageContext';
import './LCDPanel.css';

export function LCDPanel() {
  const { lcdMessage, isUnlocked, climate } = useSystem();
  const { t } = useI18n();

  const line1 =
    climate.lcdPage === 0
      ? `T:${climate.temperature.toFixed(1)}C`
      : `Fan:${climate.fanOn ? 'ON' : 'OFF'}`;
  const line2 =
    climate.lcdPage === 0
      ? `H:${climate.humidity}%`
      : 'Auto';

  const displayPrimary = lcdMessage.startsWith('T:') || lcdMessage.includes('Fan:')
    ? line1
    : lcdMessage.length > 16
      ? lcdMessage.slice(0, 16)
      : lcdMessage;
  const displaySecondary =
    lcdMessage.startsWith('T:') || lcdMessage.includes('Fan:') ? line2 : 'DormGuard IoT';

  return (
    <div className="lcd-panel">
      <div className="lcd-bezel">
        <div className="lcd-screen">
          <div className="lcd-line lcd-line-top">
            <span>{t('lcd.module')}</span>
            <span className={`lcd-lock ${isUnlocked ? 'open' : 'closed'}`}>
              <LockIcon open={isUnlocked} size={14} />
            </span>
          </div>
          <div className="lcd-message">{displayPrimary}</div>
          <div className="lcd-line lcd-line-bottom">{displaySecondary}</div>
        </div>
      </div>
    </div>
  );
}
