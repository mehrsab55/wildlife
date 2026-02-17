
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { askWildlifeAssistant } from '../services/gemini';

const WildlifeAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'سلام محیط‌بان گرامی. من دستیار هوشمند شما هستم. چطور می‌توانم کمک کنم؟',
      timestamp: new Date().toISOString()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: ChatMessage = { role: 'user', content: input, timestamp: new Date().toISOString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await askWildlifeAssistant(input, messages);
      setMessages(prev => [...prev, response]);
    } catch (err) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'خطا در برقراری ارتباط با سرور.', 
        timestamp: new Date().toISOString() 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500 overflow-hidden">
      <div className="bg-emerald-900 p-5 rounded-t-[2rem] text-white flex items-center gap-4 flex-shrink-0">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
          <i className="fas fa-robot text-lg"></i>
        </div>
        <div>
          <h2 className="font-black text-base">دستیار محیط‌بان</h2>
          <p className="text-[8px] text-emerald-300 font-bold uppercase tracking-widest">Powered by Gemini AI</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-emerald-50/30 no-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[90%] p-4 rounded-2xl text-xs leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-tr-none' 
                : 'bg-white text-emerald-950 rounded-tl-none border border-emerald-100'
            }`}>
              {msg.content}
              {msg.links && msg.links.length > 0 && (
                <div className="mt-3 pt-3 border-t border-emerald-100/20">
                  <p className="text-[9px] font-bold mb-2 opacity-60">منابع پیشنهادی:</p>
                  <div className="flex flex-wrap gap-2">
                    {msg.links.map((link, li) => (
                      <a key={li} href={link.uri} target="_blank" rel="noreferrer" className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <i className="fas fa-link text-[8px]"></i> {link.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-end">
            <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-emerald-100 flex gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-300 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-3 bg-white rounded-b-[2rem] border-t border-emerald-50 flex-shrink-0">
        <div className="flex items-center gap-2 bg-emerald-50 p-1.5 rounded-xl border border-emerald-100">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="سوال خود را بپرسید..."
            className="flex-1 bg-transparent px-3 py-1.5 text-xs focus:outline-none"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="w-9 h-9 bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-lg disabled:opacity-50"
          >
            <i className="fas fa-paper-plane-rtl text-xs"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WildlifeAssistant;
