import { Routes, Route } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { AnalysisPage } from './pages/AnalysisPage';
import { ComparePage } from './pages/ComparePage';
import { SettingsPage } from './pages/SettingsPage';
import { ModelSelectionPage } from './pages/ModelSelectionPage';

function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navigation />
      <main style={{ flex: 1, padding: '20px' }}>
        <Routes>
          <Route path="/" element={<AnalysisPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/models" element={<ModelSelectionPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
