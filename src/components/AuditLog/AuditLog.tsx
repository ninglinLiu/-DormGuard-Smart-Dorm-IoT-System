import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import './AuditLog.css';

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function AuditLog() {
  const { auditLog, activePage } = useSystem();
  const { t } = useI18n();
  const visible = activePage === 'audit';

  return (
    <div className={`audit-log glass-panel ${visible ? 'audit-log-highlight' : ''}`}>
      <div className="panel-header">
        <h3>{t('audit.title')}</h3>
        <span className="audit-count">{auditLog.length}/6</span>
      </div>
      <p className="audit-desc">{t('audit.desc')}</p>

      {auditLog.length === 0 ? (
        <div className="audit-empty">{t('audit.empty')}</div>
      ) : (
        <ul className="audit-list">
          {auditLog.map((event) => (
            <li key={event.id} className={`audit-item severity-${event.severity}`}>
              <div className="audit-item-head">
                <span className="audit-type">{event.eventType}</span>
                <span className="audit-time">{formatTime(event.timestamp)}</span>
              </div>
              <p className="audit-message">{event.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
