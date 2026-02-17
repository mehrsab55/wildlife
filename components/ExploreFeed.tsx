
import React, { useState, useMemo } from 'react';
import { SightingData } from '../types';

interface ExploreFeedProps {
  sightings: SightingData[];
  onItemClick: (item: SightingData) => void;
}

const CATEGORIES = ['همه', 'فوری', 'پستانداران', 'پرندگان', 'خزندگان', 'آبزیان', 'گیاهان'];

const ExploreFeed: React.FC<ExploreFeedProps> = ({ sightings, onItemClick }) => {
  const [activeFilter, setActiveFilter] = useState('همه');

  const filteredSightings = useMemo(() => {
    if (activeFilter === 'همه') return sightings;
    if (activeFilter === 'فوری') return sightings.filter(s => s.isEmergency);
    return sightings.filter(s => s.category === activeFilter);
  }, [sightings, activeFilter]);

  const formatTime = (ts: string) => {
    const date = new Date(ts);
    try {
      return new Intl.RelativeTimeFormat('fa-IR', { numeric: 'auto' }).format(
        Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
        'day'
      );
    } catch {
      return "اخیراً";
    }
  };

  return (
    <div className="space-y-5 h-full flex flex-col animate-in fade-in duration-500 overflow-hidden">
      <div className="flex items-center justify-between flex-shrink-0">
        <h2 className="text-xl font-black text-emerald-900">اکتشافات اخیر</h2>
        <span className="text-[9px] bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-bold">زنده</span>
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 -mx-2 px-2 no-scrollbar flex-shrink-0">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveFilter(cat)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-[10px] font-black transition-all ${
              activeFilter === cat 
                ? 'bg-emerald-800 text-white shadow-md' 
                : 'bg-white text-emerald-900/50 border border-emerald-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      
      <div className="flex-1 overflow-y-auto no-scrollbar pb-4">
        {filteredSightings.length === 0 ? (
          <div className="text-center py-16 bg-emerald-50/30 rounded-[2rem] border-2 border-dashed border-emerald-100">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-200">
              <i className="fas fa-search text-xl"></i>
            </div>
            <p className="text-emerald-900/40 font-bold text-xs">موردی یافت نشد</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {filteredSightings.map((item, idx) => (
              <div 
                key={idx} 
                onClick={() => onItemClick(item)}
                className={`bg-white rounded-2xl p-3.5 shadow-sm border transition-all active:scale-[0.98] cursor-pointer flex items-center gap-3 ${
                  item.isEmergency ? 'border-red-100 bg-red-50/30' : 'border-emerald-50'
                }`}
              >
                <div className={`w-14 h-14 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center border ${
                  item.isEmergency ? 'bg-red-100 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-200 border-emerald-100'
                }`}>
                  {item.isEmergency ? (
                    <i className="fas fa-triangle-exclamation text-lg"></i>
                  ) : item.mediaType === 'image' ? (
                    <i className="fas fa-leaf text-lg"></i>
                  ) : (
                    <i className="fas fa-volume-high text-lg"></i>
                  )}
                </div>
                <div className="flex-1 text-right">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-emerald-900 text-xs">{item.speciesName}</h4>
                    {item.isEmergency && (
                      <span className="text-[7px] bg-red-600 text-white px-1.5 py-0.5 rounded font-bold uppercase">فوری</span>
                    )}
                  </div>
                  <p className="text-[8px] text-emerald-600/60 italic mb-1.5">{item.scientificName}</p>
                  <div className="flex items-center gap-3 text-[8px] text-emerald-900/30 font-bold">
                    <span><i className="fas fa-clock ml-1"></i> {formatTime(item.timestamp)}</span>
                    <span><i className="fas fa-folder ml-1"></i> {item.category || 'ثبت نشده'}</span>
                  </div>
                </div>
                <i className="fas fa-chevron-left text-emerald-100 text-[10px]"></i>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreFeed;
