import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // 🚀 DÜZELTME: Yönlendirme için eklendi
// 🚀 DÜZELTME: ShieldCheck ikonu uyarı bantları için eklendi
import { ChevronRight, ChevronLeft, Activity, ShieldAlert, HeartPulse, Dna, Info, Save, User, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function SurveyPage({ user, onComplete }) {
  const navigate = useNavigate(); // Yönlendirme motoru
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState(null); // 🚀 YENİ: Sonuç ekranı için state

  const localUser = JSON.parse(localStorage.getItem('user')) || {};
  const u = user || localUser;

  const [answers, setAnswers] = useState({
    yas: u?.age || u?.yas || u?.user_metadata?.age || u?.user_metadata?.yas || '',
    boy: u?.height || u?.boy || u?.user_metadata?.height || u?.user_metadata?.boy || '',
    kilo: u?.weight || u?.kilo || u?.user_metadata?.weight || u?.user_metadata?.kilo || '',
    ilkAdetYasi: '',
    menopozYasi: '',
    cocukVarMi: null, 
    ilkCocukYasi: '',
    emzirme: null, 
    aileKanser: 'Yok', 
    kisiselKanser: null, 
    dogumKontrolHrt: null, 
    diyabet: null, 
    sigara: null, 
    egzersiz: null, 
    radyoterapi: null, 
    genetikTarama: null, 
    mutasyonlar: [], 
    biyopsi: null 
  });

  useEffect(() => {
    const activeU = user || JSON.parse(localStorage.getItem('user')) || {};
    setAnswers(prev => ({
      ...prev,
      yas: activeU?.age || activeU?.yas || activeU?.user_metadata?.age || prev.yas,
      boy: activeU?.height || activeU?.boy || activeU?.user_metadata?.height || prev.boy,
      kilo: activeU?.weight || activeU?.kilo || activeU?.user_metadata?.weight || prev.kilo,
    }));
  }, [user]);

  const handleInputChange = (field, value) => {
    setAnswers(prev => ({ ...prev, [field]: value }));
  };

  const handleMutationChange = (mut) => {
    setAnswers(prev => {
      const isSelected = prev.mutasyonlar.includes(mut);
      if (isSelected) return { ...prev, mutasyonlar: prev.mutasyonlar.filter(m => m !== mut) };
      return { ...prev, mutasyonlar: [...prev.mutasyonlar, mut] };
    });
  };

  const calculateRisk = () => {
    let rr = 1.0; 

    if (answers.yas && Number(answers.yas) >= 65) rr *= 5.8;

    if (answers.boy && answers.kilo) {
      const vki = Number(answers.kilo) / Math.pow(Number(answers.boy) / 100, 2);
      if (vki >= 30) rr *= 1.8;
    }

    if (answers.ilkAdetYasi && Number(answers.ilkAdetYasi) < 12) rr *= 1.3;
    if (answers.menopozYasi && Number(answers.menopozYasi) >= 55) rr *= 1.4;

    if (answers.cocukVarMi === 'Hayır') {
      rr *= 1.7;
    } else if (answers.cocukVarMi === 'Evet') {
      if (answers.ilkCocukYasi && Number(answers.ilkCocukYasi) >= 35) rr *= 1.4;
      if (answers.emzirme === 'Evet') rr *= 0.72;
    }

    if (answers.aileKanser === '1 kişi') rr *= 2.6;
    if (answers.aileKanser === '2 kişi') rr *= 6.8;

    if (answers.kisiselKanser === 'Evet') rr *= 3.6;
    if (answers.dogumKontrolHrt === 'Evet') rr *= 1.23;
    if (answers.diyabet === 'Evet') rr *= 1.14;
    if (answers.sigara === 'Evet') rr *= 1.7;
    if (answers.egzersiz === 'Evet') rr *= 0.72;
    if (answers.radyoterapi === 'Evet') rr *= 31.0;

    if (answers.genetikTarama === 'Evet' && answers.mutasyonlar.length > 0) {
      if (answers.mutasyonlar.includes('BRCA1')) rr *= 15.0;
      else if (answers.mutasyonlar.includes('BRCA2')) rr *= 7.5;
      else if (answers.mutasyonlar.includes('PALB2')) rr *= 7.0;
      else if (answers.mutasyonlar.includes('TP53')) rr *= 5.0;
    }

    if (answers.biyopsi === 'Evet') rr *= 6.5;

    return rr;
  };

  const handleSubmit = async () => {
    const targetUserId = user?.id || user?._id || localUser?.id || localUser?._id;

    if (!targetUserId) {
        alert("❌ Hata: Kullanıcı oturumu bulunamadı. Lütfen tekrar giriş yapın.");
        return;
    }

    setLoading(true);
    const finalRR = calculateRisk();
    
    const score = Math.min(100, Math.round(finalRR * 10)); 
    
    let riskLevel = "DÜŞÜK RİSK";
    if (finalRR > 1.5 && finalRR <= 4.0) riskLevel = "ORTA RİSK";
    if (finalRR > 4.0) riskLevel = "YÜKSEK RİSK";

    const payload = {
      userId: targetUserId,
      score: score,
      riskLevel: riskLevel,
      details: { rrSkoru: finalRR, ...answers },
      date: new Date()
    };

    try {
      // 🚀 Veritabanına kaydediyoruz
      await axios.post('/api/survey', payload);
      // Çirkin Alert kutusunu sildik, yerine sonucu ekrana yansıtacak state'i güncelliyoruz!
      setResultData(payload);
    } catch (error) {
      const errorMsg = error.response?.data?.error || error.message || "Bilinmeyen bir hata oluştu.";
      alert(`❌ Sunucu Hatası: ${errorMsg}`);
      console.error("Anket Gönderim Hatası:", error);
    } finally {
      setLoading(false);
    }
  };

  // UI Bileşenleri
  const RadioButton = ({ label, value, selected, onChange }) => (
    <button
      onClick={() => onChange(value)}
      className={`w-full p-4 rounded-2xl border-2 font-bold transition-all flex items-center justify-between ${
        selected === value 
          ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300' 
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:border-pink-300'
      }`}
    >
      {label}
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected === value ? 'border-pink-500' : 'border-gray-300'}`}>
        {selected === value && <div className="w-2.5 h-2.5 bg-pink-500 rounded-full" />}
      </div>
    </button>
  );

  // =========================================================================
  // 🚀 YENİ: EFSANEVİ SONUÇ EKRANI (Eğer anket bittiyse burası gösterilir)
  // =========================================================================
  if (resultData) {
    const isHigh = resultData.riskLevel === 'YÜKSEK RİSK';
    const isMedium = resultData.riskLevel === 'ORTA RİSK';

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn pb-24 mt-8 px-4">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-10 text-center border border-gray-100 dark:border-gray-700">
          
          <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-lg animate-bounce ${isHigh ? 'bg-red-100 text-red-500' : isMedium ? 'bg-orange-100 text-orange-500' : 'bg-green-100 text-green-500'}`}>
            {isHigh || isMedium ? <AlertTriangle className="w-12 h-12" /> : <CheckCircle className="w-12 h-12" />}
          </div>
          
          <h2 className="text-3xl font-black text-gray-800 dark:text-white mb-2">Analiz Tamamlandı</h2>
          <p className="text-gray-500 dark:text-gray-400 font-medium mb-6">Verileriniz sağlık profilinize güvenle kaydedildi.</p>

          {/* 🚀 YENİ: SONUÇ EKRANI TIBBİ UYARI KUTUSU */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border-2 border-dashed border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-8 flex items-start gap-3 text-left">
            <ShieldAlert className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
            <div>
              <p className="text-xs font-black text-amber-700 dark:text-amber-400 uppercase tracking-widest">Önemli Tıbbi Uyarı</p>
              <p className="text-xs text-amber-600 dark:text-amber-300 font-bold leading-relaxed">
                Bu sonuçlar medikal bir teşhis değildir. Uygulamamızın amacı sadece risk faktörlerini hesaplayarak sizi bilgilendirmektir. Herhangi bir şüphe durumunda vakit kaybetmeden klinik muayene yaptırmalısınız.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-8 mb-8 border border-gray-200 dark:border-gray-700 shadow-inner">
             <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Klinik Risk Skoru (RR)</p>
             <p className="text-5xl font-black text-gray-800 dark:text-white mb-4">{resultData.details.rrSkoru.toFixed(2)}</p>
             <span className={`px-6 py-2 rounded-full text-sm font-black uppercase tracking-widest shadow-md ${isHigh ? 'bg-red-500 text-white' : isMedium ? 'bg-orange-500 text-white' : 'bg-green-500 text-white'}`}>
               {resultData.riskLevel}
             </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {/* 🚀 DÜZELTME BURADA: Tıklandığında Ana Sayfaya Götürür */}
            <button 
              onClick={() => {
                if (onComplete) onComplete(resultData);
                navigate('/'); // Ana sayfaya yönlendirir
              }} 
              className="flex-1 py-4 rounded-2xl font-bold bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-all shadow-sm"
            >
              Ana Sayfaya Dön
            </button>
            
            {/* Skor Orta veya Yüksek ise Doktor Yönlendirme Butonu Çıkar */}
            {(isHigh || isMedium) && (
              <button 
                onClick={() => navigate('/doctors')} 
                className="flex-1 py-4 rounded-2xl font-bold bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-xl shadow-pink-500/30 hover:scale-105 transition-all"
              >
                Uzman Doktorları Gör
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // NORMAL ANKET EKRANI (Eğer anket bitmediyse burası gösterilir)
  // =========================================================================
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fadeIn pb-24 px-4">
      
      {/* 🚀 YENİ: HER SAYFADA TEPEDE DURAN SABİT UYARI BANTI */}
      <div className="bg-pink-600 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center gap-3 animate-pulse">
        <ShieldCheck className="w-5 h-5 flex-shrink-0" />
        <p className="text-[11px] font-black uppercase tracking-tight leading-tight">
          Sorumluluk Reddi: BioTech analizleri bilgilendirme amaçlıdır. Amacımız kesin bir tıbbi teşhis koymak değildir.
        </p>
      </div>

      {/* İlerleyiş Çubuğu */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 mb-6">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm font-black text-gray-500">Adım {step} / 4</span>
          <span className="text-sm font-black text-pink-600">Klinik Değerlendirme</span>
        </div>
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
          <div className="bg-pink-500 h-2 rounded-full transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }}></div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl p-8 border border-gray-100 dark:border-gray-700 transition-all">
        
        {/* ADIM 1: KİŞİSEL BİLGİLER */}
        {step === 1 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center gap-2 mb-6"><User className="text-pink-500" /> Kişisel Bilgiler</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">1) Kaç yaşındasınız?</label>
              <input type="number" value={answers.yas} onChange={(e) => handleInputChange('yas', e.target.value)} className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="Örn: 42" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">2) Boy (cm)</label>
                <input type="number" value={answers.boy} onChange={(e) => handleInputChange('boy', e.target.value)} className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="Örn: 165" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">2) Kilo (kg)</label>
                <input type="number" value={answers.kilo} onChange={(e) => handleInputChange('kilo', e.target.value)} className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="Örn: 68" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">3) İlk adet yaşı</label>
              <input type="number" value={answers.ilkAdetYasi} onChange={(e) => handleInputChange('ilkAdetYasi', e.target.value)} className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="Örn: 13" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">4) Menopoz geçirdiyseniz menopoz yaşı</label>
              <input type="number" value={answers.menopozYasi} onChange={(e) => handleInputChange('menopozYasi', e.target.value)} className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="Geçirmediyseniz boş bırakın" />
            </div>
          </div>
        )}

        {/* ADIM 2: ÜREME VE HORMONAL */}
        {step === 2 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center gap-2 mb-6"><HeartPulse className="text-pink-500" /> Üreme ve Hormonal</h3>
            
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">5) Çocuğunuz var mı?</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.cocukVarMi} onChange={(v) => handleInputChange('cocukVarMi', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.cocukVarMi} onChange={(v) => handleInputChange('cocukVarMi', v)} />
              </div>
            </div>

            {answers.cocukVarMi === 'Evet' && (
              <>
                <div className="space-y-2 animate-fadeIn">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">6) İlk çocuğu kaç yaşında doğurdunuz?</label>
                  <input type="number" value={answers.ilkCocukYasi} onChange={(e) => handleInputChange('ilkCocukYasi', e.target.value)} className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900" placeholder="Örn: 28" />
                </div>
                <div className="space-y-3 animate-fadeIn">
                  <label className="text-sm font-bold text-gray-700 dark:text-gray-300">7) Çocukları emzirdiniz mi?</label>
                  <div className="grid grid-cols-2 gap-4">
                    <RadioButton label="Evet" value="Evet" selected={answers.emzirme} onChange={(v) => handleInputChange('emzirme', v)} />
                    <RadioButton label="Hayır" value="Hayır" selected={answers.emzirme} onChange={(v) => handleInputChange('emzirme', v)} />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">10) Daha önce doğum kontrol yöntemi olarak hap kullandınız ya da (HRT) hormon tedavisi aldınız mı?</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.dogumKontrolHrt} onChange={(v) => handleInputChange('dogumKontrolHrt', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.dogumKontrolHrt} onChange={(v) => handleInputChange('dogumKontrolHrt', v)} />
              </div>
            </div>
          </div>
        )}

        {/* ADIM 3: TIBBİ GEÇMİŞ */}
        {step === 3 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center gap-2 mb-6"><ShieldAlert className="text-pink-500" /> Hastalık Öyküsü</h3>
            
            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">8) Birinci derece akrabada meme CA (Kanser) var mı?</label>
              <div className="space-y-2">
                <RadioButton label="Yok" value="Yok" selected={answers.aileKanser} onChange={(v) => handleInputChange('aileKanser', v)} />
                <RadioButton label="Evet, 1 kişi" value="1 kişi" selected={answers.aileKanser} onChange={(v) => handleInputChange('aileKanser', v)} />
                <RadioButton label="Evet, 2 veya daha fazla" value="2 kişi" selected={answers.aileKanser} onChange={(v) => handleInputChange('aileKanser', v)} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">9) Daha önce Meme CA geçirdiniz mi?</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.kisiselKanser} onChange={(v) => handleInputChange('kisiselKanser', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.kisiselKanser} onChange={(v) => handleInputChange('kisiselKanser', v)} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">11) Diyabet hastası mısınız?</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.diyabet} onChange={(v) => handleInputChange('diyabet', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.diyabet} onChange={(v) => handleInputChange('diyabet', v)} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">16) Daha önce meme dokusu biyopsisi yapıldı mı?</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.biyopsi} onChange={(v) => handleInputChange('biyopsi', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.biyopsi} onChange={(v) => handleInputChange('biyopsi', v)} />
              </div>
            </div>
          </div>
        )}

        {/* ADIM 4: YAŞAM TARZI VE GENETİK */}
        {step === 4 && (
          <div className="space-y-6 animate-fadeIn">
            <h3 className="text-xl font-black text-gray-800 dark:text-white flex items-center gap-2 mb-6"><Dna className="text-pink-500" /> Genetik ve Yaşam Tarzı</h3>
            
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">12) Sigara kullanıyor musunuz?</label>
                <div className="space-y-2">
                  <RadioButton label="Evet" value="Evet" selected={answers.sigara} onChange={(v) => handleInputChange('sigara', v)} />
                  <RadioButton label="Hayır" value="Hayır" selected={answers.sigara} onChange={(v) => handleInputChange('sigara', v)} />
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">13) Düzenli egzersiz yapıyor musunuz?</label>
                <div className="space-y-2">
                  <RadioButton label="Evet" value="Evet" selected={answers.egzersiz} onChange={(v) => handleInputChange('egzersiz', v)} />
                  <RadioButton label="Hayır" value="Hayır" selected={answers.egzersiz} onChange={(v) => handleInputChange('egzersiz', v)} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">14) Göğüs bölgesine daha önce Radyoterapi aldınız mı? (Bu tedavi çeşidini röntgenle karıştırmayın)</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.radyoterapi} onChange={(v) => handleInputChange('radyoterapi', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.radyoterapi} onChange={(v) => handleInputChange('radyoterapi', v)} />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">15) Daha öncesinde genetik tarama yaptırdınız mı?</label>
              <div className="grid grid-cols-2 gap-4">
                <RadioButton label="Evet" value="Evet" selected={answers.genetikTarama} onChange={(v) => handleInputChange('genetikTarama', v)} />
                <RadioButton label="Hayır" value="Hayır" selected={answers.genetikTarama} onChange={(v) => handleInputChange('genetikTarama', v)} />
              </div>
            </div>

            {answers.genetikTarama === 'Evet' && (
              <div className="space-y-3 animate-fadeIn bg-red-50 dark:bg-red-900/10 p-4 rounded-2xl border border-red-200 dark:border-red-800">
                <label className="text-sm font-bold text-red-700 dark:text-red-400">Aşağıdaki gen mutasyonları saptandı mı?</label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {['BRCA1', 'BRCA2', 'TP53', 'PALB2'].map(mut => (
                    <label key={mut} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={answers.mutasyonlar.includes(mut)}
                        onChange={() => handleMutationChange(mut)}
                        className="w-5 h-5 rounded text-pink-500 focus:ring-pink-500"
                      />
                      <span className="font-bold text-gray-700 dark:text-gray-300">{mut}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* BUTONLAR */}
        <div className="flex justify-between mt-10 pt-6 border-t border-gray-100 dark:border-gray-700">
          <button 
            onClick={() => setStep(step - 1)} 
            disabled={step === 1}
            className="flex items-center gap-2 px-6 py-3 font-bold text-gray-500 hover:text-gray-800 disabled:opacity-0 transition-all"
          >
            <ChevronLeft className="w-5 h-5" /> Geri
          </button>
          
          {step < 4 ? (
            <button 
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 bg-gray-900 hover:bg-black dark:bg-white dark:hover:bg-gray-100 text-white dark:text-gray-900 px-8 py-3 rounded-2xl font-black shadow-lg transition-all"
            >
              İleri <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white px-8 py-3 rounded-2xl font-black shadow-lg shadow-pink-500/30 transition-all"
            >
              {loading ? "Hesaplanıyor..." : <><Save className="w-5 h-5" /> Analizi Tamamla</>}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}