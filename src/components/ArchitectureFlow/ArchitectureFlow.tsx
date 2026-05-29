import { useI18n } from '../../i18n/LanguageContext';
import './ArchitectureFlow.css';

const LAYER_IDS = ['sensor', 'edge', 'app', 'safety'] as const;
const LAYER_COLORS = ['green', 'amber', 'white', 'red'] as const;

const LAYER_ITEMS: Record<(typeof LAYER_IDS)[number], string[]> = {
  sensor: ['PIR Motion', 'Gas Detection', 'Flame Watch', 'Sound Monitor', 'Temp & Humidity'],
  edge: ['Microcontroller', 'Buzzer & Relay', 'LCD Display', 'IR Receiver', 'Keypad Input'],
  app: ['Web Dashboard', 'Digital Twin', 'Audit Log', 'Remote Interface', 'Status Panels'],
  safety: ['PIN Unlock', 'Session Timeout', 'Emergency Silence', 'Privacy Display', 'Event Traceability'],
};

export function ArchitectureFlow() {
  const { t } = useI18n();

  return (
    <section className="architecture section-block" id="architecture">
      <div className="section-head">
        <span className="section-tag">{t('arch.tag')}</span>
        <h2>{t('arch.title')}</h2>
        <p>{t('arch.subtitle')}</p>
      </div>

      <div className="arch-diagram">
        {LAYER_IDS.map((layerId, i) => (
          <div key={layerId} className="arch-layer-wrap">
            {i > 0 && (
              <div className="arch-connector" aria-hidden>
                <div className="connector-line" />
                <span className="connector-label">data & control</span>
              </div>
            )}
            <div className={`arch-layer color-${LAYER_COLORS[i]}`}>
              <div className="arch-layer-head">
                <h3>{t(`arch.${layerId}.title` as const)}</h3>
                <span>{t(`arch.${layerId}.sub` as const)}</span>
              </div>
              <ul>
                {LAYER_ITEMS[layerId].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="arch-flow-note">
        <div className="flow-arrow">→</div>
        <p>{t('arch.note')}</p>
      </div>
    </section>
  );
}
