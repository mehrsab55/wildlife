
import React, { useState } from 'react';
import { LocationData } from '../types';

interface SightingFormProps {
  initialLocation: LocationData | null;
  isEmergency?: boolean;
  onSubmit: (details: { notes: string, count: number, behavior: string, manualLocation?: LocationData }) => void;
  onCancel: () => void;
}

const SightingForm: React.FC<SightingFormProps> = ({ initialLocation, isEmergency, onSubmit, onCancel }) => {
  const [notes, setNotes] = useState('');
  const [count, setCount] = useState(1);
  const [behavior, setBehavior] = useState(isEmergency ? 'تخلف/حادثه' : 'عادی');
  const [lat, setLat] = useState(initialLocation?.latitude.toString() || '');
  const [lng, setLng] = useState(initialLocation?.longitude.toString() || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      notes,
      count,
      behavior,
      manualLocation: {
        latitude: parseFloat(lat),
        longitude: parseFloat(lng)
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className={`bg-white rounded-3xl p-6 shadow-xl space-y-5 border ${isEmergency ? 'border-red-100' : 'border-emerald-50'}`}>
        <div className="flex items-center justify-between border-b pb-4 border-gray-100">
          <h3 className="text-xl font-bold text-gray-800">تکمیل اطلاعات {isEmergency ? 'حادثه' : 'مشاهده'}</h3>
          {isEmergency && <span className="text-[10px] bg-red-100 text-red-600 px-3 py-1 rounded-full font-black animate-pulse">گزارش قرمز</span>}
        </div>
        
        <div className="space-y-4 text-right">
          {!isEmergency && (
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">تعداد مشاهده شده</label>
              <div className="flex items-center gap-4 bg-gray-50 p-2 rounded-2xl border border-gray-100">
                <button 
                  type="button"
                  onClick={() => setCount(Math.max(1, count - 1))}
                  className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-600"
                >-</button>
                <span className="flex-1 text-center font-bold text-lg">{count}</span>
                <button 
                  type="button"
                  onClick={() => setCount(count + 1)}
                  className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center text-emerald-600"
                >+</button>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">نوع {isEmergency ? 'تخلف / وضعیت' : 'رفتار'}</label>
            <select 
              value={behavior}
              onChange={(e) => setBehavior(e.target.value)}
              className="w-full bg-gray-50 p-4 rounded-2xl border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 appearance-none"
            >
              {isEmergency ? (
                <>
                  <option value="شکار غیرمجاز">شکار غیرمجاز</option>
                  <option value="آتش‌سوزی">آتش‌سوزی</option>
                  <option value="حیوان زخمی">حیوان زخمی</option>
                  <option value="لاشه / تلفات">لاشه / تلفات</option>
                  <option value="تجاوز به مرز">تجاوز به مرز منطقه</option>
                </>
              ) : (
                <>
                  <option value="عادی">عادی</option>
                  <option value="تغذیه">در حال تغذیه</option>
                  <option value="استراحت">در حال استراحت</option>
                  <option value="جفت‌گیری">جفت‌گیری</option>
                  <option value="فرار">در حال فرار</option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">موقعیت دقیق GPS</label>
            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <span className="absolute left-3 top-3 text-[8px] font-bold opacity-30">LAT</span>
                <input 
                  type="number" step="any" placeholder="Latitude"
                  value={lat} onChange={(e) => setLat(e.target.value)}
                  className="w-full bg-gray-50 p-3 pl-8 rounded-xl border border-gray-100 text-left text-xs"
                />
              </div>
              <div className="relative">
                <span className="absolute left-3 top-3 text-[8px] font-bold opacity-30">LNG</span>
                <input 
                  type="number" step="any" placeholder="Longitude"
                  value={lng} onChange={(e) => setLng(e.target.value)}
                  className="w-full bg-gray-50 p-3 pl-8 rounded-xl border border-gray-100 text-left text-xs"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">یادداشت‌های محیط‌بانی</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isEmergency ? "جزئیات حادثه، نیاز به نیرو یا بالگرد..." : "توضیحات تکمیلی..."}
              className="w-full bg-gray-50 p-4 rounded-2xl border border-gray-100 min-h-[120px] text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <button 
          type="submit"
          className={`py-5 rounded-2xl font-black shadow-lg transition-all active:scale-95 flex items-center justify-center gap-3 ${
            isEmergency ? 'bg-red-600 text-white shadow-red-100' : 'bg-emerald-600 text-white shadow-emerald-100'
          }`}
        >
          <i className={`fas ${isEmergency ? 'fa-bullhorn' : 'fa-check'}`}></i>
          {isEmergency ? 'ارسال گزارش اضطراری' : 'ثبت نهایی مشاهده'}
        </button>
        <button 
          type="button"
          onClick={onCancel}
          className="text-gray-400 py-3 font-bold text-xs"
        >
          انصراف
        </button>
      </div>
    </form>
  );
};

export default SightingForm;
