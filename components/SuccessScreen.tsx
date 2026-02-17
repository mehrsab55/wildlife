
import React from 'react';

interface SuccessScreenProps {
  onReset: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({ onReset }) => {
  return (
    <div className="h-full flex flex-col items-center justify-center space-y-8 animate-in zoom-in duration-500">
      <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-5xl text-emerald-600 shadow-inner">
        <i className="fas fa-check-circle"></i>
      </div>
      
      <div className="text-center space-y-3">
        <h2 className="text-2xl font-bold text-gray-800">با موفقیت ثبت شد!</h2>
        <p className="text-gray-500 max-w-[250px]">اطلاعات گونه به همراه مختصات دقیق در دیتابیس آنلاین گوگل‌شیت ذخیره گردید.</p>
      </div>

      <div className="bg-emerald-50 p-6 rounded-3xl border border-emerald-100 w-full text-right">
        <h4 className="font-bold text-emerald-800 text-sm mb-2">اطلاعات ارسال شده:</h4>
        <ul className="text-xs text-emerald-700 space-y-1">
          <li><i className="fas fa-check ml-2"></i> نام گونه و مشخصات علمی</li>
          <li><i className="fas fa-check ml-2"></i> مختصات جغرافیایی (GPS)</li>
          <li><i className="fas fa-check ml-2"></i> زمان و تاریخ دقیق</li>
          <li><i className="fas fa-check ml-2"></i> یادداشت‌ها و رفتارشناسی</li>
        </ul>
      </div>

      <button 
        onClick={onReset}
        className="bg-emerald-600 text-white w-full py-4 rounded-2xl font-bold shadow-lg hover:bg-emerald-700 transition-all"
      >
        ثبت مشاهده جدید
      </button>
    </div>
  );
};

export default SuccessScreen;
