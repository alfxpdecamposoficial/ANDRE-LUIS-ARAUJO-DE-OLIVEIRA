
import React, { useState, useMemo } from 'react';
import { User, UserRole } from '../types';
import { Search, Users, Quote, ShieldCheck, UserPlus, UserCheck, AtSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ArtistsProps {
  artists: User[];
  currentUser: User | null;
  onToggleFollow: (artistId: string) => void;
}

const Artists: React.FC<ArtistsProps> = ({ artists, currentUser, onToggleFollow }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  
  const filteredArtists = useMemo(() => {
    return artists.filter(artist => {
      const search = searchTerm.toLowerCase().trim();
      return artist.name.toLowerCase().includes(search) || artist.username?.toLowerCase().includes(search);
    });
  }, [artists, searchTerm]);

  return (
    <div className="py-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter flex items-center gap-3 italic text-white uppercase">
            ARTISTAS <span className="text-yellow-500">DA ELITE</span>
          </h1>
          <p className="text-zinc-500 font-black uppercase text-[10px] tracking-widest mt-1">A tropa que faz o som de Campos acontecer.</p>
        </div>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={20} />
          <input 
            type="text" 
            placeholder="Pesquisar MC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-xs font-black uppercase text-white outline-none focus:ring-2 focus:ring-yellow-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-x-6 gap-y-12">
        {filteredArtists.map((artist) => {
          const isFollowing = currentUser?.followingIds?.includes(artist.uid);
          return (
            <div key={artist.uid} onClick={() => navigate(`/user/${artist.uid}`)} className="flex flex-col items-center cursor-pointer group">
              <div className="relative mb-4 w-full aspect-square">
                <div className={`w-full h-full rounded-full overflow-hidden ring-4 ${artist.verified ? 'ring-yellow-500 shadow-lg shadow-yellow-500/20' : 'ring-zinc-900'}`}>
                  <img src={artist.avatarUrl || `https://picsum.photos/seed/${artist.uid}/400`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
                {artist.verified && (
                  <div className="absolute bottom-1 right-1 bg-yellow-500 text-black p-1.5 rounded-full border-4 border-zinc-950">
                    <ShieldCheck size={14} fill="currentColor" />
                  </div>
                )}
              </div>
              <div className="text-center w-full px-2 space-y-2">
                <h3 className="font-black text-white truncate uppercase tracking-tighter text-sm group-hover:text-yellow-500 transition-colors">{artist.name}</h3>
                <button
                  onClick={(e) => { e.stopPropagation(); onToggleFollow(artist.uid); }}
                  className={`w-full py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                    isFollowing ? 'bg-zinc-800 text-zinc-400' : 'bg-yellow-500 text-black shadow-lg shadow-yellow-500/20'
                  }`}
                >
                  {isFollowing ? <UserCheck size={12} /> : <UserPlus size={12} />}
                  {isFollowing ? 'SEGUINDO' : 'SEGUIR'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Artists;
