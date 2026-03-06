import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, User, Mail, Lock, ArrowRight, X } from 'lucide-react';
import axios from 'axios';

export default function RegisterPage({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // --- KVKK STATE'LERİ ---
  const [isKvkkAccepted, setIsKvkkAccepted] = useState(false);
  const [showKvkkModal, setShowKvkkModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(!isKvkkAccepted) return;

    setLoading(true);
    setError('');

    try {
        //  DÜZELTME 1: localhost silindi, God Mode (Proxy) aktif edildi!
        const res = await axios.post('/api/register', { 
            name, 
            email, 
            password 
        });
        
        // Kayıt başarılıysa direkt içeri al
        onLogin(res.data);
    } catch (err) {
        //  DÜZELTME 2: Çelik yelek giydirildi (Beyaz ekran koruması)
        console.error("Kayıt Hatası:", err);
        setError(err.response?.data?.error || 'Sunucuya bağlanılamadı. Lütfen internet bağlantınızı kontrol edin.');
    } finally {
        setLoading(false);
    }
  };

  return (
    // ANA KAPSAYICI (Login ile aynı fuşya-mor degrade arka plan)
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-fuchsia-600 via-purple-700 to-indigo-900 px-4 font-sans relative overflow-hidden">
      
      {/* --- İSTENEN ÇİZGİLİ / KATLAMA DOKUSU --- */}
      <div className="absolute inset-0 z-0 pointer-events-none mix-blend-overlay opacity-50"
           style={{
             backgroundImage: `
               linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.1) 45%, transparent 55%),
               linear-gradient(-65deg, transparent 60%, rgba(0,0,0,0.1) 65%, transparent 75%),
               repeating-linear-gradient(
                 -45deg, transparent, transparent 10px, rgba(255,255,255,0.03) 10px, rgba(255,255,255,0.03) 20px
               )
             `,
             backgroundSize: '100% 100%'
           }}>
      </div>

      {/* GLASSMORPHISM KART */}
      <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl overflow-hidden animate-fadeIn">
        
        {/* Kartın arkasındaki hafif parlama */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-pink-500/20 rounded-full blur-[60px] -mt-10"></div>

        <div className="relative z-20 flex flex-col items-center">
            
            {/* İKON DAİRESİ */}
            <div className="bg-white/20 p-4 rounded-full mb-4 shadow-lg ring-1 ring-white/30 backdrop-blur-md">
                <Heart className="w-8 h-8 text-pink-200 fill-current" />
            </div>

            {/* BAŞLIKLAR */}
            <h2 className="text-4xl font-black text-white tracking-tight mb-2 drop-shadow-lg text-center">Aramıza Katıl!</h2>
            <p className="text-purple-100 text-sm font-medium mb-6 opacity-90 text-center">Sağlıklı bir gelecek için ilk adımı at.</p>

            {/* HATA MESAJI KUTUSU */}
            {error && (
                <div className="w-full bg-red-500/20 border border-red-500/50 text-red-200 text-xs font-bold p-3 rounded-xl mb-4 text-center animate-shake">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="w-full space-y-4">
              
              {/* Ad Soyad Input */}
              <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-200 group-focus-within:text-white transition-colors">
                    <User className="w-5 h-5" />
                  </div>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-black/20 border border-white/10 text-white placeholder-purple-200/60 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:bg-black/30 focus:border-white/30 focus:ring-2 focus:ring-pink-500/30 transition-all shadow-inner"
                    placeholder="Adın Soyadın"
                    required
                  />
              </div>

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
                    placeholder="Şifren (En az 6 karakter)"
                    required
                    minLength="6"
                  />
              </div>

              {/* --- KVKK CHECKBOX --- */}
              <label className="flex items-start gap-3 pt-2 pb-1 cursor-pointer group">
                  <div className="flex items-center h-5 mt-0.5">
                      <input 
                          type="checkbox" 
                          checked={isKvkkAccepted}
                          onChange={(e) => setIsKvkkAccepted(e.target.checked)}
                          className="w-4 h-4 rounded bg-black/20 border-white/20 text-pink-500 focus:ring-pink-500 focus:ring-offset-gray-900 transition-colors" 
                          required
                      />
                  </div>
                  <div className="text-xs text-purple-200/80 group-hover:text-white transition-colors leading-tight">
                      <button 
                          type="button" 
                          onClick={(e) => { e.preventDefault(); setShowKvkkModal(true); }} 
                          className="text-pink-300 hover:text-white font-bold hover:underline transition-colors"
                      >
                          KVKK Aydınlatma Metni
                      </button>
                      'ni okudum, kişisel ve sağlık verilerimin işlenmesini onaylıyorum.
                  </div>
              </label>
              
              {/* KAYIT BUTONU */}
              <button 
                type="submit" 
                disabled={!isKvkkAccepted || loading}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white font-black py-4 rounded-2xl shadow-lg shadow-pink-600/30 transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center mt-2 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {loading ? 'Kaydediliyor...' : <>Kayıt Ol <ArrowRight className="ml-2 w-5 h-5" /></>}
              </button>
            </form>

            {/* ALT LİNK */}
            <div className="mt-8 text-center">
                <p className="text-purple-100/80 text-sm">
                    Zaten hesabın var mı? <Link to="/login" className="text-white font-bold hover:underline hover:text-pink-200 transition-colors ml-1">Giriş Yap</Link>
                </p>
            </div>
        </div>
      </div>

      {/* --- KVKK MODAL (AÇILIR PENCERE) --- */}
      {showKvkkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] border border-gray-100 dark:border-gray-700">
                  
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                      <h3 className="font-black text-gray-800 dark:text-white text-lg">KVKK Aydınlatma Metni</h3>
                      <button onClick={() => setShowKvkkModal(false)} className="text-gray-400 hover:text-red-500 bg-gray-200/50 dark:bg-gray-700/50 p-1.5 rounded-full transition-colors">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto text-xs text-gray-600 dark:text-gray-300 space-y-4 leading-relaxed custom-scrollbar">
                      <p><strong>BİOTECH UYGULAMASI KİŞİSEL VERİLERİN İŞLENMESİNE İLİŞKİN AYDINLATMA METNİ</strong></p>
                      <p>
                          Değerli Kullanıcımız, BioTech olarak kişisel verilerinizin güvenliğine büyük önem vermekteyiz. 
                          6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, "Veri Sorumlusu" sıfatıyla, kişisel verileriniz ve özel nitelikli kişisel verileriniz (sağlık verileri) aşağıda açıklanan amaçlar kapsamında işlenecektir.
                      </p>
                      <ul className="list-disc pl-4 space-y-2">
                          <li><strong>İşlenen Verileriniz:</strong> Kimlik verileriniz (Ad, Soyad), İletişim verileriniz (E-posta), Fiziksel Özellikleriniz (Boy, Kilo, Yaş, Cinsiyet, Kan Grubu) ve Uygulama içi anketlere verdiğiniz cevaplardan elde edilen Sağlık Risk Skorlarınız.</li>
                          <li><strong>İşleme Amacı:</strong> Size özel sağlık risk analizleri sunmak, BMI (Vücut Kitle İndeksi) hesaplamak, yapay zeka destekli sağlık asistanımız (BioBot) üzerinden kişiselleştirilmiş tavsiyeler vermek ve en yakın sağlık kuruluşlarını listelemek.</li>
                          <li><strong>Verilerin Aktarımı:</strong> Verileriniz tamamen anonimleştirilerek işlenmekte olup, <strong>hiçbir şekilde üçüncü şahıs kurum, kuruluş veya reklam şirketleriyle PAYLAŞILMAMAKTADIR.</strong></li>
                          <li><strong>Haklarınız:</strong> KVKK'nın 11. maddesi gereğince; verilerinizin işlenip işlenmediğini öğrenme, silinmesini talep etme (uygulama ayarlarından tek tıkla yapılabilir) ve düzeltilmesini isteme hakkına sahipsiniz.</li>
                      </ul>
                      <p className="italic pt-2 text-gray-500 dark:text-gray-400 border-t border-gray-100 dark:border-gray-700 mt-4">
                          Bu kutucuğu işaretleyerek, sağlık verilerinizin yapay zeka algoritmalarımız tarafından analiz edilmesine kendi açık rızanız ile onay vermiş olursunuz.
                      </p>
                  </div>
                  
                  <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-end gap-3">
                      <button 
                          type="button"
                          onClick={() => setShowKvkkModal(false)}
                          className="px-5 py-2.5 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-sm font-bold transition-colors"
                      >
                          Vazgeç
                      </button>
                      <button 
                          type="button"
                          onClick={() => {
                              setIsKvkkAccepted(true);
                              setShowKvkkModal(false);
                          }}
                          className="px-6 py-2.5 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-pink-200 dark:shadow-none transition-all transform hover:scale-105"
                      >
                          Okudum, Onaylıyorum
                      </button>
                  </div>

              </div>
          </div>
      )}
    </div>
  );
}