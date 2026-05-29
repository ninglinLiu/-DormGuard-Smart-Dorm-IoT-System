import { HeroSection } from './components/Hero/HeroSection';
import { DormitoryDigitalTwin } from './components/DormitoryDigitalTwin/DormitoryDigitalTwin';
import { SecurityConsole } from './components/SecurityConsole/SecurityConsole';
import { LCDPanel } from './components/LCDPanel/LCDPanel';
import { SensorPanel } from './components/SensorPanel/SensorPanel';
import { AuditLog } from './components/AuditLog/AuditLog';
import { DemoFlow } from './components/DemoFlow/DemoFlow';
import { ArchitectureFlow } from './components/ArchitectureFlow/ArchitectureFlow';
import { UseCasesSection } from './components/UseCases/UseCasesSection';
import { ParticleBackground } from './components/ParticleBackground/ParticleBackground';
import { useI18n } from './i18n/LanguageContext';
import './App.css';

function App() {
  const { t } = useI18n();

  return (
    <div className="app">
      <ParticleBackground />
      <HeroSection />

      <main id="command-center" className="command-center">
        <section id="digital-twin" className="twin-section">
          <DormitoryDigitalTwin />
        </section>

        <div className="controls-grid">
          <SensorPanel />
          <div className="controls-side">
            <LCDPanel />
            <SecurityConsole />
            <DemoFlow />
            <AuditLog />
          </div>
        </div>
      </main>

      <ArchitectureFlow />
      <UseCasesSection />

      <footer className="site-footer">
        <p>{t('app.footer.title')}</p>
        <p className="footer-sub">{t('app.footer.sub')}</p>
        <p className="footer-author">{t('app.footer.author')}</p>
      </footer>
    </div>
  );
}

export default App;
