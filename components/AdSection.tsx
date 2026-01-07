
import React from 'react';
import { ExternalLink, DollarSign, Megaphone, X, ShoppingBag, Music } from 'lucide-react';

interface AdSectionProps {
  type?: 'banner' | 'card';
}

const AdSection: React.FC<AdSectionProps> = ({ type = 'banner' }) => {
  const ads = [
    {
      title: "CERVEJA DO BAILE - GELADA!",
      desc: "A queridinha de Campos agora com entrega no 24h.",
      cta: "PEDIR AGORA",
      image: "https://images.unsplash.com/photo-1566633806327-68e152aaf26d?w=800&q=80",
      icon: <ShoppingBag size={14} />
    },
    {
      title: "EUROPA PRODUÇÕES - VESTUÁRIO",
      desc: "Novos drops de camisas e correntes da elite.",
      cta: "VER CATÁLOGO",
      image: "https://images.unsplash.com/photo-1552068751-34cb5cf055b3?w=800&q=80",
      icon: <Music size={14} />
    },
    {
      title: "EQUIPE TURBO - SOM AUTOMOTIVO",
      desc: "O paredão mais pesado de Campos. Agende seu evento.",
      cta: "ORÇAMENTO",
      image: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=800&q=80",
      icon: <Megaphone size={14} />
    }
  ];

  const ad = ads[Math.floor(Math.random() * ads.length)];

  if (type === 'card') {
    return (
      <div className="bg-zinc-900 border border-yellow-500/20 rounded-[32px] overflow-hidden group relative">
        <div className="absolute top-3 right-3 z-10 bg-black/60 backdrop-blur-md px-2 py-1 rounded-md">
          <span className="text-[8px] font-black text-yellow-500 uppercase tracking-widest">Patrocinado</span>
        </div>
        <img src={ad.image} className="w-full h-40 object-cover opacity-50 group-hover:opacity-70 transition-opacity" alt="Ad" />
        <div className="p-5">
          <h4 className="text-xs font-black text-white uppercase italic mb-1">{ad.title}</h4>
          <p className="text-[10px] text-zinc-500 font-bold mb-4 uppercase leading-tight">{ad.desc}</p>
          <button className="w-full py-3 bg-yellow-500 text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2">
            {ad.cta} <ExternalLink size={12} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-gradient-to-r from-yellow-500/10 to-zinc-900 border border-yellow-500/20 rounded-[32px] p-6 md:p-8 my-8 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden group">
      <div className="absolute -right-10 -top-10 opacity-5 group-hover:rotate-12 transition-transform">
        <Megaphone size={200} className="text-yellow-500" />
      </div>
      
      <div className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-2xl overflow-hidden shadow-2xl border border-yellow-500/30">
        <img src={ad.image} className="w-full h-full object-cover" alt="Sponsor" />
      </div>

      <div className="flex-1 text-center md:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-yellow-500 text-black rounded-full mb-3 shadow-lg">
          {ad.icon}
          <span className="text-[8px] font-black uppercase tracking-widest">ANÚNCIO DE ELITE</span>
        </div>
        <h3 className="text-xl md:text-2xl font-black text-white italic uppercase tracking-tighter mb-2">{ad.title}</h3>
        <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest leading-relaxed max-w-md">{ad.desc}</p>
      </div>

      <button className="px-8 py-4 bg-white text-black text-xs font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-yellow-500 transition-all shadow-xl hover:scale-105 active:scale-95 shrink-0">
        {ad.cta}
      </button>
    </div>
  );
};

export default AdSection;
