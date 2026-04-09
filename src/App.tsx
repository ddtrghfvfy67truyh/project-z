import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import ExperimentLibrary from './pages/ExperimentLibrary';
import ExperimentDesigner from './pages/ExperimentDesigner';
import TargetSelection from './pages/TargetSelection';
import Analytics from './pages/Analytics';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="library" element={<ExperimentLibrary />} />
          <Route path="designer" element={<ExperimentDesigner />} />
          <Route path="targets" element={<TargetSelection />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
