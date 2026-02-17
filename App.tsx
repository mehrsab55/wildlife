
import React, { useState, useEffect, useCallback } from 'react';
import { AppState, SpeciesIdentification, LocationData, SightingData, AppTab } from './types';
import { identifyWildlife } from './services/gemini';
import { submitToGoogleSheets, fetchSightings } from './services/googleSheets';

// Components
import MediaCapture from './components/MediaCapture';
import IdentificationResult from './components/IdentificationResult';
import SightingForm from './components/SightingForm';
import SuccessScreen from './components/SuccessScreen';
import LoadingOverlay from './components/LoadingOverlay';
import MapView from './components/MapView';
import HistoryDetail from './components/HistoryDetail';
import ExploreFeed from './components/ExploreFeed';
import WildlifeAssistant from './components/WildlifeAssistant';

const STORAGE_KEY = 'wildscan_sightings_cache';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: 'capture',
    activeTab: 'home',
    media: null,
    identification: null,
    location: null,
    selectedHistoryItem: null,
    isEmergencyMode: false
  });

  const [sightingsHistory, setSightingsHistory] = useState<SightingData[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const cached = localStorage.getItem(STORAGE_KEY);
    if (cached) {
      try {
        setSightingsHistory(JSON.parse(cached));
      } catch (e) {
        console.error("Failed to parse cached sightings", e);
      }
    }
  }, []);

  const syncData = useCallback(async () => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const globalData = await fetchSightings();
      if (globalData && globalData.length > 0) {
        setSightingsHistory(prev => {
          const existingTimestamps = new Set(prev.map(s => s.timestamp));
          const newItems = globalData.filter(s => !existingTimestamps.has(s.timestamp));
          const combined = [...newItems, ...prev].sort((a, b) => 
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          ).slice(0, 100);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(combined));
          return combined;
        });
      }
    } catch (e) {
      setSyncError("Error syncing");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncData();
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setState(prev => ({ ...prev, location: { latitude: pos.coords.latitude, longitude: pos.coords.longitude } })),
        null, { enableHighAccuracy: true }
      );
    }
  }, [syncData]);

  const handleMediaCaptured = async (type: 'image' | 'audio', data: string, isEmergency: boolean = false) => {
    setState(prev => ({ ...prev, media: { type, data }, step: 'identifying', isEmergencyMode: isEmergency }));
    
    try {
      const result = await identifyWildlife(data, type);
      setState(prev => ({ ...prev, identification: result, step: 'result' }));
    } catch (err) {
      if (isEmergency) {
        const fallbackResult: SpeciesIdentification = {
          commonName: "گزارش اضطراری",
          scientificName: "Incidence Report",
          description: "خطا در تحلیل خودکار؛ نیاز به بررسی محیط‌بان.",
          confidence: 0,
          category: 'سایر'
        };
        setState(prev => ({ ...prev, identification: fallbackResult, step: 'result' }));
      } else {
        alert("خطا در ارتباط با هوش مصنوعی.");
        setState(prev => ({ ...prev, step: 'capture' }));
      }
    }
  };

  const handleSubmitSighting = async (details: any) => {
    if (!state.identification || !state.media) return;
    setState(prev => ({ ...prev, step: 'submitting' }));
    
    const sighting: SightingData = {
      speciesName: state.identification.commonName,
      scientificName: state.identification.scientificName,
      mediaType: state.media.type,
      timestamp: new Date().toISOString(),
      latitude: details.manualLocation?.latitude || state.location?.latitude || 0,
      longitude: details.manualLocation?.longitude || state.location?.longitude || 0,
      notes: details.notes,
      count: details.count,
      behavior: details.behavior,
      category: state.identification.category,
      isEmergency: state.isEmergencyMode,
      observerName: 'محیط‌بان ۱'
    };

    setSightingsHistory(prev => [sighting, ...prev]);
    await submitToGoogleSheets(sighting);
    setState(prev => ({ ...prev, step: 'success' }));
    setTimeout(syncData, 1500);
  };

  const renderContent = () => {
    if (state.activeTab === 'assistant') return <WildlifeAssistant />;
    if (state.activeTab === 'explore') return <ExploreFeed sightings={sightingsHistory} onItemClick={(item) => setState(prev => ({ ...prev, step: 'historyDetail', selectedHistoryItem: item }))} />;
    if (state.activeTab === 'map') return <MapView sightings={sightingsHistory} userLocation={state.location} onRefresh={syncData} />;
    
    switch (state.step) {
      case 'capture': return <MediaCapture onCaptured={handleMediaCaptured} />;
      case 'identifying': return (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6">
          <div className={`w-12 h-12 border-4 rounded-full animate-spin ${state.isEmergencyMode ? 'border-red-100 border-t-red-600' : 'border-emerald-100 border-t-emerald-600'}`}></div>
          <p className={`font-bold text-sm animate-pulse ${state.isEmergencyMode ? 'text-red-900' : 'text-emerald-900'}`}>
            در حال پردازش هوشمند...
          </p>
        </div>
      );
      case 'result': return (
        <IdentificationResult 
          identification={state.identification!} 
          media={state.media} 
          onConfirm={(updatedId) => setState(prev => ({ ...prev, identification: updatedId, step: 'details' }))} 
          onCancel={() => setState(prev => ({ ...prev, step: 'capture', isEmergencyMode: false }))} 
        />
      );
      case 'details': return (
        <SightingForm 
          initialLocation={state.location} 
          isEmergency={state.isEmergencyMode}
          onSubmit={handleSubmitSighting} 
          onCancel={() => setState(prev => ({ ...prev, step: 'result' }))} 
        />
      );
      case 'historyDetail': return <HistoryDetail sighting={state.selectedHistoryItem!} onBack={() => setState(prev => ({ ...prev, step: 'capture', activeTab: 'explore' }))} />;
      case 'success': return <SuccessScreen onReset={() => setState(prev => ({ ...prev, step: 'capture', media: null, isEmergencyMode: false }))} />;
      default: return null;
    }
  };

  return (
    <div className="h-full w-full max-w-md bg-white flex flex-col relative shadow-2xl overflow-hidden font-vazir">
      
      {/* Fixed Header */}
      <header className="px-5 pt-4 pb-3 bg-white/95 backdrop-blur-md z-30 flex-shrink-0 border-b border-emerald-50 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-emerald-50">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Asiatic_Cheetah_02.jpg/640px-Asiatic_Cheetah_02.jpg" 
                alt="Logo" 
                className="w-full h-full object-cover relative z-10"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <i className="fas fa-paw text-emerald-900/10 text-lg absolute"></i>
            </div>
            <div>
              <h1 className="text-lg font-black text-emerald-950 leading-tight">همیار محیط‌بان</h1>
              <p className="text-[7px] font-bold text-emerald-600/40 uppercase tracking-widest">Wildlife Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSyncing ? <i className="fas fa-sync fa-spin text-emerald-500 text-[10px]"></i> : <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>}
            <span className="text-[9px] font-black text-emerald-900/40 uppercase">Live</span>
          </div>
        </div>
      </header>

      {/* Scrollable Content Area */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-5 py-4">
        <div className="page-transition h-full flex flex-col">
          {renderContent()}
        </div>
      </main>

      {/* Fixed Navigation Bottom */}
      <nav className="flex-shrink-0 px-5 py-3 bg-white/95 backdrop-blur-md border-t border-emerald-50 z-30">
        <div className="bg-emerald-950 rounded-[2rem] p-1.5 flex items-center justify-around shadow-lg">
          {[
            { id: 'home', icon: 'camera' },
            { id: 'explore', icon: 'compass' },
            { id: 'assistant', icon: 'robot' },
            { id: 'map', icon: 'map' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setState(prev => ({ ...prev, activeTab: tab.id as AppTab, step: 'capture' }))}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${state.activeTab === tab.id ? 'bg-emerald-500 text-white shadow-md scale-110' : 'text-emerald-100/30'}`}
            >
              <i className={`fas fa-${tab.icon} text-sm`}></i>
            </button>
          ))}
        </div>
      </nav>

      {state.step === 'submitting' && (
        <LoadingOverlay message="در حال ثبت..." />
      )}
    </div>
  );
};

export default App;
