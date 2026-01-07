
import React from 'react';
import { Check, X, AlertCircle, Eye, ShieldCheck, Music as MusicIcon } from 'lucide-react';
import { Music } from '../types';

interface AdminProps {
  musics: Music[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const Admin: React.FC<AdminProps> = ({ musics, onApprove, onReject }) => {
  const pending = musics.filter(m => !m.approved);

  return (
    <div className="py-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-yellow-500/20 text-yellow-500 rounded-xl flex items-center justify-center shrink-0">
          <ShieldCheck size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-black tracking-tighter">PAINEL DE MODERAÇÃO</h1>
          <p className="text-zinc-400">Gerencie os novos talentos e garanta a qualidade do som.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1 tracking-widest">Aguardando</p>
          <h3 className="text-3xl font-black text-yellow-500">{pending.length}</h3>
        </div>
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1 tracking-widest">Total Geral</p>
          <h3 className="text-3xl font-black">{musics.length}</h3>
        </div>
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1 tracking-widest">Plays Totais</p>
          <h3 className="text-3xl font-black text-zinc-300">
            {musics.reduce((acc, curr) => acc + curr.plays, 0).toLocaleString()}
          </h3>
        </div>
        <div className="bg-zinc-900/50 p-6 rounded-2xl border border-zinc-800">
          <p className="text-zinc-500 text-[10px] font-bold uppercase mb-1 tracking-widest">Artistas</p>
          <h3 className="text-3xl font-black text-zinc-300">42</h3>
        </div>
      </div>

      <section>
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <AlertCircle size={20} className="text-yellow-500" />
          FILA DE APROVAÇÃO
        </h2>

        {pending.length === 0 ? (
          <div className="bg-zinc-900/30 border border-zinc-800/50 p-16 rounded-3xl text-center">
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <MusicIcon className="text-zinc-600" size={32} />
            </div>
            <p className="text-zinc-500 font-medium">Tudo em dia! Nenhuma música pendente.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pending.map((music) => (
              <div
                key={music.id}
                className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4 transition-all hover:border-zinc-700"
              >
                <img src={music.coverUrl} className="w-16 h-16 rounded-lg object-cover shadow-lg shadow-black/50" alt={music.title} />
                <div className="flex-1 text-center sm:text-left">
                  <h4 className="font-bold text-lg leading-tight">{music.title}</h4>
                  <p className="text-zinc-500 text-sm">por <span className="text-yellow-500/80">{music.artist}</span></p>
                  <p className="text-[10px] text-zinc-600 mt-1 uppercase font-bold tracking-tighter">{music.createdAt}</p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button 
                    onClick={() => onReject(music.id)}
                    className="flex-1 sm:flex-none p-3 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl transition-all" 
                    title="Recusar"
                  >
                    <X size={20} />
                  </button>
                  <button 
                    onClick={() => onApprove(music.id)}
                    className="flex-1 sm:flex-none py-3 px-6 bg-yellow-500 text-black font-black flex items-center justify-center gap-2 rounded-xl hover:bg-yellow-400 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Check size={20} />
                    APROVAR
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Admin;
