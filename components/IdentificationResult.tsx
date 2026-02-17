
import React, { useState, useRef, TouchEvent } from 'react';
import { SpeciesIdentification } from '../types';

interface IdentificationResultProps {
  identification: SpeciesIdentification;
  media: { type: 'image' | 'audio', data: string } | null;
  onConfirm: (updatedId: SpeciesIdentification) => void;
  onCancel: () => void;
}

const IdentificationResult: React.FC<IdentificationResultProps> = ({ identification, media, onConfirm, onCancel }) => {
  const confidence = Math.round(identification.confidence * 100);
  const isLowConfidence = identification.confidence < 0.5;
  
  const [editedName, setEditedName] = useState(identification.commonName);
  
  // Zoom & Pan State
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [lastTouch, setLastTouch] = useState<{ x: number, y: number } | null>(null);
  const [lastDist, setLastDist] = useState<number | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      setLastTouch({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    } else if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setLastDist(dist);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 1 && lastTouch && scale > 1) {
      const deltaX = e.touches[0].clientX - lastTouch.x;
      const deltaY = e.touches[0].clientY - lastTouch.y;
      
      setPosition(prev => ({
        x: prev.x + deltaX,
        y: prev.y + deltaY
      }));
      setLastTouch({ x: e.touches[0].clientX, y: e.touches[0].clientY });
    } else if (e.touches.length === 2 && lastDist) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      
      const delta = dist / lastDist;
      setScale(prev => Math.min(Math.max(1, prev * delta), 5));
      setLastDist(dist);
    }
  };

  const handleTouchEnd = () => {
    setLastTouch(null);
    setLastDist(null);
    if (scale < 1.1) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleFinalConfirm = () => {
    onConfirm({
      ...identification,
      commonName: editedName
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="bg-white rounded-[3rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden border border-emerald-50 flex flex-col">
        
        {/* Media Preview Section */}
        {media?.type === 'image' && (
          <div 
            ref={containerRef}
            className="relative h-72 w-full bg-black overflow-hidden cursor-move touch-none"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img 
              src={media.data} 
              alt="Captured Wildlife" 
              className="w-full h-full object-cover transition-transform duration-75 ease-out origin-center"
              style={{
                transform: `scale(${scale}) translate(${position.x / scale}px, ${position.y / scale}px)`
              }}
            />
            <div className="absolute bottom-4 right-4 flex gap-2">
              {scale > 1 && (
                <button onClick={() => { setScale(1); setPosition({x:0,y:0}); }} className="bg-white/20 backdrop-blur-md text-white w-10 h-10 rounded-full flex items-center justify-center border border-white/20 shadow-lg">
                  <i className="fas fa-compress-arrows-alt"></i>
                </button>
              )}
              <div className="bg-emerald-900/40 backdrop-blur-md text-[10px] text-white px-3 py-1 rounded-full border border-white/10 flex items-center gap-1">
                {scale.toFixed(1)}x
              </div>
            </div>
          </div>
        )}

        <div className={`p-8 text-white relative transition-colors duration-500 ${isLowConfidence ? 'bg-amber-600' : 'bg-emerald-900'}`}>
          <div className="relative flex justify-between items-start">
            <div className="space-y-3 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-70 block mb-1">
                {isLowConfidence ? 'نیازمند بازنگری انسانی' : 'نتیجه شناسایی'}
              </span>
              
              <div className="relative group">
                <input 
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="w-full bg-black/10 text-white px-0 py-1 rounded-lg font-black text-3xl shadow-none border-none focus:outline-none focus:bg-black/20 focus:px-3 transition-all"
                  placeholder="نام گونه را بنویسید..."
                />
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 opacity-30 group-focus-within:opacity-0">
                  <i className="fas fa-pen text-[10px]"></i>
                </div>
              </div>
              
              <p className="text-sm font-medium opacity-60 italic">{identification.scientificName}</p>
              
              {isLowConfidence && (
                <div className="flex items-center gap-2 bg-white/10 p-2 rounded-xl border border-white/10 mt-2">
                  <i className="fas fa-triangle-exclamation text-amber-200 text-xs"></i>
                  <p className="text-[9px] font-bold">دقت هوش مصنوعی پایین است؛ لطفاً نام را چک کنید.</p>
                </div>
              )}
            </div>
            
            <div className={`backdrop-blur-md rounded-2xl p-3 text-center border border-white/10 ml-4 h-fit ${isLowConfidence ? 'bg-black/20' : 'bg-white/10'}`}>
              <span className="block text-[8px] font-bold uppercase tracking-widest opacity-70">دقت</span>
              <span className="text-xl font-black">{confidence}%</span>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-emerald-900/40">
              <i className="fas fa-quote-right text-xs"></i>
              <span className="text-[10px] font-bold uppercase tracking-widest">تحلیل سیستم</span>
            </div>
            <p className="text-emerald-900/80 leading-relaxed text-sm font-medium">
              {identification.description}
            </p>
          </div>

          {identification.conservationStatus && (
            <div className="flex items-center gap-4 bg-orange-50/50 p-5 rounded-[2rem] border border-orange-100">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600">
                <i className="fas fa-shield-cat text-xl"></i>
              </div>
              <div>
                <span className="block text-[10px] text-orange-800/50 font-bold uppercase tracking-widest">وضعیت حفاظتی</span>
                <span className="text-sm text-orange-900 font-extrabold">{identification.conservationStatus}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 px-2">
        <button 
          onClick={handleFinalConfirm}
          className={`${isLowConfidence ? 'bg-amber-600' : 'bg-emerald-700'} text-white py-5 rounded-[1.8rem] font-extrabold shadow-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all`}
        >
          <i className={`fas ${isLowConfidence ? 'fa-pen-to-square' : 'fa-check-double'}`}></i>
          تایید و ادامه ثبت
        </button>
        <button 
          onClick={onCancel}
          className="text-emerald-900/40 py-4 font-bold text-sm hover:text-emerald-900/60 transition-colors"
        >
          انصراف و تلاش مجدد
        </button>
      </div>
    </div>
  );
};

export default IdentificationResult;
