import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LogOut, Trash2, Bell, Moon, ChevronRight, Edit2, Save, Scale, Ruler, Activity, Droplet, Calendar, UserCheck, Camera, Lock, Mail, Shield, Smartphone, Eye, EyeOff, AlertCircle, BellOff } from 'lucide-react';

export default function SettingsPage({ user, onLogout, onClearHistory, isDarkMode, toggleDarkMode }) {
  
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false); 
  const [showPassword, setShowPassword] = useState(false); 
  const [loading, setLoading] = useState(false); 

  const [passInputs, setPassInputs] = useState({ old: '', new: '' });
  
  const [newEmail, setNewEmail] = useState("");
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  // --- BİLDİRİM STATE'LERİ ---
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  
  // [YENİ] Bildirim İzinleri Şalteri (LocalStorage'dan okur, yoksa true yapar)
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const saved = localStorage.getItem('bioTech_notif_pref');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const [profileImage, setProfileImage] = useState(() => {
    return localStorage.getItem('userProfileImage') || null;
  });

  const [userData, setUserData] = useState({
    name: user?.name || "Kullanıcı",
    email: user?.email || "email@ornek.com",
    id: user?._id || user?.id, 
    age: '24',
    gender: 'Erkek',
    bloodType: 'A Rh+',
    weight: '70',
    height: '175'
  });

  // --- BİLDİRİMLERİ ÇEK (SAYFA AÇILINCA VEYA İZİN DEĞİŞİNCE) ---
  useEffect(() => {
    // Sadece izin açıksa bildirimleri getir
    if (userData.id && notificationsEnabled) {
        fetchNotifications();
    } else {
        // İzin kapalıysa listeyi boşalt
        setNotifications([]);
    }
  }, [userData.id, notificationsEnabled]);

  const fetchNotifications = async () => {
      try {
          const res = await axios.get(`http://localhost:5000/api/notifications/${userData.id}`);
          setNotifications(res.data);
      } catch (err) {
          console.error("Bildirimler alınamadı", err);
      }
  };

  // [YENİ] Şalteri Aç/Kapat Fonksiyonu
  const toggleNotifications = () => {
      const newState = !notificationsEnabled;
      setNotificationsEnabled(newState);
      localStorage.setItem('bioTech_notif_pref', JSON.stringify(newState)); // Hafızaya kaydet
      
      if (!newState) {
          setShowNotifDropdown(false); // Kapatırken menüyü de sakla
      }
  };

  const calculateBMI = () => {
    const h = parseFloat(userData.height) / 100;
    const w = parseFloat(userData.weight);
    if (!h || !w) return 0;
    return (w / (h * h)).toFixed(1);
  };

  const bmi = calculateBMI();
  
  const getBmiStatus = (val) => {
    if (val < 18.5) return { label: 'Zayıf', color: 'text-blue-300', bg: 'bg-blue-500' };
    if (val < 25) return { label: 'Normal', color: 'text-green-300', bg: 'bg-green-500' };
    if (val < 30) return { label: 'Kilolu', color: 'text-orange-300', bg: 'bg-orange-500' };
    return { label: 'Obez', color: 'text-red-300', bg: 'bg-red-500' };
  };

  const bmiStatus = getBmiStatus(bmi);
  const handleToggleEdit = () => setIsEditing(!isEditing);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
        localStorage.setItem('userProfileImage', reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEmailUpdate = async () => {
    const password = prompt("Güvenlik için lütfen mevcut şifrenizi girin:");
    if (!password) return;

    if (!newEmail.includes("@")) {
        alert("Geçerli bir e-posta giriniz.");
        return;
    }

    setLoading(true);
    try {
        const res = await axios.put('http://localhost:5000/api/update-profile', {
            userId: userData.id,
            currentPassword: password,
            newEmail: newEmail
        });

        alert("✅ " + res.data.message + "\nLütfen yeni e-postanızla tekrar giriş yapın.");
        onLogout(); 
    } catch (error) {
        alert("Hata: " + (error.response?.data?.error || "Güncelleme yapılamadı."));
    } finally {
        setLoading(false);
        setIsChangingEmail(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if(!passInputs.old || !passInputs.new) {
        alert("Lütfen tüm alanları doldurun!");
        return;
    }

    if(passInputs.new.length < 6) {
        alert("Yeni şifre en az 6 karakter olmalı.");
        return;
    }

    setLoading(true);
    try {
        const res = await axios.put('http://localhost:5000/api/update-profile', {
            userId: userData.id,
            currentPassword: passInputs.old,
            newPassword: passInputs.new
        });

        alert("✅ " + res.data.message + "\nGüvenlik nedeniyle çıkış yapılıyor. Lütfen yeni şifrenizle giriş yapın.");
        onLogout(); 

    } catch (error) {
        console.error(error);
        alert("❌ Hata: " + (error.response?.data?.error || "Bağlantı hatası."));
    } finally {
        setLoading(false);
        setPassInputs({ old: '', new: '' });
    }
  };

  const handleSafeDelete = () => {
    const confirmMessage = 
      "⚠️ DİKKAT: TÜM VERİLER SİLİNECEK!\n\n" +
      "Bu işlem şunları kalıcı olarak silecektir:\n" +
      "• Tüm geçmiş sağlık analizleriniz\n" +
      "• Risk raporlarınız ve grafik verileriniz\n\n" +
      "Bu işlem geri alınamaz. Devam etmek istiyor musunuz?";

    if (window.confirm(confirmMessage)) {
      onClearHistory(); 
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      
      {/* --- ÜST KISIM --- */}
      <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-gray-900 rounded-[32px] p-6 text-white shadow-2xl relative overflow-visible border border-white/10">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        {/* BİLDİRİM İKONU */}
        <div className="absolute top-4 right-4 z-50">
            <div className="relative">
                <button 
                    onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                    className="p-2 bg-white/10 hover:bg-white/20 rounded-xl backdrop-blur-md transition-all border border-white/10"
                >
                    {/* Eğer izin kapalıysa zilin üstü çizik ikon çıkar */}
                    {!notificationsEnabled ? (
                        <BellOff className="w-6 h-6 text-gray-400 opacity-50" />
                    ) : (
                        <>
                            <Bell className={`w-6 h-6 ${notifications.length > 0 ? 'text-yellow-300 animate-pulse' : 'text-white'}`} />
                            {notifications.length > 0 && (
                                <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 border-2 border-indigo-900 rounded-full"></span>
                            )}
                        </>
                    )}
                </button>

                {/* DROPDOWN MENÜ */}
                {showNotifDropdown && (
                    <div className="absolute right-0 mt-3 w-72 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden animate-fadeIn origin-top-right">
                        <div className="p-3 border-b border-gray-100 dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200 text-sm">
                            Bildirimler
                        </div>
                        <div className="max-h-64 overflow-y-auto">
                            {/* [YENİ] Bildirimler kapalıysa gösterilecek mesaj */}
                            {!notificationsEnabled ? (
                                <div className="p-4 text-center text-gray-400 text-xs flex flex-col items-center gap-2">
                                    <BellOff className="w-5 h-5 opacity-50"/>
                                    Bildirimler devre dışı bırakıldı. Ayarlardan açabilirsiniz.
                                </div>
                            ) : notifications.length === 0 ? (
                                <div className="p-4 text-center text-gray-400 text-xs">
                                    Yeni bildiriminiz yok. 🎉
                                </div>
                            ) : (
                                notifications.map((note) => (
                                    <div key={note.id} className="p-3 border-b border-gray-50 dark:border-gray-700 hover:bg-purple-50 dark:hover:bg-gray-700/50 transition-colors flex gap-3">
                                        <div className="mt-1">
                                            <AlertCircle className="w-4 h-4 text-orange-500" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-600 dark:text-gray-300 font-medium">{note.message}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>

        <div className="flex justify-between items-start mb-6 relative z-10 pr-12">
            <div className="flex items-center gap-4">
                <div className="relative group cursor-pointer w-20 h-20">
                    <div className="w-full h-full rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-500 p-0.5 shadow-lg overflow-hidden relative">
                        {profileImage ? (
                            <img src={profileImage} alt="Profil" className="w-full h-full object-cover rounded-2xl bg-gray-900" />
                        ) : (
                            <div className="w-full h-full bg-gray-900 rounded-2xl flex items-center justify-center text-3xl font-black">
                                {userData.name.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl">
                            <Camera className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <input type="file" accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleImageUpload} />
                </div>

                <div>
                    <h2 className="text-xl font-bold leading-tight">{userData.name}</h2>
                    <p className="text-xs text-purple-200 opacity-70 mb-2">{userData.email}</p>
                    <div className="flex gap-2">
                         <span className="bg-white/10 px-2 py-0.5 rounded text-[10px] font-bold tracking-wider text-purple-200 border border-white/5">BIOTECH ID</span>
                    </div>
                </div>
            </div>
            
            <button onClick={handleToggleEdit} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${isEditing ? 'bg-green-500 hover:bg-green-600 text-white shadow-lg' : 'bg-white/10 hover:bg-white/20 text-white backdrop-blur-md'}`}>
                {isEditing ? <><Save className="w-3 h-3"/> Kaydet</> : <><Edit2 className="w-3 h-3"/> Düzenle</>}
            </button>
        </div>

        {/* Metrik Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 relative z-10">
            <div className="bg-black/20 p-2.5 rounded-2xl backdrop-blur-sm border border-white/5 flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] text-purple-200 mb-1 opacity-70"><Droplet className="w-3 h-3"/> Kan Grubu</div>
                {isEditing ? (
                    <select value={userData.bloodType} onChange={e=>setUserData({...userData, bloodType: e.target.value})} className="bg-white/10 rounded text-sm p-1 text-center font-bold outline-none text-white w-full"><option className="text-black">A Rh+</option><option className="text-black">B Rh+</option><option className="text-black">0 Rh+</option></select>
                ) : <span className="font-bold text-base">{userData.bloodType}</span>}
            </div>
            <div className="bg-black/20 p-2.5 rounded-2xl backdrop-blur-sm border border-white/5 flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] text-purple-200 mb-1 opacity-70"><Calendar className="w-3 h-3"/> Yaş</div>
                {isEditing ? <input type="number" value={userData.age} onChange={e=>setUserData({...userData, age: e.target.value})} className="bg-white/10 rounded text-sm p-1 text-center font-bold outline-none text-white w-12" /> : <span className="font-bold text-base">{userData.age}</span>}
            </div>
            <div className="bg-black/20 p-2.5 rounded-2xl backdrop-blur-sm border border-white/5 flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] text-purple-200 mb-1 opacity-70"><UserCheck className="w-3 h-3"/> Cinsiyet</div>
                {isEditing ? <select value={userData.gender} onChange={e=>setUserData({...userData, gender: e.target.value})} className="bg-white/10 rounded text-sm p-1 text-center font-bold outline-none text-white w-full"><option className="text-black">Erkek</option><option className="text-black">Kadın</option></select> : <span className="font-bold text-base">{userData.gender}</span>}
            </div>
            <div className="bg-black/20 p-2.5 rounded-2xl backdrop-blur-sm border border-white/5 flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] text-purple-200 mb-1 opacity-70"><Ruler className="w-3 h-3"/> Boy</div>
                {isEditing ? <input type="number" value={userData.height} onChange={e=>setUserData({...userData, height: e.target.value})} className="bg-white/10 rounded text-sm p-1 text-center font-bold outline-none text-white w-12" /> : <span className="font-bold text-base">{userData.height} cm</span>}
            </div>
            <div className="bg-black/20 p-2.5 rounded-2xl backdrop-blur-sm border border-white/5 flex flex-col items-center">
                <div className="flex items-center gap-1 text-[10px] text-purple-200 mb-1 opacity-70"><Scale className="w-3 h-3"/> Kilo</div>
                {isEditing ? <input type="number" value={userData.weight} onChange={e=>setUserData({...userData, weight: e.target.value})} className="bg-white/10 rounded text-sm p-1 text-center font-bold outline-none text-white w-12" /> : <span className="font-bold text-base">{userData.weight} kg</span>}
            </div>
            <div className="bg-white/10 p-2.5 rounded-2xl backdrop-blur-sm border border-white/10 flex flex-col items-center relative overflow-hidden">
                <div className="flex items-center gap-1 text-[10px] text-purple-200 mb-1 opacity-70"><Activity className="w-3 h-3"/> BMI</div>
                <span className="font-black text-lg">{bmi}</span>
                <span className={`text-[8px] font-bold uppercase ${bmiStatus.color}`}>{bmiStatus.label}</span>
            </div>
        </div>
      </div>

      {/* --- GÜVENLİK --- */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
        <h3 className="px-6 pt-5 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">Hesap Güvenliği</h3>
        
        {/* E-posta Değiştir */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-col gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
            <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-xl text-blue-600 dark:text-blue-400">
                        <Mail className="w-5 h-5" />
                    </div>
                    <div>
                        <p className="font-bold text-sm text-gray-700 dark:text-gray-200">E-posta Adresi</p>
                        <p className="text-xs text-gray-500">{userData.email}</p>
                    </div>
                </div>
                <button onClick={() => setIsChangingEmail(!isChangingEmail)} className="text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors">
                    {isChangingEmail ? 'İptal' : 'Değiştir'}
                </button>
            </div>
            
            {isChangingEmail && (
                <div className="animate-fadeIn mt-2 flex gap-2">
                    <input 
                        type="email" 
                        placeholder="Yeni E-posta adresi"
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 text-sm outline-none"
                    />
                    <button onClick={handleEmailUpdate} disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-50">
                        {loading ? '...' : 'Güncelle'}
                    </button>
                </div>
            )}
        </div>

        {/* Şifre Değiştir */}
        <div className="border-b border-gray-100 dark:border-gray-700">
            <div 
                onClick={() => setShowPasswordChange(!showPasswordChange)}
                className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
            >
                <div className="flex items-center gap-3">
                    <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-xl text-purple-600 dark:text-purple-400">
                        <Lock className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-sm text-gray-700 dark:text-gray-200">Şifre Değiştir</span>
                </div>
                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${showPasswordChange ? 'rotate-90' : ''}`} />
            </div>
            
            {showPasswordChange && (
                <div className="px-4 pb-4 animate-fadeIn">
                    <div className="space-y-3 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                        <div>
                            <label className="text-xs font-bold text-gray-500 mb-1 block">Mevcut Şifre</label>
                            <input 
                                type={showPassword ? "text" : "password"} 
                                value={passInputs.old}
                                onChange={(e) => setPassInputs({...passInputs, old: e.target.value})}
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm outline-none" 
                                placeholder="******" 
                            />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 mb-1 block">Yeni Şifre</label>
                            <div className="relative">
                                <input 
                                    type={showPassword ? "text" : "password"} 
                                    value={passInputs.new}
                                    onChange={(e) => setPassInputs({...passInputs, new: e.target.value})}
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-sm outline-none" 
                                    placeholder="En az 6 karakter" 
                                />
                                <button onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-2 text-gray-400 hover:text-gray-600">
                                    {showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                                </button>
                            </div>
                        </div>
                        <button 
                            onClick={handlePasswordUpdate}
                            disabled={loading}
                            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg text-sm transition-colors shadow-lg shadow-purple-500/30 disabled:opacity-50"
                        >
                            {loading ? 'Güncelleniyor...' : 'Şifreyi Güncelle'}
                        </button>
                    </div>
                </div>
            )}
        </div>

        {/* 2FA */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-xl text-green-600 dark:text-green-400">
                    <Shield className="w-5 h-5" />
                </div>
                <div>
                    <p className="font-bold text-sm text-gray-700 dark:text-gray-200">İki Faktörlü Doğrulama</p>
                    <p className="text-xs text-gray-500">Hesabınızı ekstra koruyun</p>
                </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-10 h-6 bg-gray-200 dark:bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
            </label>
        </div>

         {/* Aktif Cihaz */}
         <div className="p-4 flex items-center gap-3 opacity-60">
            <div className="p-2 rounded-xl border border-gray-200 dark:border-gray-600">
                <Smartphone className="w-4 h-4 text-gray-500" />
            </div>
            <div>
                 <p className="font-bold text-xs text-gray-600 dark:text-gray-300">Bu Cihaz</p>
                 <p className="text-[10px] text-gray-500">Windows PC • Türkiye</p>
            </div>
         </div>
      </div>

      {/* --- UYGULAMA AYARLARI --- */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
        <h3 className="px-6 pt-5 pb-2 text-xs font-bold text-gray-400 uppercase tracking-widest">Uygulama</h3>
        
        {/* [YENİ] GERÇEK BİLDİRİM ŞALTERİ */}
        <div onClick={toggleNotifications} className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
            <div className="flex items-center">
                <div className="bg-orange-100 dark:bg-orange-900/30 p-2 rounded-lg mr-3">
                    <Bell className="w-5 h-5 text-orange-500"/>
                </div>
                <span className="font-bold text-gray-700 dark:text-gray-200">Bildirim İzinleri</span>
            </div>
            <div className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors ${notificationsEnabled ? 'bg-green-500 justify-end' : 'bg-gray-200 dark:bg-gray-600 justify-start'}`}>
                <div className="w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform"></div>
            </div>
        </div>
        
        {/* Karanlık Mod */}
        <div onClick={toggleDarkMode} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors">
            <div className="flex items-center">
                <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-lg mr-3"><Moon className="w-5 h-5 text-indigo-500"/></div>
                <span className="font-bold text-gray-700 dark:text-gray-200">Karanlık Mod</span>
            </div>
            <div className={`w-10 h-6 rounded-full flex items-center px-1 transition-colors ${isDarkMode ? 'bg-green-500 justify-end' : 'bg-gray-200 dark:bg-gray-600 justify-start'}`}>
                <div className="w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform"></div>
            </div>
        </div>
      </div>

      <div className="space-y-3">
        {/* GÜVENLİ SİLME BUTONU */}
        <button onClick={handleSafeDelete} className="w-full bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 p-4 rounded-xl flex items-center justify-between group transition-all">
            <div className="flex items-center text-red-600 dark:text-red-400 font-bold"><Trash2 className="w-5 h-5 mr-3"/>Geçmişi Temizle</div>
            <ChevronRight className="w-5 h-5 text-red-300 group-hover:text-red-500"/>
        </button>
        <button onClick={onLogout} className="w-full bg-gray-900 dark:bg-black text-white p-4 rounded-xl flex items-center justify-center font-bold shadow-lg transition-all hover:bg-gray-800"><LogOut className="w-5 h-5 mr-2"/>Çıkış Yap</button>
      </div>
      
      <p className="text-center text-xs text-gray-400 mt-4">BioTech v1.0.4 • Güvenli Bağlantı</p>
    </div>
  );
}