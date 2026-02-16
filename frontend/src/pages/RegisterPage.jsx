import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, User, Mail, Lock, ArrowRight } from 'lucide-react';

export default function RegisterPage({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // --- KVKK STATE'LERİ ---
  const [isKvkkAccepted, setIsKvkkAccepted] = useState(false);
  const [showKvkkModal, setShowKvkkModal] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // KVKK onaylanmadan burası çalışmaz ama yine de önlem alalım
    if(name && email && password && isKvkkAccepted) {
        onLogin({ 
            name: name, 
            email: email,
            id: Date.now() 
        });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 relative">
      
      {/* --- ANA KART --- */}
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl w-full max-w-md border border-gray-100 dark:border-gray-700 z-10">
        
        {/* Başlık ve İkon */}
        <div className="flex flex-col items-center mb-6">
            <div className="bg-pink-100 dark:bg-pink-900/30 p-4 rounded-full mb-4 shadow-sm">
                <Heart className="w-8 h-8 text-pink-600 dark:text-pink-400 fill-current" />
            </div>
            <h2 className="text-3xl font-black text-center text-gray-800 dark:text-white mb-2">Aramıza Katıl! 🚀</h2>
            <p className="text-center text-gray-500 dark:text-gray-400">Sağlıklı bir gelecek için ilk adımı at.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Ad Soyad */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Ad Soyad</label>
            <div className="relative">
                <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all bg-gray-50 dark:focus:bg-gray-800"
                  placeholder="Adın Soyadın"
                  required
                />
            </div>
          </div>

          {/* E-posta */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">E-posta</label>
            <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all bg-gray-50 dark:focus:bg-gray-800"
                  placeholder="ornek@email.com"
                  required
                />
            </div>
          </div>

          {/* Şifre */}
          <div>
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Şifre</label>
            <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all bg-gray-50 dark:focus:bg-gray-800"
                  placeholder="••••••••"
                  required
                />
            </div>
          </div>

          {/* --- KVKK CHECKBOX --- */}
          <div className="flex items-start gap-2 pt-2 pb-2">
              <div className="flex items-center h-5 mt-0.5">
                  <input 
                      type="checkbox" 
                      id="kvkk" 
                      checked={isKvkkAccepted}
                      onChange={(e) => setIsKvkkAccepted(e.target.checked)}
                      className="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-pink-300 dark:bg-gray-700 dark:border-gray-600 cursor-pointer" 
                      required
                  />
              </div>
              <label htmlFor="kvkk" className="text-xs text-gray-500 dark:text-gray-400 leading-tight">
                  <button 
                      type="button" 
                      onClick={(e) => { e.preventDefault(); setShowKvkkModal(true); }} 
                      className="text-pink-600 dark:text-pink-400 hover:underline font-bold"
                  >
                      KVKK Aydınlatma Metni
                  </button>
                  'ni okudum, kişisel ve özel nitelikli sağlık verilerimin işlenmesini onaylıyorum.
              </label>
          </div>
          
          {/* KAYIT BUTONU */}
          <button 
            type="submit" 
            disabled={!isKvkkAccepted}
            className="w-full bg-pink-600 hover:bg-pink-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all hover:scale-[1.02] flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            Kayıt Ol <ArrowRight className="ml-2 w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 text-center border-t border-gray-100 dark:border-gray-700 pt-6">
            <p className="text-gray-500 text-sm">Zaten hesabın var mı? <Link to="/login" className="text-pink-600 dark:text-pink-400 font-bold hover:underline">Giriş Yap</Link></p>
        </div>
      </div>

      {/* --- KVKK MODAL (AÇILIR PENCERE) --- */}
      {showKvkkModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]">
                  
                  {/* Modal Başlık */}
                  <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                      <h3 className="font-bold text-gray-800 dark:text-white">KVKK Aydınlatma Metni</h3>
                      <button onClick={() => setShowKvkkModal(false)} className="text-gray-400 hover:text-red-500 text-2xl leading-none">&times;</button>
                  </div>
                  
                  {/* Modal İçerik (Kaydırılabilir) */}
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
                  
                  {/* Modal Alt Butonlar */}
                  <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex justify-end gap-3">
                      <button 
                          type="button"
                          onClick={() => setShowKvkkModal(false)}
                          className="px-4 py-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-sm font-bold"
                      >
                          Vazgeç
                      </button>
                      <button 
                          type="button"
                          onClick={() => {
                              setIsKvkkAccepted(true);
                              setShowKvkkModal(false);
                          }}
                          className="px-6 py-2 bg-pink-600 hover:bg-pink-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-pink-200 dark:shadow-none transition-all"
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