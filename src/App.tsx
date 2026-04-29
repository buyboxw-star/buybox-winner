import React, { useState, useEffect } from 'react';
import LoginScreen from './components/LoginScreen';
import UserSettingsComponent from './components/UserSettings';
import { AuthService } from './services/authService';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      await AuthService.initializeAuth();
      setIsAuthenticated(AuthService.isAuthenticated());
      setIsReady(true);
    };
    init();
  }, []);

  if (!isReady) {
    return <div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>;
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-gray-800">Boybox Winner Dashboard</h1>
        <div className="flex gap-4">
          <button 
            onClick={() => setShowSettings(true)}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
          >
            Ayarlar
          </button>
          <button 
            onClick={async () => {
              await AuthService.logout();
              setIsAuthenticated(false);
            }}
            className="px-4 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100"
          >
            Çıkış Yap
          </button>
        </div>
      </header>
      
      <main className="flex-1 p-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Hoşgeldiniz</h2>
          <p className="text-gray-600">Buybox winner sistemi hazır.</p>
          {/* Dashboard içeriği buraya gelecek */}
        </div>
      </main>

      {showSettings && (
        <UserSettingsComponent onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
