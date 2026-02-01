import React, { useState } from 'react';
import { User, Settings, LogOut, Trash2, Bell, Moon, ChevronRight, Edit2, Scale, Ruler, Activity } from 'lucide-react';

// PROPLARA DİKKAT: isDarkMode ve toggleDarkMode eklendi
export default function SettingsPage({ user, onLogout, onClearHistory, isDarkMode, toggleDarkMode }) {
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState({
    name: user.name,
    email: user.email,
    age: '24',
    weight: '60',
    height: '165'
  });

  const bmi = (userData.weight / ((userData.height / 100) ** 2)).toFixed(1);
  const getBmiStatus = (val) => {
    if (val < 18.5) return { label: 'Zayıf', color: 'text-blue-500' };
    if (val < 25) return { label: 'Normal', color: 'text-green-500' };
    if (val < 30) return { label: 'Kilolu', color: 'text-orange-500' };
    return { label: 'Obez', color: 'text-red-500' };
  };

  const bmiStatus = getBmiStatus(bmi);

  return (
     <div className="space-y-6 animate-fadeIn pb-24">
        {/* Üst Kart */}
        <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-black rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-pink-500/20 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex flex-col items-center text-center relative z-10">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-pink-500 to-purple-500 p-1 mb-4 shadow-lg">
               <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center text-3xl font-black">
                 {user.name.charAt(0).toUpperCase()}
               </div>
            </div>
            <h2 className="text-2xl font-black">{user.name}</h2>
            <p className="text-gray-400 text-sm">{user.email}</p>
            <button onClick={() => setIsEditing(!isEditing)} className="mt-4 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-full text-xs font-bold flex items-center transition-all border border-white/10">
              <Edit2 className="w-3 h-3 mr-2"/>{isEditing ? 'Bitti' : 'Düzenle'}
            </button>
          </div>
        </div>

        {/* Metrikler (Karanlık Mod Uyumlu) */}
        <div className="grid grid-cols-3 gap-3">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center transition-colors">
                <Scale className="w-5 h-5 text-purple-500 mb-2" />
                <div className="text-xs text-gray-400 font-bold">KİLO</div>
                {isEditing ? <input type="number" value={userData.weight} onChange={(e)=>setUserData({...userData, weight: e.target.value})} className="w-16 text-center bg-gray-100 rounded-md font-bold text-gray-800" /> : <div className="font-black text-xl text-gray-800 dark:text-white">{userData.weight}</div>}
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center transition-colors">
                <Ruler className="w-5 h-5 text-blue-500 mb-2" />
                <div className="text-xs text-gray-400 font-bold">BOY</div>
                {isEditing ? <input type="number" value={userData.height} onChange={(e)=>setUserData({...userData, height: e.target.value})} className="w-16 text-center bg-gray-100 rounded-md font-bold text-gray-800" /> : <div className="font-black text-xl text-gray-800 dark:text-white">{userData.height}</div>}
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center transition-colors">
                <Activity className={`w-5 h-5 mb-2 ${bmiStatus.color}`} />
                <div className="text-xs text-gray-400 font-bold">BMI</div>
                <div className="font-black text-xl text-gray-800 dark:text-white">{bmi}</div>
                <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-1 bg-gray-100 dark:bg-gray-700 ${bmiStatus.color}`}>{bmiStatus.label}</div>
            </div>
        </div>

        {/* Ayarlar Menüsü */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer">
                <div className="flex items-center">
                   <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-lg mr-3"><Bell className="w-5 h-5 text-orange-500"/></div>
                   <span className="font-bold text-gray-700 dark:text-gray-200">Bildirimler</span>
                </div>
                <div className="w-10 h-6 bg-green-500 rounded-full flex items-center justify-end px-1"><div className="w-4 h-4 bg-white rounded-full"></div></div>
            </div>
            
            {/* KARANLIK MOD SATIRI - ARTIK ÇALIŞIYOR */}
            <div onClick={toggleDarkMode} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
                <div className="flex items-center">
                   <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-lg mr-3"><Moon className="w-5 h-5 text-indigo-500"/></div>
                   <span className="font-bold text-gray-700 dark:text-gray-200">Karanlık Mod</span>
                </div>
                {/* Düğme Rengi Değişimi: Gri veya Yeşil */}
                <div className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors ${isDarkMode ? 'bg-green-500 justify-end' : 'bg-gray-200 dark:bg-gray-600 justify-start'}`}>
                    <div className="w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
            </div>
        </div>

        {/* Tehlikeli Bölge */}
        <div className="space-y-3">
          <button onClick={onClearHistory} className="w-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-center justify-between group transition-all">
             <div className="flex items-center text-red-600 dark:text-red-400 font-bold"><Trash2 className="w-5 h-5 mr-3"/>Geçmişi Temizle</div>
             <ChevronRight className="w-5 h-5 text-red-300 group-hover:text-red-500"/>
          </button>
          <button onClick={onLogout} className="w-full bg-gray-900 dark:bg-black text-white p-4 rounded-xl flex items-center justify-center font-bold shadow-lg transition-all"><LogOut className="w-5 h-5 mr-2"/>Çıkış Yap</button>
        </div>
        
        <p className="text-center text-xs text-gray-400 mt-4">BioTech v1.0.3 • Güvenli Bağlantı</p>
     </div>
  );
}