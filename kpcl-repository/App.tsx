import React, { useState } from 'react';
import Hero from './components/Hero';
import StatsSection from './components/StatsSection';
import ProjectsGrid from './components/ProjectsGrid';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'dashboard'>('landing');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-slate-200 selection:text-slate-900">
      {currentView === 'landing' ? (
        <>
          <main>
            <Hero onBrowse={() => setCurrentView('dashboard')} />
            <StatsSection />
            <ProjectsGrid />
          </main>
          <Footer />
        </>
      ) : (
        <Dashboard onBack={() => setCurrentView('landing')} />
      )}
    </div>
  );
};

export default App;