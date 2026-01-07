
import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Zap, DollarSign } from 'lucide-react';

interface InterstitialAdProps {
  onClose: () => void;
}

const InterstitialAd: React.FC<InterstitialAdProps> = ({ onClose }) => {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="max-w-md w-full relative">
        {countdown === 0 && (
          <button 
            onClick={onClose}
            className="absolute -top-12 right-0 p-3 text-zinc-500 hover:text-white transition-colors"
          >
            <X size={32} />
          </button>
        )}

        <div className="bg-zinc-900 border border-yellow-500/30 rounded-[40px] overflow-hidden shadow-[0_0_80px_rgba(234,179,8,0.1)]">
          <div className="aspect-[4/5] relative">
            <img 
              src="https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=800&q=80" 
              className="w-full h-full object-cover opacity-60" 
              alt="Ad Content"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent" />
            
            <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full border border-white/10">
              <Zap size={14} className="text-yellow-500" fill="currentColor" />
              <span className="text-[10px] font-black text-white uppercase tracking-widest">OFERTA ELITE</span>
            </div>

            <div className="absolute bottom-10 left-8 right-8 text-center space-y-4">
              <h2 className="text-3xl md:text-4xl font-black italic uppercase text-white tracking-tighter leading-tight">
                DOMINE A <span className="text-yellow-500">CENA</span> COM O KIT EUROPA
              </h2>
              <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">O vestuário oficial dos MCs de Campos.</p>
              
              <button className="w-full py-5 bg-yellow-500 text-black font-black rounded-2xl flex items-center justify-center gap-3 shadow-2xl hover:bg-yellow-400 transition-all uppercase tracking-widest text-xs">
                QUERO MEU KIT <ExternalLink size={18} />
              </button>
              
              {countdown > 0 && (
                <p className="text-[10px] text-zinc-600 font-black uppercase tracking-widest">Pode fechar em {countdown}s</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <div className="inline-flex items-center gap-2 text-[9px] font-black text-zinc-600 uppercase tracking-widest opacity-50">
            <DollarSign size={12} /> PUBLICIDADE CAMPOS FUNK NETWORK
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterstitialAd;
