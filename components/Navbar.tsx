
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Users, Upload, LogIn, LogOut, User as UserIcon, Film, Download as InstallIcon, Music } from 'lucide-react';
import { User, UserRole } from '../types';
import Logo from './Logo';

interface NavbarProps {
  user: User | null;
  onLogout: () => void;
  logo?: string;
  onInstall?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, logo, onInstall }) => {
  const location = useLocation();

  const navItems = [
    { label: 'Início', path: '/', icon: Home },
    { label: 'Feed Vídeos', path: '/videos', icon: Film },
    { label: 'Descobrir Artistas', path: '/artists', icon: Users },
  ];

  if (user) {
    navItems.push({ label: 'Perfil Oficial', path: '/profile', icon: UserIcon });
  }

  if (user?.role === UserRole.ARTIST) {
    navItems.push({ label: 'Subir Hit', path: '/upload', icon: Upload });
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed left-0 top-0 h-screen w-20 md:w-64 bg-dark border-r border-white/5 flex flex-col py-6 px-4 z-40">
      <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => window.location.href = '/'}>
        <div className="w-10 h-10 bg-[#ff5500] rounded flex items-center justify-center shadow-lg shadow-[#ff5500]/20">
          <Music className="text-white" size={24} fill="white" />
        </div>
        <span className="hidden md:block font-black text-lg tracking-tighter text-white italic uppercase">
          CAMPOS <span className="text-[#ff5500]">FUNK</span>
        </span>
      </div>

      <div className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-4 p-3 rounded transition-all ${
              isActive(item.path)
                ? 'bg-[#ff5500] text-white font-bold shadow-lg shadow-[#ff5500]/10'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <item.icon size={20} />
            <span className="hidden md:block text-xs font-bold uppercase tracking-widest">{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-auto pt-4 border-t border-white/5">
        {user ? (
          <button
            onClick={onLogout}
            className="flex items-center gap-4 p-3 w-full rounded text-zinc-500 hover:text-red-500 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={20} />
            <span className="hidden md:block text-xs font-bold uppercase tracking-widest">Sair da conta</span>
          </button>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-4 p-4 w-full rounded bg-[#ff5500] text-white font-bold hover:bg-[#ff6600] transition-colors shadow-lg shadow-[#ff5500]/10"
          >
            <LogIn size={20} />
            <span className="hidden md:block text-xs uppercase tracking-widest">Entrar no Baile</span>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
