import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
// 🚀 DÜZELTME: Undo2 ve XCircle ikonları silme/geri alma butonları için eklendi
import { ChevronRight, ChevronLeft, Save, Info, Camera, CheckCircle, AlertCircle, Plus, History, ArrowLeft, Trash2, User, ArrowUp, Activity, Undo2, XCircle } from 'lucide-react';

export default function CheckupPage({ user, checkups = [], onComplete }) {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.state?.tab || 'new');
  
  const [showForm, setShowForm] = useState(checkups.length === 0);
  
  const [step, setStep] = useState(0);
  const [hasFinding, setHasFinding] = useState(false);
  const [note, setNote] = useState("");
  
  // 🚀 DÜZELTME: Artık birden fazla noktayı desteklemek için dizi (Array) kullanıyoruz
  const [coords, setCoords] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location.state?.tab) {
      setActiveTab(location.state.tab);
    }
  }, [location.state]);

  const tutorialSteps = [
    {
      title: "Adım 1: Ayna Karşısında Gözlem",
      description: "Ellerinizi belinize koyun. Aynada memelerinizin boyutunu, şeklini ve derisindeki herhangi bir değişikliği (çöküntü, kızarıklık, kabuklanma) kontrol edin."
    },
    {
      title: "Adım 2: Kolları Kaldırarak Kontrol",
      description: "Kollarınızı yukarı kaldırın ve aynı değişiklikleri tekrar arayın. Meme uçlarından akıntı gelip gelmediğine bakın."
    },
    {
      title: "Adım 3: Yatarak El ile Muayene",
      description: "Sırt üstü uzanın. Sağ memenizi sol elinizle, sol memenizi sağ elinizle dairesel hareketlerle, nazikçe ama derinlemesine kontrol edin. Sertlik veya kitle arayın."
    }
  ];

  // 🚀 DÜZELTME: Tıklanan her yeni noktayı listeye ekliyoruz
  const handleDiagramClick = (e, side) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    setCoords(prev => [...prev, { id: Date.now(), side, x: x.toFixed(2), y: y.toFixed(2) }]);
    setHasFinding(true);
  };

  // 🚀 YENİ: Son konulan noktayı sil (Geri Al)
  const handleUndo = () => {
    setCoords(prev => {
      const newCoords = prev.slice(0, -1);
      // Eğer hiç nokta kalmadıysa "Bulgu var" tikini de kaldır
      if (newCoords.length === 0) setHasFinding(false);
      return newCoords;
    });
  };

  // 🚀 YENİ: Tüm noktaları temizle
  const handleClearAll = () => {
    setCoords([]);
    setHasFinding(false);
  };

  const handleSave = async () => {
    setLoading(true);
    const targetUserId = user?.id || user?._id;

    if (!targetUserId) {
        alert("❌ Hata: Kullanıcı oturumu bulunamadı.");
        setLoading(false);
        return;
    }

    try {
      await axios.post('/api/checkup', {
        userId: targetUserId,
        hasFinding,
        findingNote: note,
        findingCoords: coords // Artık bir dizi (Array) olarak gidiyor
      });
      
      alert("✅ Muayene kaydınız başarıyla oluşturuldu.");
      
      setHasFinding(false);
      setNote("");
      setCoords([]); // Temizle
      setStep(0);
      setShowForm(false);
      setActiveTab('history');
      
      if (onComplete) onComplete(false); 
    } catch (error) {
      alert(`❌ Sunucu Hatası: ${error.response?.data?.error || "Kayıt sırasında bir hata oluştu."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (checkupId) => {
    if (window.confirm("Bu muayene kaydını kalıcı olarak silmek istediğinize emin misiniz?")) {
      try {
        await axios.delete(`/api/checkups/${checkupId}`);
        alert("🗑️ Kayıt başarıyla silindi.");
        if (onComplete) onComplete(false); 
      } catch (error) {
        alert("❌ Silme işlemi sırasında bir hata oluştu.");
        console.error("Silme hatası:", error);
      }
    }
  };

  const renderStepAnimation = (index) => {
    switch (index) {
      case 0:
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-pink-100 to-rose-50 dark:from-gray-800 dark:to-gray-700 overflow-hidden">
            <div className="relative flex items-center justify-center w-32 h-40 mt-4">
              <div className="absolute inset-0 border-8 border-pink-300 dark:border-pink-600 rounded-t-[3rem] rounded-b-xl shadow-inner"></div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-ping opacity-75"></div>
              <User className="w-16 h-16 text-pink-500 dark:text-pink-400 mt-6" />
            </div>
          </div>
        );
      case 1:
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-purple-100 to-pink-50 dark:from-gray-800 dark:to-gray-700 overflow-hidden">
            <div className="relative flex items-center justify-center w-32 h-32">
              <ArrowUp className="absolute left-0 -top-4 w-10 h-10 text-purple-500 animate-bounce" />
              <ArrowUp className="absolute right-0 -top-4 w-10 h-10 text-purple-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
              <User className="w-20 h-20 text-purple-500 dark:text-purple-400" />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-rose-100 to-pink-50 dark:from-gray-800 dark:to-gray-700 overflow-hidden">
            <div className="relative flex items-center justify-center w-32 h-32">
              <div className="absolute inset-0 border-4 border-dashed border-rose-400 rounded-full animate-[spin_6s_linear_infinite]"></div>
              <div className="absolute inset-4 border-4 border-dashed border-rose-300 rounded-full animate-[spin_4s_linear_infinite_reverse]"></div>
              <div className="w-12 h-12 bg-rose-500 rounded-full animate-pulse flex items-center justify-center shadow-lg shadow-rose-500/50 z-10">
                <span className="text-white text-[10px] font-black uppercase tracking-widest">Dokun</span>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  // 🚀 ESKİ KAYITLARI BOZMAMAK İÇİN AKILLI DÖNÜŞTÜRÜCÜ
  const normalizeCoords = (fc) => {
      if (!fc) return [];
      if (Array.isArray(fc)) return fc; // Zaten yeniyse direkt döndür
      if (fc.side) return [fc]; // Eski format 1: {side: 'sol', x:10, y:20}
      const arr = []; // Eski format 2: {sol: {x,y}, sag: {x,y}}
      if (fc.sol) arr.push({ side: 'sol', ...fc.sol });
      if (fc.sag) arr.push({ side: 'sag', ...fc.sag });
      return arr;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn pb-24">
      
      <div className="flex bg-gray-200 dark:bg-gray-800 p-1.5 rounded-2xl mb-2">
        <button 
          onClick={() => setActiveTab('new')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-black rounded-xl transition-all duration-300 ${activeTab === 'new' ? 'bg-white dark:bg-gray-700 shadow-md text-pink-600 dark:text-pink-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
        >
          <Activity className="w-4 h-4" /> Yeni Muayene
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-black rounded-xl transition-all duration-300 ${activeTab === 'history' ? 'bg-white dark:bg-gray-700 shadow-md text-purple-600 dark:text-purple-400' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
        >
          <History className="w-4 h-4" /> Geçmiş Kayıtlar
        </button>
      </div>

      {activeTab === 'history' ? (
        <div className="space-y-6">
          <div className="space-y-4">
            {checkups.length === 0 ? (
              <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-3xl border border-dashed border-gray-300 dark:border-gray-600">
                <p className="text-gray-500 dark:text-gray-400 font-medium">Henüz bir muayene kaydın yok.</p>
              </div>
            ) : (
              checkups.map((item, idx) => {
                // Koordinatları güvenle çek
                const points = normalizeCoords(item.findingCoords);
                const sagPoints = points.filter(p => p.side === 'sag');
                const solPoints = points.filter(p => p.side === 'sol');

                let bulguLabel = "TEMİZ";
                if (item.hasFinding) {
                    const bulgular = [];
                    if (sagPoints.length > 0) bulgular.push("SAĞ");
                    if (solPoints.length > 0) bulgular.push("SOL");
                    bulguLabel = bulgular.length > 0 ? `BULGU VAR (${bulgular.join(' VE ')})` : "BULGU VAR";
                }

                return (
                  <div key={idx} className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-md border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between transition-all hover:border-purple-200 dark:hover:border-purple-800 group relative">
                    
                    <button 
                      onClick={() => handleDelete(item.id)}
                      className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"
                      title="Kaydı Sil"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>

                    <div className="flex items-center gap-5 w-full pr-10">
                      
                      <div className="flex items-center gap-2 flex-shrink-0">
                          {/* SAĞ MİNİ */}
                          <div className="relative w-12 h-12 bg-pink-50 dark:bg-pink-900/20 rounded-full border-2 border-dashed border-pink-200 dark:border-pink-800 flex items-center justify-center mt-2">
                              <span className="absolute -top-3 text-[7px] font-black text-pink-400 bg-white dark:bg-gray-800 px-1 py-0.5 rounded-md border border-pink-100 dark:border-pink-900">SAĞ</span>
                              <div className="w-3 h-3 bg-pink-200 dark:bg-pink-800/50 rounded-full"></div>
                              {sagPoints.map((p, i) => (
                                  <div key={i} className="absolute w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white shadow-sm" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)' }} />
                              ))}
                          </div>
                          {/* SOL MİNİ */}
                          <div className="relative w-12 h-12 bg-pink-50 dark:bg-pink-900/20 rounded-full border-2 border-dashed border-pink-200 dark:border-pink-800 flex items-center justify-center mt-2">
                              <span className="absolute -top-3 text-[7px] font-black text-pink-400 bg-white dark:bg-gray-800 px-1 py-0.5 rounded-md border border-pink-100 dark:border-pink-900">SOL</span>
                              <div className="w-3 h-3 bg-pink-200 dark:bg-pink-800/50 rounded-full"></div>
                              {solPoints.map((p, i) => (
                                  <div key={i} className="absolute w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white shadow-sm" style={{ left: `${p.x}%`, top: `${p.y}%`, transform: 'translate(-50%, -50%)' }} />
                              ))}
                          </div>
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-black text-gray-800 dark:text-white text-lg">
                            {new Date(item.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        </div>
                        
                        <div className="mb-2">
                          <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm ${item.hasFinding ? 'bg-red-100 text-red-600 border border-red-200 dark:bg-red-900/30 dark:border-red-800/30' : 'bg-green-100 text-green-600 border border-green-200 dark:bg-green-900/30 dark:border-green-800/30'}`}>
                            {bulguLabel}
                          </span>
                        </div>

                        <p className="text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl italic border border-gray-100 dark:border-gray-800">
                          "{item.findingNote || 'Ek not girilmemiş. Her şey normal görünüyor.'}"
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="bg-pink-100 dark:bg-pink-900/30 p-2 rounded-xl">
                <Camera className="w-6 h-6 text-pink-600 dark:text-pink-400" />
              </div>
              <h2 className="text-2xl font-black text-gray-800 dark:text-white">Aylık Muayene Takibi</h2>
            </div>
            
            {checkups.length > 0 && (
              <button 
                onClick={() => setShowForm(false)} 
                className="text-gray-500 hover:text-gray-800 dark:hover:text-white flex items-center gap-1 text-sm font-bold bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-4 h-4" /> İptal Et
              </button>
            )}
          </div>

          {step < tutorialSteps.length ? (
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-gray-700 transition-all">
              
              <div className="h-56 relative bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-700">
                {renderStepAnimation(step)}
                <div className="absolute top-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-md z-10">
                  Adım {step + 1} / {tutorialSteps.length}
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-3 tracking-tight">
                  {tutorialSteps[step].title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-8">
                  {tutorialSteps[step].description}
                </p>
                
                <div className="flex justify-between items-center">
                  <button 
                    disabled={step === 0}
                    onClick={() => setStep(step - 1)}
                    className="flex items-center gap-1 text-sm font-bold text-gray-400 hover:text-gray-600 disabled:opacity-0 transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" /> Geri
                  </button>
                  <button 
                    onClick={() => setStep(step + 1)}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-purple-500/25"
                  >
                    {step === tutorialSteps.length - 1 ? 'Muayeneyi Bitir ve Kaydet' : 'Sonraki Adım'} 
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fadeIn">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <Info className="w-5 h-5 text-blue-500" /> Bulguları İşaretleyin
                    </h3>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-4">
                  {/* ANATOMİK SAĞ */}
                  <div className="space-y-3 text-center">
                    <span className="text-[12px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">SAĞ GÖĞÜS</span>
                    <div 
                      className="relative w-full aspect-square max-w-[160px] mx-auto bg-pink-50 dark:bg-pink-900/10 rounded-full border-4 border-dashed border-pink-200 dark:border-pink-800 cursor-crosshair flex items-center justify-center transition-all hover:border-pink-400"
                      onClick={(e) => handleDiagramClick(e, 'sag')}
                    >
                      {coords.filter(c => c.side === 'sag').length === 0 && <div className="text-[10px] text-pink-400 dark:text-pink-700 font-black text-center p-4 opacity-50 uppercase tracking-widest">Dokun</div>}
                      
                      {coords.filter(c => c.side === 'sag').map((point) => (
                        <div key={point.id}>
                          <div className="absolute w-8 h-8 bg-red-500/30 rounded-full animate-ping" style={{ left: `${point.x}%`, top: `${point.y}%`, transform: 'translate(-50%, -50%)' }} />
                          <div className="absolute w-4 h-4 bg-red-600 rounded-full border-2 border-white shadow-xl" style={{ left: `${point.x}%`, top: `${point.y}%`, transform: 'translate(-50%, -50%)' }} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* ANATOMİK SOL */}
                  <div className="space-y-3 text-center">
                    <span className="text-[12px] font-black text-gray-400 uppercase tracking-widest bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full">SOL GÖĞÜS</span>
                    <div 
                      className="relative w-full aspect-square max-w-[160px] mx-auto bg-pink-50 dark:bg-pink-900/10 rounded-full border-4 border-dashed border-pink-200 dark:border-pink-800 cursor-crosshair flex items-center justify-center transition-all hover:border-pink-400"
                      onClick={(e) => handleDiagramClick(e, 'sol')}
                    >
                      {coords.filter(c => c.side === 'sol').length === 0 && <div className="text-[10px] text-pink-400 dark:text-pink-700 font-black text-center p-4 opacity-50 uppercase tracking-widest">Dokun</div>}
                      
                      {coords.filter(c => c.side === 'sol').map((point) => (
                        <div key={point.id}>
                          <div className="absolute w-8 h-8 bg-red-500/30 rounded-full animate-ping" style={{ left: `${point.x}%`, top: `${point.y}%`, transform: 'translate(-50%, -50%)' }} />
                          <div className="absolute w-4 h-4 bg-red-600 rounded-full border-2 border-white shadow-xl" style={{ left: `${point.x}%`, top: `${point.y}%`, transform: 'translate(-50%, -50%)' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 🚀 YENİ: GERİ AL VE TEMİZLE BUTONLARI */}
                {coords.length > 0 && (
                  <div className="flex justify-center gap-3 mb-8">
                    <button 
                      onClick={handleUndo} 
                      className="flex items-center gap-1 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-gray-900 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-1.5 rounded-xl transition-all"
                    >
                      <Undo2 className="w-3.5 h-3.5" /> Geri Al
                    </button>
                    <button 
                      onClick={handleClearAll} 
                      className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 px-3 py-1.5 rounded-xl transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Tümünü Sil
                    </button>
                  </div>
                )}

                <div className="space-y-6 mt-4">
                  <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700">
                    <label className="flex items-center gap-3 cursor-pointer">
                        <div className="relative flex items-center">
                            <input 
                              type="checkbox" 
                              checked={hasFinding} 
                              onChange={(e) => setHasFinding(e.target.checked)} 
                              className="w-6 h-6 rounded-lg border-gray-300 text-purple-600 focus:ring-purple-500 transition-all"
                            />
                        </div>
                        <span className="text-sm font-bold text-gray-700 dark:text-gray-300 uppercase tracking-tight">
                            Şüpheli bir kitle veya değişiklik fark ettim
                        </span>
                    </label>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-400 uppercase ml-2">Ek Notlar</p>
                    <textarea 
                      placeholder="Hissettiğiniz değişikliği kısaca tarif edin..." 
                      value={note} 
                      onChange={(e) => setNote(e.target.value)} 
                      className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 text-sm outline-none focus:ring-2 focus:ring-purple-500 h-32 transition-all resize-none" 
                    />
                  </div>
                </div>

                <button 
                  onClick={handleSave} 
                  disabled={loading} 
                  className="w-full mt-8 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-green-500/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  {loading ? "Veriler Şifrelenip Kaydediliyor..." : <><Save className="w-6 h-6" /> Kaydı Güvenle Tamamla</>}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}