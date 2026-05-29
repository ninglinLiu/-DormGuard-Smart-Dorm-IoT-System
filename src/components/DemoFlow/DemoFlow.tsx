import { useState } from 'react';
import { DEMO_STEPS } from '../../config/sensors';
import { useSystem } from '../../context/SystemContext';
import { useI18n } from '../../i18n/LanguageContext';
import type { DemoStepId } from '../../types';
import './DemoFlow.css';

export function DemoFlow() {
  const [collapsed, setCollapsed] = useState(true);
  const { lockState, alarmActive, auditLog, isUnlocked } = useSystem();
  const { t } = useI18n();

  const stepDone = (id: DemoStepId) => {
    switch (id) {
      case 'access':
        return isUnlocked;
      case 'overview':
        return isUnlocked;
      case 'test':
        return auditLog.some((e) => e.eventType.includes('PIR') || e.eventType.includes('Alarm'));
      case 'alarm':
        return alarmActive || auditLog.some((e) => e.eventType.includes('Alarm') || e.eventType.includes('Silence'));
      case 'audit':
        return auditLog.length > 0;
      case 'autolock':
        return auditLog.some((e) => e.eventType === 'Auto Lock') || lockState === 'locked';
      default:
        return false;
    }
  };

  return (
    <aside className={`demo-flow glass-panel ${collapsed ? 'collapsed' : ''}`}>
      <button
        type="button"
        className="demo-flow-toggle"
        onClick={() => setCollapsed((c) => !c)}
        aria-expanded={!collapsed}
      >
        <span>{t('demo.title')}</span>
        <span className="toggle-icon">{collapsed ? '+' : '−'}</span>
      </button>

      {!collapsed && (
        <>
          <p className="demo-flow-intro">{t('demo.intro')}</p>
          <ol className="demo-steps">
            {DEMO_STEPS.map((step, i) => (
              <li key={step.id} className={`demo-step ${stepDone(step.id) ? 'done' : ''}`}>
                <span className="step-num">{i + 1}</span>
                <div>
                  <strong>{t(`demo.${step.id}.title` as const)}</strong>
                  <p>{t(`demo.${step.id}.desc` as const)}</p>
                  <span className="step-hint">{t(`demo.${step.id}.hint` as const)}</span>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </aside>
  );
}
