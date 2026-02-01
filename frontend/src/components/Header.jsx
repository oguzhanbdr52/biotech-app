import React from 'react';
import { Heart } from 'lucide-react';

export default function Header() {
  return (
    // DÜZELTME: Renkler resimdeki gibi canlı Fuşya -> Pembe geçişli yapıldı
    <header className="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white shadow-lg sticky top-0 z-40">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between max-w-5xl">
        
        {/* Logo ve İsim Alanı */}
        <div className="flex items-center space-x-2">
          {/* Kalp İkonu (Resimdeki gibi beyaz ve dolu) */}
          <Heart className="w-6 h-6 text-white fill-current animate-pulse" />
          
          {/* Uygulama Adı */}
          <h1 className="text-xl font-black tracking-wider drop-shadow-md">
            BioTech
          </h1>
        </div>

      </div>
    </header>
  );
}