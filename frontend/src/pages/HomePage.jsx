import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// 🚀 DÜZELTME: Clock ikonu eklendi, geri kalan hiçbir şey silinmedi!
import { Heart, Calendar, TrendingUp, Award, Bell, ChevronRight, BarChart3, CheckCircle, Activity, CalendarHeart, Stethoscope, Dna, AlertTriangle, CalendarDays, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

export default function HomePage({ user, history, onStartSurvey }) {
  const navigate = useNavigate();
  const [checkups, setCheckups] = useState([]);
  
  // 🚀 YENİ: Regl döngüsü tarihi için state
  const [periodDate, setPeriodDate] = useState(user?.periodDate || localStorage.getItem(`period_${user?.id || user?._id}`) || '');
  
  // 🚀 YENİ: Mamografi tarihi için state
  const [mammoDate, setMammoDate] = useState(user?.lastMammoDate || localStorage.getItem(`mammo_${user?.id || user?._id}`) || '');

  const latestCheckup = checkups.length > 0 ? checkups[0] : null;

  // Muayene geçmişini veritabanından çek (useEffect ile)
  useEffect(() => {
    const userId = user?.id || user?._id;
    if (userId) {
      axios.get(`/api/checkups/${userId}`)
        .then(res => setCheckups(res.data.checkups || []))
        .catch(err => console.error("Muayene geçmişi çekilemedi:", err));
    }
  }, [user]);

  // 🚀 DÜZELTME: En son anketi bulurken klinik verileri (riskLevel, riskScore) öncelikli kılıyoruz
  const latest = history.length > 0 ? history[history.length - 1] : null;

  // Döngü tarihi değiştiğinde SUPABASE veritabanına kaydet
  const handlePeriodChange = async (e) => {
    const newDate = e.target.value;
    setPeriodDate(newDate);
    
    const userId = user?.id || user?._id;
    if (userId) {
      localStorage.setItem(`period_${userId}`, newDate);
      try {
        await axios.post('/api/update-period', { userId, periodDate: newDate });
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) {
            storedUser.periodDate = newDate;
            localStorage.setItem('user', JSON.stringify(storedUser));
        }
      } catch (error) {
        console.error("Döngü tarihi kaydedilemedi:", error);
      }
    }
  };

  // 🚀 YENİ: Mamografi Tarihi Güncelleme ve SUPABASE'e kaydetme
  const handleMammoChange = async (e) => {
    const newDate = e.target.value;
    setMammoDate(newDate);
    
    const userId = user?.id || user?._id;
    if (userId) {
      localStorage.setItem(`mammo_${userId}`, newDate);
      try {
        await axios.post('/api/update-mammo', { userId, mammoDate: newDate });
        const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) { 
            storedUser.lastMammoDate = newDate; 
            localStorage.setItem('user', JSON.stringify(storedUser)); 
        }
      } catch (error) { 
          console.error("Mamografi tarihi kaydedilemedi:", error); 
      }
    }
  };

  // İdeal muayene tarihlerini hesapla (Regl bitişinden 5-7 gün sonra)
  let optimalStart = null;
  let optimalEnd = null;
  if (periodDate) {
    const pDate = new Date(periodDate);
    optimalStart = new Date(pDate);
    optimalStart.setDate(optimalStart.getDate() + 5);
    optimalEnd = new Date(pDate);
    optimalEnd.setDate(optimalEnd.getDate() + 7);
  }

  // 🚀 YENİ: Mamografi Geri Sayım Hesaplama (1 Yıl Sonrası)
  let nextMammoDate = null;
  let daysRemaining = null;
  if (mammoDate) {
    const mDate = new Date(mammoDate);
    nextMammoDate = new Date(mDate);
    nextMammoDate.setFullYear(nextMammoDate.getFullYear() + 1); 

    const today = new Date();
    const diffTime = nextMammoDate - today;
    daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  }

  const isHighRisk = latest && (latest.riskLevel?.toUpperCase().includes('YÜKSEK'));

  // 🚀 DÜZELTME: Grafik için puan hesaplama mantığı (riskScore sütununu tanıyacak şekilde)
  const mappedData = history.map(item => {
    // Veritabanındaki farklı sütun isimlerini kontrol et (RR skoru artık riskScore'da)
    let rawRisk = item.riskScore !== undefined ? item.riskScore : 
                  item.percentage !== undefined ? item.percentage : 
                  item.score !== undefined ? item.score : 0;
    
    let finalPercentage = 0;

    if (rawRisk > 100) {
      finalPercentage = 100; // Devasa RR'leri grafik için %100 yap
    } else if (rawRisk > 0 && rawRisk <= 10) {
      finalPercentage = Math.round(rawRisk * 10); // 1.0-10.0 arası RR'leri yüzdeye çevir
    } else {
      finalPercentage = Math.min(100, Math.round(Number(rawRisk)));
    }

    return {
      date: new Date(item.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
      risk: finalPercentage
    };
  });
  
  const displayData = mappedData.length > 0 ? mappedData : [{ date: 'Örnek', risk: 0 }];

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      {/* ÜST BANNER */}
      <div className="relative overflow-hidden bg-gradient-to-r from-fuchsia-600 via-pink-600 to-rose-500 rounded-3xl shadow-2xl p-8 text-white">
         <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 animate-pulse"></div>
         <Heart className="w-12 h-12 animate-bounce mb-4" fill="currentColor" />
         <h1 className="text-3xl font-black mb-2">Merhaba {user.name}, Sağlığına Sahip Çık! 💪</h1>
         <p className="text-lg opacity-90 mb-6">Son anketinden {latest ? Math.floor((new Date() - new Date(latest.date)) / (1000 * 60 * 60 * 24)) : 0} gün geçti.</p>
         
         <button 
           onClick={onStartSurvey} 
           className="bg-white text-pink-600 px-6 py-3 rounded-xl font-bold shadow-lg hover:scale-105 transition-transform flex items-center tour-anket"
         >
           Yeni Anket Başlat <ChevronRight className="ml-2 w-4 h-4"/>
         </button>
      </div>

      {/* MUAYENE DURUM KARTI (Tıklanınca Geçmiş Kayıtlara Gider) */}
      <div 
        onClick={() => navigate('/checkup', { state: { tab: 'history' } })} 
        className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-xl border border-pink-100 dark:border-pink-900/30 flex items-center justify-between group cursor-pointer transition-all hover:scale-[1.01] hover:border-pink-300 relative z-20"
      >
        <div className="flex items-center gap-4">
          <div className="bg-pink-100 dark:bg-pink-900/40 p-3 rounded-2xl transition-colors group-hover:bg-pink-200">
            <Activity className="w-8 h-8 text-pink-600 dark:text-pink-400 animate-pulse" />
          </div>
          <div>
            <h3 className="font-black text-gray-800 dark:text-white uppercase tracking-tighter">Aylık Kendi Kendine Muayene</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {latestCheckup 
                ? `Son Kontrol: ${new Date(latestCheckup.date).toLocaleDateString('tr-TR')}`
                : "Bu ay henüz kontrol yapmadın!"}
            </p>
          </div>
        </div>
        <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase shadow-sm ${
          latestCheckup 
            ? (latestCheckup.hasFinding ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-green-100 text-green-600 border border-green-200') 
            : 'bg-gray-100 text-gray-500 border border-gray-200'
        }`}>
          {latestCheckup ? (latestCheckup.hasFinding ? 'BULGU VAR' : 'TEMİZ') : 'BEKLİYOR'}
        </div>
      </div>

      {/* İSTATİSTİK KARTLARI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-emerald-400 to-green-600 p-6 rounded-2xl shadow-lg text-white flex flex-col items-center justify-center text-center">
              <Calendar className="w-8 h-8 mb-3 opacity-90" />
              <div className="text-lg font-black text-white">Son Anket</div>
              <div className="text-2xl font-black whitespace-nowrap mt-1">
                {latest ? new Date(latest.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : 'Henüz Yok'}
              </div>
          </div>

          {/* 🚀 DÜZELTME: Son Risk kutucuğu artık riskLevel sütununa bakıyor */}
          <div className="bg-gradient-to-br from-blue-400 to-cyan-600 p-6 rounded-2xl shadow-lg text-white flex flex-col items-center justify-center text-center">
              <TrendingUp className="w-8 h-8 mb-3 opacity-90" />
              <div className="text-lg font-black text-white">Son Risk</div>
              <div className="text-2xl font-black uppercase mt-1">
                {latest ? (latest.riskLevel || '--') : '--'}
              </div>
          </div>

          <div className="bg-gradient-to-br from-orange-400 to-red-500 p-6 rounded-2xl shadow-lg text-white flex flex-col items-center justify-center text-center">
              <Award className="w-8 h-8 mb-3 opacity-90" />
              <div className="text-lg font-black text-white">Toplam Anket</div>
              <div className="text-3xl font-black mt-1">{history.length}</div>
          </div>
      </div>

      {/* ========================================================================= */}
      {/* 🚀 AKILLI SAĞLIK ASİSTANI (Döngü, Mamografi, BRCA Danışmanlığı) */}
      {/* ========================================================================= */}
      <div className="space-y-4 pt-4">
        <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center gap-2 px-2">
          <Activity className="w-6 h-6 text-pink-500" /> Akıllı Sağlık Asistanı
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* 🩸 1. REGL DÖNGÜSÜ VE MUAYENE TAKVİMİ */}
          <div className="bg-white dark:bg-gray-800 border border-pink-100 dark:border-pink-900/30 rounded-3xl p-6 shadow-lg relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 bg-pink-50 dark:bg-pink-900/20 w-24 h-24 rounded-full group-hover:scale-150 transition-transform duration-500 z-0"></div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-pink-100 dark:bg-pink-900/50 p-2 rounded-xl"><CalendarHeart className="w-6 h-6 text-pink-600 dark:text-pink-400" /></div>
                <h4 className="font-black text-gray-800 dark:text-white uppercase tracking-tighter">Muayene Döngüsü</h4>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3 font-medium">Kendi kendine muayene için en ideal zaman regl bitiminden sonraki 5-7. günlerdir.</p>
              
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Son Regl Bitiş Tarihi</label>
                  <input type="date" value={periodDate} onChange={handlePeriodChange} className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-sm font-bold text-gray-700 dark:text-gray-200 outline-none focus:ring-2 focus:ring-pink-500 transition-all mt-1" />
                </div>
                
                {optimalStart && optimalEnd && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/30 p-3 rounded-xl">
                    <p className="text-[10px] font-black uppercase text-green-600 dark:text-green-400 tracking-widest mb-1">İdeal Muayene Aralığı</p>
                    <p className="text-sm font-black text-gray-800 dark:text-white">
                      {optimalStart.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} - {optimalEnd.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 🏥 2. TARAMA PLANLAYICI (Etkileşimli) */}
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-800 border border-blue-100 dark:border-blue-900/30 rounded-3xl p-6 shadow-lg relative overflow-hidden">
            <div className="flex items-center gap-3 mb-4 relative z-10">
              <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-xl"><Stethoscope className="w-6 h-6 text-blue-600 dark:text-blue-400" /></div>
              <h4 className="font-black text-gray-800 dark:text-white uppercase tracking-tighter">Tarama Planlayıcı</h4>
            </div>
            
            <div className="relative z-10 space-y-4">
              <div className="bg-white dark:bg-gray-900/50 p-4 rounded-2xl border border-white/50 dark:border-gray-700 shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-black uppercase text-blue-600 dark:text-blue-400 tracking-widest">40 Yaş ve Üzeri</span>
                  <CalendarDays className="w-5 h-5 text-blue-400" />
                </div>
                <label className="text-[10px] font-black uppercase text-gray-400 tracking-widest ml-1">Son Mamografi Tarihi</label>
                <input 
                  type="date" 
                  value={mammoDate} 
                  onChange={handleMammoChange} 
                  className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl p-3 text-sm font-bold text-gray-700 dark:text-gray-200 outline-none focus:ring-2 focus:ring-blue-500 transition-all mt-1" 
                />
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
                  Yaşınıza ve risk durumunuza göre doktorunuzun belirlediği periyotlarda klinik mamografi taraması yaptırmanız hayati önem taşır.
                </p>
              </div>

              {nextMammoDate && (
                <div className={`p-4 rounded-2xl border flex items-center justify-between ${daysRemaining < 30 ? 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800/30' : 'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800/30'}`}>
                  <div>
                    <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${daysRemaining < 30 ? 'text-red-500' : 'text-blue-500'}`}>Bir Sonraki Tarama</p>
                    <p className="text-sm font-black text-gray-800 dark:text-white">{nextMammoDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                  <div className="flex flex-col items-end">
                    <Clock className={`w-5 h-5 mb-1 ${daysRemaining < 30 ? 'text-red-500 animate-pulse' : 'text-blue-500'}`} />
                    <span className={`text-xs font-bold ${daysRemaining < 30 ? 'text-red-600' : 'text-blue-600 dark:text-blue-400'}`}>
                      {daysRemaining > 0 ? `${daysRemaining} gün kaldı` : "Zamanı Geldi!"}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
        </div>

        {/* 🧬 3. GENETİK DANIŞMANLIK (SADECE RİSK YÜKSEKSE ÇIKAR) */}
        {isHighRisk && (
          <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/10 dark:to-orange-900/10 border-2 border-red-200 dark:border-red-800/50 rounded-3xl p-6 shadow-lg animate-fadeIn">
            <div className="flex items-start gap-4">
              <div className="bg-red-100 dark:bg-red-900/50 p-3 rounded-2xl animate-pulse">
                <Dna className="w-8 h-8 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <h4 className="font-black text-red-700 dark:text-red-400 uppercase tracking-tighter">Genetik Danışmanlık Önerisi</h4>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300 font-medium mb-3">
                  Son anket sonucunuza ve aile öykünüze göre risk skorunuz yüksek bulunmuştur. <strong>BRCA 1/2 mutasyonu</strong> şüphesini değerlendirmek için bir tıbbi genetik uzmanı ile görüşmeniz önerilir.
                </p>
                <button onClick={() => navigate('/doctors')} className="text-xs font-black uppercase bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl transition-colors shadow-md">
                  Uzman Doktorları İncele
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* --- GRAFİK ALANI --- */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 transition-colors duration-300 relative z-10 mt-6">
          <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg mr-3">
                    <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                Geçmiş Risk Takibi
              </h3>
          </div>
          <div className="w-full min-h-[300px] pb-4">
              <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={displayData} margin={{ left: 0, right: 20, top: 20, bottom: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" strokeOpacity={0.2} />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 10, fill: '#9ca3af'}} 
                        dy={15} 
                        interval="preserveStartEnd" 
                      />
                      <YAxis 
                        dataKey="risk" 
                        type="number" 
                        domain={[0, 100]} 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fontSize: 10, fill: '#9ca3af'}} 
                        ticks={[0, 20, 40, 60, 80, 100]} 
                        width={30} 
                      />
                      <Tooltip 
                        isAnimationActive={false}
                        wrapperStyle={{ zIndex: 1000 }}
                        contentStyle={{
                            borderRadius: '12px', 
                            border: '1px solid #e5e7eb', 
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            backgroundColor: 'rgba(255, 255, 255, 0.98)', 
                            color: '#1f2937',
                            padding: '10px 14px',
                            fontWeight: 'bold'
                        }} 
                        cursor={{stroke: '#a78bfa', strokeWidth: 2, strokeDasharray: '4 4'}} 
                        formatter={(value) => [`%${value}`, 'Risk Puanı']} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="risk" 
                        stroke="#8b5cf6" 
                        strokeWidth={4} 
                        dot={{r: 5, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2}} 
                        activeDot={{r: 8, fill: '#7c3aed', stroke: '#fff', strokeWidth: 3}} 
                      />
                  </LineChart>
              </ResponsiveContainer>
          </div>
      </div>

      {/* İPUÇLARI KUTUSU */}
      <div className="bg-yellow-50 dark:bg-yellow-900/10 border-2 border-yellow-200 dark:border-yellow-800 rounded-2xl p-6 transition-colors">
          <div className="flex items-center mb-4">
            <Bell className="w-6 h-6 text-yellow-600 dark:text-yellow-500 mr-2 animate-pulse" />
            <h3 className="text-lg font-black text-gray-800 dark:text-yellow-100">Bu Ay İçin İpuçları</h3>
          </div>
          <ul className="space-y-3">
              <li className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                Haftada en az 3 kez 30 dakika egzersiz yap
              </li>
              <li className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                Ayda bir kez kendi kendine muayene yap
              </li>
          </ul>
      </div>
    </div>
  );
}