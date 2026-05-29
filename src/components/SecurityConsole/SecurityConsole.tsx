import { useSystem } from '../../context/SystemContext';
import { LockIcon } from '../LockIcon/LockIcon';
import { useI18n } from '../../i18n/LanguageContext';
import './SecurityConsole.css';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['*', '0', '#'],
];

export function SecurityConsole() {
  const { lockState, pinInput, inactivitySeconds, isUnlocked, handleKeypad } = useSystem();
  const { t } = useI18n();

  return (
    <div className="security-console glass-panel security-console-compact">
      <div className="panel-header">
        <h3>{t('security.title')}</h3>
        <span className={`lock-badge ${lockState}`}>
          <LockIcon open={isUnlocked} size={14} />
          {isUnlocked ? t('security.unlocked') : t('security.locked')}
        </span>
      </div>

      {isUnlocked && (
        <div className="session-timer">
          <span className="session-label">{t('security.session')}</span>
          <div className="session-bar">
            <div
              className="session-fill"
              style={{ width: `${(inactivitySeconds / 30) * 100}%` }}
            />
          </div>
          <span className="session-count">{inactivitySeconds}s</span>
        </div>
      )}

      {!isUnlocked && (
        <div className="pin-hint-box">
          <LockIcon open={false} size={28} />
          <p>
            {t('security.pinHint')} <strong>{t('security.pinDigits')}</strong>
          </p>
          {pinInput.length > 0 && (
            <div className="pin-display" aria-live="polite">
              {pinInput.map((_, i) => (
                <span key={i} className="pin-dot filled" />
              ))}
              {Array.from({ length: 3 - pinInput.length }).map((_, i) => (
                <span key={`empty-${i}`} className="pin-dot" />
              ))}
            </div>
          )}
        </div>
      )}

      <div className="keypad">
        <button type="button" className="key key-ok" onClick={() => handleKeypad('OK')}>
          {isUnlocked ? t('security.lockOk') : t('security.ok')}
        </button>
        {KEYPAD_ROWS.flat().map((key) => (
          <button
            key={key}
            type="button"
            className={`key ${key === '*' ? 'key-star' : ''} ${key === '#' ? 'key-hash' : ''}`}
            onClick={() => handleKeypad(key)}
          >
            {key}
          </button>
        ))}
      </div>

      <p className="keypad-hint">
        {isUnlocked ? t('security.hintUnlocked') : t('security.hintLocked')}
      </p>
    </div>
  );
}
