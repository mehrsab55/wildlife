
import React from 'react';
import { SightingData } from '../types';

interface HistoryDetailProps {
  sighting: SightingData;
  onBack: () => void;
}

const HistoryDetail: React.FC<HistoryDetailProps> = ({ sighting, onBack }) => {
  const formatPersianDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString('fa-IR');
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white rounded-[3rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-emerald-50">
        <div className="bg-emerald-900 p-8 text-white relative">
          <div className="relative flex justify-between items-start">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-emerald-400">گزارش تاریخی</span>
              <h2 className="text-3xl font-black">{sighting.speciesName}</h2>
              <p className="text-sm font-medium text-emerald-200/60 italic">{sighting.scientificName}</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                <span className="block text-[10px] text-emerald-800/50 font-bold uppercase tracking-widest mb-1">تعداد</span>
                <span className="text-lg font-black text-emerald-900">{sighting.count} مورد</span>
             </div>
             <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                <span className="block text-[10px] text-emerald-800/50 font-bold uppercase tracking-widest mb-1">رفتار</span>
                <span className="text-lg font-black text-emerald-900">{sighting.behavior}</span>
             </div>
          </div>

          <div className="space-y-3">
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2">
              <div className="flex justify-between items-center text-xs">
                 <span className="text-gray-400 font-bold">زمان ثبت:</span>
                 <span className="text-emerald-900 font-bold">{formatPersianDate(sighting.timestamp)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                 <span className="text-gray-400 font-bold">مختصات:</span>
                 <span className="text-emerald-900 font-mono">{sighting.latitude.toFixed(4)}, {sighting.longitude.toFixed(4)}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-emerald-900/80 leading-relaxed text-sm font-medium bg-emerald-50/30 p-4 rounded-2xl italic">
              {sighting.notes || 'یادداشتی ثبت نشده است.'}
            </p>
          </div>
        </div>
      </div>

      <button onClick={onBack} className="w-full bg-emerald-700 text-white py-5 rounded-[1.8rem] font-extrabold flex items-center justify-center gap-3">
        <i className="fas fa-arrow-right"></i>
        بازگشت به دوربین
      </button>
    </div>
  );
};

export default HistoryDetail;
