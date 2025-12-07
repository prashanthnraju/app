import React, { useEffect, useState } from 'react';
import { Building2, ChevronRight, LogOut } from 'lucide-react';
import { apiService } from '../api';

interface PowerStation {
  id: string;
  name: string;
  abbreviation: string;
  capacity: string;
  description: string;
}

interface PowerStationSelectorProps {
  user: any;
  onSelectStation: (station: PowerStation) => void;
  onLogout: () => void;
}

const PowerStationSelector: React.FC<PowerStationSelectorProps> = ({ user, onSelectStation, onLogout }) => {
  const [powerStations, setPowerStations] = useState<PowerStation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPowerStations();
  }, []);

  const loadPowerStations = async () => {
    try {
      const stations = await apiService.getPowerStations();
      setPowerStations(stations);
    } catch (err) {
      console.error('Failed to load power stations:', err);
    } finally {
      setLoading(false);
    }
  };

  const getColorClass = (index: number) => {
    const colors = [
      'border-l-cyan-400',
      'border-l-fuchsia-300',
      'border-l-orange-300',
      'border-l-green-300',
      'border-l-purple-300',
    ];
    return colors[index % colors.length];
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">K</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800 block text-sm">KPCL Repository</span>
              <span className="text-xs text-slate-500">Welcome, {user.name}</span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="flex items-center gap-2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">Select Power Station</h1>
            <p className="text-lg text-slate-600">Choose a power station to access its documents</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : powerStations.length === 0 ? (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600 text-lg">No power stations assigned to your account</p>
              <p className="text-slate-500 text-sm mt-2">Contact your administrator for access</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {powerStations.map((station, index) => (
                <button
                  key={station.id}
                  onClick={() => onSelectStation(station)}
                  className={`group bg-white rounded-xl border-2 border-slate-200 ${getColorClass(index)} border-l-4 p-6 hover:shadow-xl hover:border-blue-300 transition-all text-left`}
                  data-testid={`power-station-${station.id}`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="text-sm font-bold text-slate-400 mb-1">{station.abbreviation}</div>
                      <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {station.name}
                      </h3>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Building2 className="w-4 h-4" />
                      <span>{station.capacity}</span>
                    </div>
                    <p className="text-sm text-slate-500 line-clamp-2">{station.description}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PowerStationSelector;
