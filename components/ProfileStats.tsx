
import React from 'react';
import { SightingData } from '../types';

interface ProfileStatsProps {
  sightings: SightingData[];
}

const ProfileStats: React.FC<ProfileStatsProps> = ({ sightings }) => {
  const uniqueSpecies = new Set(sightings.map(s => s.scientificName)).size;
  const totalObservations = sightings.length;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      <div className="bg-gradient-to-br from-emerald-800 to-teal-900 rounded-[3rem] p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
        <div className="relative flex items-center gap-6">
          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md border-2 border-white/30 flex items-center justify-center text-3xl">
            <i className="fas fa-user-ninja"></i>
          </div>
          <div>
            <h2 className="text-2xl font-black">محیط‌بان همراه</h2>
            <p className="text-emerald-200/60 text-xs font-bold uppercase tracking-widest">Master Ranger Level 4</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mt-8">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <span className="block text-[10px] font-bold text-emerald-300 uppercase mb-1">گونه‌های ثبت شده</span>
            <span className="text-3xl font-black">{uniqueSpecies}</span>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
            <span className="block text-[10px] font-bold text-emerald-300 uppercase mb-1">کل مشاهدات</span>
            <span className="text-3xl font-black">{totalObservations}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-black text-emerald-900 px-2">نشان‌های افتخار</h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: 'paws', label: 'ردپاشناس', color: 'bg-orange-100 text-orange-600', active: uniqueSpecies > 5 },
            { icon: 'dove', label: 'پرنده‌نگر', color: 'bg-blue-100 text-blue-600', active: totalObservations > 10 },
            { icon: 'moon', label: 'شب‌گرد', color: 'bg-purple-100 text-purple-600', active: false },
          ].map((badge, i) => (
            <div key={i} className={`aspect-square rounded-[2rem] flex flex-col items-center justify-center gap-2 border transition-all ${badge.active ? `${badge.color} border-transparent shadow-lg` : 'bg-gray-50 text-gray-300 border-gray-100'}`}>
              <i className={`fas fa-${badge.icon} text-2xl`}></i>
              <span className="text-[10px] font-bold">{badge.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileStats;
