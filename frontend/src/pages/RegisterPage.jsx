import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, User, Mail, Lock, ArrowRight } from 'lucide-react';

export default function RegisterPage({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Kayıt olur olmaz giriş yapmış sayıyoruz
    if(name && email && password) {
        onLogin({ 
            name: name, 
            email: email,
            id: Date.now() 
        });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100 dark:border-gray-700">
        <div className="flex justify-center mb-6">
            <div className="bg-pink-100 p-3 rounded-full">
                <Heart className="w-8 h-8 text-pink-600 fill-current" />
            </div>
        </div>
        <h2 className="text-3xl font-black text-center text-gray-800 dark:text-white mb-2">Aramıza Katıl! 🚀</h2>
        <p className="text-center text-gray-500 mb-8">Sağlıklı bir gelecek için ilk adımı at.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Ad Soyad</label>
            <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                  placeholder="Adın Soyadın"
                  required
                />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">E-posta</label>
            <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                  placeholder="ornek@email.com"
                  required
                />
            </div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Şifre</label>
            <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                  placeholder="••••••••"
                  required
                />
            </div>
          </div>
          
          <button type="submit" className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 rounded-xl shadow-lg transition-transform hover:scale-[1.02] flex items-center justify-center">
            Kayıt Ol <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-center">
            <p className="text-gray-500 text-sm">Zaten hesabın var mı? <Link to="/login" className="text-pink-600 font-bold hover:underline">Giriş Yap</Link></p>
        </div>
      </div>
    </div>
  );
}