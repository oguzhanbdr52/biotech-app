import React from 'react';
import { Heart, Calendar, TrendingUp, Award, Bell, ChevronRight, BarChart3, CheckCircle } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function HomePage({ user, history, onStartSurvey }) {
  const latest = history.length > 0 ? history[history.length - 1] : null;

  // 🚀 Puan hesaplama mantığı (Düzeltildi)
  const mappedData = history.map(item => {
    let finalScore = item.percentage !== undefined ? item.percentage 
                   : item.riskScore !== undefined ? item.riskScore 
                   : item.score !== undefined ? item.score 
                   : 0;

    finalScore = Math.min(100, Math.round(Number(finalScore)));

    return {
      date: new Date(item.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
      risk: finalScore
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

      {/* İSTATİSTİK KARTLARI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-emerald-400 to-green-600 p-6 rounded-2xl shadow-lg text-white flex flex-col items-center justify-center text-center">
              <Calendar className="w-8 h-8 mb-3 opacity-90" />
              <div className="text-lg font-black text-white">Son Anket</div>
              <div className="text-2xl font-black whitespace-nowrap mt-1">
                {latest ? new Date(latest.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) : 'Henüz Yok'}
              </div>
          </div>

          <div className="bg-gradient-to-br from-blue-400 to-cyan-600 p-6 rounded-2xl shadow-lg text-white flex flex-col items-center justify-center text-center">
              <TrendingUp className="w-8 h-8 mb-3 opacity-90" />
              <div className="text-lg font-black text-white">Son Risk</div>
              <div className="text-2xl font-black uppercase tracking-tighter mt-1">
                {latest ? latest.riskLevel : '--'}
              </div>
          </div>

          <div className="bg-gradient-to-br from-orange-400 to-red-500 p-6 rounded-2xl shadow-lg text-white flex flex-col items-center justify-center text-center">
              <Award className="w-8 h-8 mb-3 opacity-90" />
              <div className="text-lg font-black text-white">Toplam Anket</div>
              <div className="text-3xl font-black mt-1">{history.length}</div>
          </div>
      </div>

      {/* --- GRAFİK ALANI --- */}
      {/* 🚀 DÜZELTME: overflow-hidden kaldırıldı, z-index eklendi */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-6 border border-gray-100 dark:border-gray-700 transition-colors duration-300 relative z-10">
          <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg mr-3">
                    <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                Geçmiş Risk Takibi
              </h3>
          </div>
          {/* 🚀 DÜZELTME: Yükseklik hatasını çözmek için min-height ve padding eklendi */}
          <div className="w-full min-h-[300px] pb-4">
              <ResponsiveContainer width="100%" height={300}>
                  {/* 🚀 DÜZELTME: Sayılar görünmesi için left margin 0 yapıldı! */}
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
                        /* 🚀 DÜZELTME: dx=-10 silinerek sayılar sağa (görünür alana) çekildi! */
                      />
                      
                      {/* 🚀 DÜZELTME: Tooltip'in her zaman üste çıkması ve düzgün görünmesi sağlandı */}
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