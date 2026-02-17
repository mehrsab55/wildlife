
import React, { useState, useRef, useEffect } from 'react';

interface MediaCaptureProps {
  onCaptured: (type: 'image' | 'audio', data: string, isEmergency?: boolean) => void;
}

const MediaCapture: React.FC<MediaCaptureProps> = ({ onCaptured }) => {
  const [activeTab, setActiveTab] = useState<'image' | 'audio'>('image');
  const [isLive, setIsLive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStreams = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsLive(false);
    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  useEffect(() => {
    return () => stopStreams();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' }, 
        audio: false 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsLive(true);
      }
    } catch (err) {
      alert("دسترسی به دوربین مسدود است.");
    }
  };

  const capturePhoto = (isEmergency: boolean = false) => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);
      onCaptured('image', canvas.toDataURL('image/jpeg', 0.9), isEmergency);
      stopStreams();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => onCaptured('audio', reader.result as string);
        reader.readAsDataURL(blob);
      };
      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => setRecordingTime(t => t + 1), 1000);
    } catch (err) {
      alert("دسترسی به میکروفون میسر نیست.");
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const r = new FileReader();
      r.onload = (ev) => onCaptured('image', ev.target?.result as string);
      r.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-700">
      {/* SOS Quick Action */}
      <button 
        onClick={() => {
          if (!isLive) startCamera();
          else capturePhoto(true);
        }}
        className="w-full bg-red-600 text-white p-4 rounded-[1.8rem] flex items-center justify-between shadow-lg shadow-red-200 active:scale-95 transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
            <i className="fas fa-triangle-exclamation"></i>
          </div>
          <div className="text-right">
            <span className="block font-black text-sm">گزارش حادثه فوری (SOS)</span>
            <span className="block text-[9px] font-bold opacity-70">شکار، آتش‌سوزی یا حیوان زخمی</span>
          </div>
        </div>
        <i className="fas fa-chevron-left group-hover:-translate-x-1 transition-transform"></i>
      </button>

      {/* Tab Switcher */}
      <div className="bg-emerald-50/50 p-1.5 rounded-[2rem] flex items-center border border-emerald-100/50 shadow-inner">
        {(['image', 'audio'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 rounded-[1.5rem] text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              activeTab === tab 
              ? 'bg-white text-emerald-800 shadow-[0_10px_20px_rgba(0,0,0,0.05)]' 
              : 'text-emerald-900/40 hover:text-emerald-900/60'
            }`}
          >
            <i className={`fas fa-${tab === 'image' ? 'camera' : 'microphone-lines'}`}></i>
            {tab === 'image' ? 'ثبت تصویر' : 'ضبط صدا'}
          </button>
        ))}
      </div>

      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-[3rem] blur opacity-10"></div>
        <div className="relative bg-white rounded-[2.8rem] overflow-hidden shadow-2xl border border-white min-h-[420px] flex flex-col">
          {activeTab === 'image' ? (
            isLive ? (
              <div className="relative flex-1 bg-emerald-950">
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-8">
                  <button onClick={stopStreams} className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center">
                    <i className="fas fa-times"></i>
                  </button>
                  <button 
                    onClick={() => capturePhoto(false)}
                    className="w-20 h-20 bg-white rounded-full p-1.5 shadow-[0_0_30px_rgba(255,255,255,0.4)]"
                  >
                    <div className="w-full h-full rounded-full border-4 border-emerald-600 bg-white flex items-center justify-center">
                      <div className="w-12 h-12 bg-emerald-600/10 rounded-full"></div>
                    </div>
                  </button>
                  <div className="w-12 h-12"></div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8">
                <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center animate-float">
                  <i className="fas fa-camera-retro text-4xl text-emerald-600"></i>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-emerald-900">آماده پایش هستید؟</h3>
                  <p className="text-emerald-900/50 text-[11px] leading-relaxed">دوربین را به سمت حیات وحش بگیرید تا سیستم هوشمند گونه را شناسایی کند.</p>
                </div>
                <div className="w-full grid gap-3">
                  <button 
                    onClick={startCamera}
                    className="bg-emerald-800 text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-200 active:scale-95 transition-all"
                  >
                    شروع پایش تصویری
                  </button>
                  <label className="flex items-center justify-center gap-3 bg-emerald-50 text-emerald-800 py-4 rounded-2xl font-bold cursor-pointer hover:bg-emerald-100 transition-colors">
                    <i className="fas fa-images"></i>
                    بارگذاری از گالری
                    <input type="file" accept="image/*" className="hidden" onChange={handleGalleryUpload} />
                  </label>
                </div>
              </div>
            )
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-8">
              {isRecording ? (
                <div className="space-y-10 w-full">
                  <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
                    <div className="absolute inset-0 bg-emerald-100 rounded-full animate-ping opacity-20"></div>
                    <div className="relative w-24 h-24 bg-emerald-700 rounded-full flex items-center justify-center text-white text-3xl shadow-2xl">
                      <i className="fas fa-microphone-lines"></i>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <span className="text-3xl font-black text-emerald-900 font-mono tracking-tighter">
                      {Math.floor(recordingTime/60)}:{(recordingTime%60).toString().padStart(2,'0')}
                    </span>
                    <p className="text-emerald-600 font-bold text-[9px] uppercase tracking-widest">در حال ضبط صدای محیط...</p>
                  </div>
                  <button 
                    onClick={() => { mediaRecorderRef.current?.stop(); stopStreams(); }}
                    className="w-full bg-red-500 text-white py-4 rounded-2xl font-bold shadow-xl shadow-red-200"
                  >
                    پایان و تحلیل صوتی
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center animate-float">
                    <i className="fas fa-waveform text-4xl text-emerald-600"></i>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-emerald-900">شنود حیات وحش</h3>
                    <p className="text-emerald-900/50 text-[11px] leading-relaxed">صدای گونه‌های پنهان یا پرندگان را برای شناسایی ضبط کنید.</p>
                  </div>
                  <button 
                    onClick={startRecording}
                    className="w-full bg-emerald-800 text-white py-4 rounded-2xl font-bold shadow-xl shadow-emerald-200"
                  >
                    شروع ضبط زنده
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      
      <canvas ref={canvasRef} className="hidden"></canvas>
    </div>
  );
};

export default MediaCapture;
