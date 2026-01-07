
import React from 'react';
import { Disc } from 'lucide-react';

interface LogoProps {
  src?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ src, size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
    xl: 'w-32 h-32'
  };

  if (!src) {
    return (
      <div className={`${sizeClasses[size]} bg-yellow-500 rounded-xl flex items-center justify-center shadow-lg shadow-yellow-500/20 ${className}`}>
        <Disc className="text-black w-2/3 h-2/3 animate-spin-slow" />
      </div>
    );
  }

  return (
    <div className={`${sizeClasses[size]} rounded-xl overflow-hidden shadow-2xl border border-white/10 ${className}`}>
      <img src={src} alt="Campos Funk Oficial" className="w-full h-full object-cover" />
    </div>
  );
};

export default Logo;
