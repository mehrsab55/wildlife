
import React, { useEffect, useRef } from 'react';
import { SightingData, LocationData } from '../types';

declare const L: any;

interface MapViewProps {
  sightings: SightingData[];
  userLocation: LocationData | null;
  onRefresh?: () => void;
}

const MapView: React.FC<MapViewProps> = ({ sightings, userLocation, onRefresh }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  const formatPersianDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString('fa-IR');
    } catch {
      return dateStr;
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const centerLat = userLocation?.latitude || 35.6892;
    const centerLng = userLocation?.longitude || 51.3890;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
      }).setView([centerLat, centerLng], 12);

      L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current);
      
      L.control.zoom({ position: 'bottomleft' }).addTo(mapInstanceRef.current);
    }

    mapInstanceRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) {
        mapInstanceRef.current.removeLayer(layer);
      }
    });

    if (userLocation) {
      L.marker([userLocation.latitude, userLocation.longitude], {
        icon: L.divIcon({
          className: 'user-marker',
          html: '<div class="w-4 h-4 bg-blue-500 border-2 border-white rounded-full shadow-lg ring-4 ring-blue-500/20"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8]
        })
      }).addTo(mapInstanceRef.current).bindPopup('موقعیت شما');
    }

    sightings.forEach(sighting => {
      const marker = L.marker([sighting.latitude, sighting.longitude], {
        icon: L.divIcon({
          className: 'sighting-marker',
          html: `<div class="w-8 h-8 bg-emerald-600 border-2 border-white rounded-xl shadow-lg flex items-center justify-center text-white"><i class="fas fa-${sighting.mediaType === 'image' ? 'camera' : 'microphone'} text-xs"></i></div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        })
      }).addTo(mapInstanceRef.current);

      marker.bindPopup(`
        <div class="text-right font-vazir p-1">
          <h4 class="font-bold text-emerald-800 text-xs mb-1">${sighting.speciesName}</h4>
          <p class="text-[9px] text-gray-500 mb-2">${sighting.scientificName}</p>
          <div class="flex items-center gap-1.5 text-[9px] text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg">
            <i class="fas fa-clock text-[8px]"></i>
            ${formatPersianDate(sighting.timestamp)}
          </div>
        </div>
      `, { closeButton: false, className: 'custom-popup' });
    });

    if (sightings.length > 0) {
      const group = L.featureGroup(sightings.map(s => L.marker([s.latitude, s.longitude])));
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
    }
  }, [sightings, userLocation]);

  return (
    <div className="flex flex-col h-full space-y-4 animate-in fade-in duration-500 overflow-hidden">
      <div className="bg-white/60 p-4 rounded-3xl border border-white/40 shadow-sm flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600"><i className="fas fa-globe-americas"></i></div>
          <div>
            <h2 className="text-base font-black text-emerald-900 leading-tight">نقشه همگانی</h2>
            <p className="text-[8px] text-emerald-700/60 font-bold uppercase">Monitoring Map</p>
          </div>
        </div>
        <button onClick={onRefresh} className="w-8 h-8 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 hover:bg-emerald-100 transition-colors">
          <i className="fas fa-sync-alt text-xs"></i>
        </button>
      </div>

      <div className="flex-1 bg-white rounded-[2rem] shadow-xl border-2 border-white overflow-hidden relative">
        <div ref={mapContainerRef} className="absolute inset-0 z-10" />
        <div className="absolute top-3 left-3 z-20">
           <div className="bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-lg border border-white/50 flex items-center gap-2">
             <i className="fas fa-users text-emerald-600 text-[9px]"></i>
             <span className="text-[9px] font-bold text-emerald-900">{sightings.length} گزارش</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
