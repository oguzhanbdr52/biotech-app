import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if(email && password) {
        onLogin({ 
            name: 'Oğuzhan BODUR', 
            email: email,
            id: 1 
        });
    }
  };

  return (
    // ANA KAPSAYICI
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-fuchsia-600 via-purple-700 to-indigo-900 px-4 font-sans relative overflow-hidden">
      
      {/* --- İSTENEN ÇİZGİLİ / KATLAMA DOKUSU --- */}
      {/* Burada birden fazla ışık katmanını üst üste bindirerek o "WhatsApp sıkıştırması"na benzeyen 
          ama çok daha kaliteli, "katlanmış kağıt" hissi veren dokuyu oluşturuyoruz.
          mix-blend-overlay: Renklerin alttaki morla kaynaşmasını sağlar.
      */}
      <div className="absolute inset-0 z-0 pointer-events-none mix-blend-overlay opacity-50"
           style={{
             backgroundImage: `
               /* 1. Geniş Katlama İzi (Sağ alttan sol üste) */
               linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.1) 45%, transparent 55%),
               
               /* 2. Hafif Gölgelendirme (Derinlik katar) */
               linear-gradient(-65deg, transparent 60%, rgba(0,0,0,0.1) 65%, transparent 75%),
               
               /* 3. İnce Işık Kırılmaları (O "çizgi çizgi" hissini veren kısım) */
               repeating-linear-gradient(
                 -45deg, 
                 transparent, 
                 transparent 10px, 
                 rgba(255,255,255,0.03) 10px, 
                 rgba(255,255,255,0.03) 20px
               )
             `,
             backgroundSize: '100% 100%'
           }}>
      </div>
      {/* ------------------------------------------ */}

      {/* GLASSMORPHISM KART */}
      <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl overflow-hidden">
        
        {/* Kartın arkasındaki hafif parlama (Süsleme) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-pink-500/20 rounded-full blur-[60px] -mt-10"></div>

        <div className="relative z-20 flex flex-col items-center">
            
            {/* İKON DAİRESİ */}
            <div className="bg-white/20 p-4 rounded-full mb-4 shadow-lg ring-1 ring-white/30 backdrop-blur-md">
                <Heart className="w-8 h-8 text-pink-200 fill-current" />
            </div>

            {/* BAŞLIKLAR */}
            <h2 className="text-4xl font-black text-white tracking-tight mb-2 drop-shadow-lg">BioTech</h2>
            <p className="text-purple-100 text-sm font-medium mb-8 opacity-90">Sağlığın için ilk adımı at.</p>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="w-full space-y-5">
              
              {/* E-posta Input */}
              <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-200 group-focus-within:text-white transition-colors">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 text-white placeholder-purple-200/60 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:bg-black/30 focus:border-white/30 focus:ring-2 focus:ring-pink-500/30 transition-all shadow-inner"
                    placeholder="E-posta Adresin"
                    required
                  />
              </div>

              {/* Şifre Input */}
              <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-200 group-focus-within:text-white transition-colors">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 text-white placeholder-purple-200/60 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:bg-black/30 focus:border-white/30 focus:ring-2 focus:ring-pink-500/30 transition-all shadow-inner"
                    placeholder="Şifren"
                    required
                  />
              </div>
              
              {/* GİRİŞ YAP BUTONU */}
              <button 
                type="submit" 
                className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white font-black py-4 rounded-2xl shadow-lg shadow-pink-600/30 transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center mt-4 text-lg"
              >
                Giriş Yap <ArrowRight className="ml-2 w-5 h-5" />
              </button>

            </form>

            {/* ALT LİNK */}
            <div className="mt-8 text-center">
                <p className="text-purple-100/80 text-sm">
                    Hesabın yok mu? <Link to="/register" className="text-white font-bold hover:underline hover:text-pink-200 transition-colors ml-1">Kayıt Ol</Link>
                </p>
            </div>
        </div>
      </div>
    </div>
  );
}