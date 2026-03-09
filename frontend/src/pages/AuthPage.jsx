import React, { useState } from 'react';
import { Heart, User, Mail, Lock, ArrowRight } from 'lucide-react';
import axios from 'axios';

export default function AuthPage({ onLogin, apiUrl }) {
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
        const endpoint = authMode === 'login' ? '/login' : '/register';
        
        // 🚀 DÜZELTİLEN KISIM: Dışarıdan gelen eski linki ezip, doğrudan bulut motorumuzu bağladık!
        const res = await axios.post(`https://biotech-app.onrender.com/api${endpoint}`, authForm);
        
        onLogin(res.data); // Başarılı olursa App.jsx'e haber ver
    } catch (error) {
        setAuthError(error.response?.data?.error || "Bir hata oluştu");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-fuchsia-700 via-purple-800 to-indigo-900 flex items-center justify-center p-6 font-sans">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl w-full max-w-md shadow-2xl text-white">
            <div className="text-center mb-8">
                <div className="bg-white/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <Heart className="w-10 h-10 text-pink-300" fill="currentColor" />
                </div>
                <h1 className="text-4xl font-black mb-2 tracking-tight">BioTech</h1>
                <p className="text-purple-200">Sağlığın için ilk adımı at.</p>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
                {authMode === 'register' && (
                    <div className="relative">
                        <User className="absolute left-4 top-4 text-purple-300 w-5 h-5" />
                        <input type="text" placeholder="Adın Soyadın" className="w-full bg-black/20 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-pink-500 transition-all placeholder-purple-300/50 font-bold" value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})} required />
                    </div>
                )}
                <div className="relative">
                    <Mail className="absolute left-4 top-4 text-purple-300 w-5 h-5" />
                    <input type="email" placeholder="E-posta Adresin" className="w-full bg-black/20 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-pink-500 transition-all placeholder-purple-300/50 font-bold" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} required />
                </div>
                <div className="relative">
                    <Lock className="absolute left-4 top-4 text-purple-300 w-5 h-5" />
                    <input type="password" placeholder="Şifren" className="w-full bg-black/20 border border-white/10 rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:border-pink-500 transition-all placeholder-purple-300/50 font-bold" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} required />
                </div>
                {authError && <div className="bg-red-500/20 text-red-200 p-3 rounded-xl text-sm font-bold text-center border border-red-500/50">{authError}</div>}
                <button type="submit" className="w-full bg-gradient-to-r from-pink-500 to-rose-600 py-4 rounded-xl font-black text-lg shadow-lg hover:scale-105 transition-all flex items-center justify-center group">{authMode === 'login' ? 'Giriş Yap' : 'Kayıt Ol'} <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" /></button>
            </form>
            <div className="mt-8 text-center">
                <button onClick={() => {setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError('');}} className="text-pink-300 font-bold hover:text-white hover:underline transition-colors">{authMode === 'login' ? 'Hesabın yok mu? Kayıt Ol' : 'Hesabın var mı? Giriş Yap'}</button>
            </div>
        </div>
    </div>
  );
}