import { useI18n } from '../../i18n/LanguageContext';
import './UseCasesSection.css';

const USE_CASE_IDS = ['motion', 'fire', 'gas', 'noise', 'light', 'trace'] as const;
const USE_CASE_ICONS: Record<(typeof USE_CASE_IDS)[number], string> = {
  motion: '🌙',
  fire: '🔥',
  gas: '💨',
  noise: '🔊',
  light: '💡',
  trace: '📋',
};

export function UseCasesSection() {
  const { t } = useI18n();

  return (
    <section className="use-cases section-block" id="use-cases">
      <div className="section-head">
        <span className="section-tag">{t('use.tag')}</span>
        <h2>{t('use.title')}</h2>
        <p>{t('use.subtitle')}</p>
      </div>

      <div className="use-case-grid">
        {USE_CASE_IDS.map((id) => (
          <article key={id} className="use-case-card glass-panel">
            <span className="use-case-icon" aria-hidden>
              {USE_CASE_ICONS[id]}
            </span>
            <h3>{t(`use.${id}.title` as const)}</h3>
            <p>{t(`use.${id}.desc` as const)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
