import { useCallback, useEffect, useState } from 'react';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import { LifestyleRoom } from './LifestyleRoom';
import { CircuitRoom } from './CircuitRoom';
import { TwinControlDeck } from '../TwinControlDeck/TwinControlDeck';
import './DormitoryDigitalTwin.css';

export function DormitoryDigitalTwin() {
  const { twinViewMode, setTwinViewMode } = useSystem();
  const { t } = useI18n();
  const [fullscreen, setFullscreen] = useState(false);

  const exitFullscreen = useCallback(() => setFullscreen(false), []);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exitFullscreen();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [fullscreen, exitFullscreen]);

  const panel = (
    <>
      <div className="twin-header">
        <div>
          <h3>🏠 {t('twin.title')}</h3>
          <p className="twin-hint">{t('twin.hint')}</p>
        </div>
        <div className="twin-header-actions">
          <div className="view-mode-toggle" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={twinViewMode === 'lifestyle'}
              className={twinViewMode === 'lifestyle' ? 'active' : ''}
              onClick={() => setTwinViewMode('lifestyle')}
            >
              {t('twin.lifestyle')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={twinViewMode === 'circuit'}
              className={twinViewMode === 'circuit' ? 'active' : ''}
              onClick={() => setTwinViewMode('circuit')}
            >
              {t('twin.circuit')}
            </button>
          </div>
          <button
            type="button"
            className="twin-fullscreen-btn"
            onClick={() => (fullscreen ? exitFullscreen() : setFullscreen(true))}
            aria-label={fullscreen ? t('twin.close') : t('twin.maximize')}
            title={fullscreen ? t('twin.close') : t('twin.maximize')}
          >
            {fullscreen ? '✕' : '⛶'}
          </button>
        </div>
      </div>

      <div className={`twin-canvas-wrap ${twinViewMode === 'circuit' ? 'twin-canvas-wrap--circuit' : ''}`}>
        {twinViewMode === 'lifestyle' ? <LifestyleRoom /> : <CircuitRoom />}
      </div>

      {!fullscreen && <TwinControlDeck />}

      <div className="twin-legend">
        <span><i className="dot green" /> {t('twin.legend.normal')}</span>
        <span><i className="dot blue" /> {t('twin.legend.watching')}</span>
        <span><i className="dot amber" /> {t('twin.legend.warning')}</span>
        <span><i className="dot red" /> {t('twin.legend.alarm')}</span>
        {twinViewMode === 'circuit' && (
          <span className="legend-wire">{t('twin.legend.wire')}</span>
        )}
      </div>
    </>
  );

  if (fullscreen) {
    return (
      <div className="digital-twin digital-twin-fullscreen">
        <button
          type="button"
          className="twin-fullscreen-close"
          onClick={exitFullscreen}
          aria-label={t('twin.close')}
        >
          ✕ {t('twin.close')}
        </button>
        {panel}
      </div>
    );
  }

  return <div className="digital-twin glass-panel">{panel}</div>;
}
