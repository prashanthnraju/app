import React, { useState, useEffect } from 'react';
import AuthPage from './components/AuthPage';
import PowerStationSelector from './components/PowerStationSelector';
import DashboardNew from './components/DashboardNew';
import { apiService } from './api';

interface PowerStation {
  id: string;
  name: string;
  abbreviation: string;
  capacity: string;
  description: string;
}

const App: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [selectedStation, setSelectedStation] = useState<PowerStation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const token = apiService.getToken();
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, []);

  const loadUser = async () => {
    try {
      const userData = await apiService.getMe();
      setUser(userData);
    } catch (err) {
      console.error('Failed to load user:', err);
      apiService.clearToken();
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = (userData: any) => {
    setUser(userData);
  };

  const handleLogout = () => {
    apiService.clearToken();
    setUser(null);
    setSelectedStation(null);
  };

  const handleSelectStation = (station: PowerStation) => {
    setSelectedStation(station);
  };

  const handleBackToStations = () => {
    setSelectedStation(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  if (!selectedStation) {
    return (
      <PowerStationSelector
        user={user}
        onSelectStation={handleSelectStation}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <DashboardNew
      user={user}
      powerStationId={selectedStation.id}
      powerStationName={selectedStation.name}
      onBack={handleBackToStations}
      onLogout={handleLogout}
    />
  );
};

export default App;
