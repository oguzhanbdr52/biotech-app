import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Mail, Lock, ArrowRight, X, Send, ShieldCheck, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import axios from 'axios';

export default function LoginPage({ onLogin }) {
  // --- NORMAL GİRİŞ STATE'LERİ ---
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  // 🚀 DÜZELTME: Şifre göster/gizle state'i eklendi
  const [showPassword, setShowPassword] = useState(false);

  // --- 2FA STATE'LERİ ---
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [rememberDevice, setRememberDevice] = useState(false);

  // --- ŞİFREMİ UNUTTUM STATE'LERİ ---
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState(null);
  const [modalStep, setModalStep] = useState(1);
  const [resetCode, setResetCode] = useState('');
  const [newPass, setNewPass] = useState('');
  
  // 🚀 DÜZELTME: Modal içindeki yeni şifre için göster/gizle state'i
  const [showNewPassword, setShowNewPassword] = useState(false);

  // --- 1. ADIM: ŞİFRE KONTROLÜ VE GİRİŞ ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
        const isTrusted = localStorage.getItem(`trustedDevice_${email}`) === 'true';
        
        // 🚀 DÜZELTME: Localhost'a yönlendirildi
        const res = await axios.post('http://localhost:5000/api/login', { 
            email, 
            password,
            isTrustedDevice: isTrusted
        });

        if (res.data.require2FA) {
            setShow2FA(true); 
        } else {
            onLogin(res.data);
        }
    } catch (error) {
        setLoginError(error.response?.data?.error || 'Giriş işlemi başarısız.');
    } finally {
        setLoginLoading(false);
    }
  };

  // --- 2. ADIM: 2FA KODUNU DOĞRULAMA ---
  const handleVerify2FA = async (e) => {
      e.preventDefault();
      setLoginError('');
      setLoginLoading(true);

      try {
          // 🚀 DÜZELTME: Localhost'a yönlendirildi
          const res = await axios.post('http://localhost:5000/api/verify-2fa', {
              email,
              code: twoFactorCode
          });

          if (rememberDevice) {
              localStorage.setItem(`trustedDevice_${email}`, 'true');
          }
          
          onLogin(res.data); 
      } catch (error) {
          setLoginError(error.response?.data?.error || 'Geçersiz doğrulama kodu.');
      } finally {
          setLoginLoading(false);
      }
  };

  return (
    // ANA KAPSAYICI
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
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-pink-500/20 rounded-full blur-[60px] -mt-10"></div>

        <div className="relative z-20 flex flex-col items-center">
            
            {/* İKON DAİRESİ */}
            <div className={`p-4 rounded-full mb-4 shadow-lg ring-1 ring-white/30 backdrop-blur-md transition-colors ${show2FA ? 'bg-green-500/20 text-green-300' : 'bg-white/20 text-pink-200'}`}>
                {show2FA ? <ShieldCheck className="w-8 h-8 fill-current" /> : <Heart className="w-8 h-8 fill-current" />}
            </div>

            <h2 className="text-4xl font-black text-white tracking-tight mb-2 drop-shadow-lg">BioTech</h2>
            <p className="text-purple-100 text-sm font-medium mb-6 opacity-90 text-center">
                {show2FA ? 'Güvenliğiniz bizim için önemli.' : 'Sağlığın için ilk adımı at.'}
            </p>

            {loginError && (
                <div className="w-full bg-red-500/20 border border-red-500/50 text-red-200 text-xs font-bold p-3 rounded-xl mb-4 text-center animate-shake">
                    {loginError}
                </div>
            )}

            {/* --- FORM ALANI --- */}
            {!show2FA ? (
                // NORMAL GİRİŞ FORMU
                <form onSubmit={handleSubmit} className="w-full space-y-4 animate-fadeIn">
                  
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

                  {/* 🚀 DÜZELTME: ŞİFRE KUTUSU VE GÖZ İKONU */}
                  <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-200 group-focus-within:text-white transition-colors">
                        <Lock className="w-5 h-5" />
                      </div>
                      <input 
                        type={showPassword ? "text" : "password"} 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 text-white placeholder-purple-200/60 pl-12 pr-12 py-4 rounded-2xl focus:outline-none focus:bg-black/30 focus:border-white/30 focus:ring-2 focus:ring-pink-500/30 transition-all shadow-inner"
                        placeholder="Şifren"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-200 hover:text-white transition-colors focus:outline-none"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                  </div>

                  <div className="flex justify-end mt-1 mb-2">
                      <button type="button" onClick={() => setShowForgotModal(true)} className="text-sm font-bold text-purple-200 hover:text-white transition-colors hover:underline">
                          Şifremi unuttum?
                      </button>
                  </div>
                  
                  <button type="submit" disabled={loginLoading} className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white font-black py-4 rounded-2xl shadow-lg shadow-pink-600/30 transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center mt-2 text-lg disabled:opacity-50">
                    {loginLoading ? 'Giriş Yapılıyor...' : <>Giriş Yap <ArrowRight className="ml-2 w-5 h-5" /></>}
                  </button>
                </form>
            ) : (
                // 2FA DOĞRULAMA FORMU
                <form onSubmit={handleVerify2FA} className="w-full space-y-4 animate-fadeIn">
                    <p className="text-sm text-purple-100/90 text-center mb-4">
                        <b>{email}</b> adresine gönderdiğimiz 6 haneli güvenlik kodunu girin.
                    </p>
                    
                    <div className="relative group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-200 group-focus-within:text-white transition-colors">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <input 
                        type="text" 
                        maxLength="6"
                        value={twoFactorCode}
                        onChange={(e) => setTwoFactorCode(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 text-white placeholder-purple-200/60 pl-12 pr-4 py-4 rounded-2xl focus:outline-none focus:bg-black/30 focus:border-white/30 focus:ring-2 focus:ring-green-500/50 transition-all shadow-inner font-bold tracking-[0.5em] text-center text-lg"
                        placeholder="******"
                        required
                      />
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer mt-2 text-sm text-purple-200 hover:text-white transition-colors">
                        <input type="checkbox" checked={rememberDevice} onChange={(e) => setRememberDevice(e.target.checked)} className="w-4 h-4 rounded bg-black/20 border-white/20 text-pink-500 focus:ring-pink-500 focus:ring-offset-gray-900" />
                        Bu cihazı hatırla ve bir daha kod sorma
                    </label>

                    <button type="submit" disabled={loginLoading} className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-black py-4 rounded-2xl shadow-lg shadow-green-600/30 transform hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center mt-4 text-lg disabled:opacity-50">
                        {loginLoading ? 'Doğrulanıyor...' : 'Doğrula ve Giriş Yap'}
                    </button>

                    <button type="button" onClick={() => { setShow2FA(false); setLoginError(''); }} className="w-full text-purple-200 text-sm font-bold hover:text-white flex items-center justify-center py-2 transition-colors">
                        <ArrowLeft className="w-4 h-4 mr-2"/> Geri Dön
                    </button>
                </form>
            )}

            {/* ALT LİNK */}
            {!show2FA && (
                <div className="mt-8 text-center">
                    <p className="text-purple-100/80 text-sm">
                        Hesabın yok mu? <Link to="/register" className="text-white font-bold hover:underline hover:text-pink-200 transition-colors ml-1">Kayıt Ol</Link>
                    </p>
                </div>
            )}
        </div>
      </div>

      {/* --- ŞİFREMİ UNUTTUM AÇILIR PENCERESİ (MODAL) --- */}
      {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative border border-gray-100 dark:border-gray-700">
                  <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900/50">
                      <h3 className="font-black text-gray-800 dark:text-white text-lg">Şifreni mi Unuttun?</h3>
                      <button onClick={() => { setShowForgotModal(false); setForgotMessage(null); setForgotEmail(''); setModalStep(1); setResetCode(''); setNewPass(''); setShowNewPassword(false); }} className="text-gray-400 hover:text-red-500 bg-gray-200/50 dark:bg-gray-700/50 p-1.5 rounded-full transition-colors">
                          <X className="w-5 h-5" />
                      </button>
                  </div>
                  
                  <div className="p-6">
                      {/* --- AŞAMA 1 --- */}
                      {modalStep === 1 ? (
                          <>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-5 leading-relaxed font-medium">Hesabına bağlı e-posta adresini gir. Sana 6 haneli bir doğrulama kodu göndereceğiz.</p>
                              <form onSubmit={async (e) => {
                                  e.preventDefault();
                                  if(!forgotEmail) return;
                                  setForgotLoading(true); setForgotMessage(null);
                                  try {
                                      // 🚀 DÜZELTME: Localhost'a yönlendirildi
                                      const res = await axios.post('http://localhost:5000/api/forgot-password', { email: forgotEmail });
                                      setForgotMessage({ type: 'success', text: res.data.message });
                                      setTimeout(() => setModalStep(2), 1500); 
                                  } catch(error) {
                                      setForgotMessage({ type: 'error', text: error.response?.data?.error || 'Bir hata oluştu.' });
                                  } finally {
                                      setForgotLoading(false);
                                  }
                              }} className="space-y-4">
                                  <div className="relative">
                                      <Mail className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                                      <input type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="E-posta adresin" className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 transition-shadow dark:text-white" required />
                                  </div>
                                  {forgotMessage && <div className={`p-3 rounded-lg text-xs font-bold flex items-center ${forgotMessage.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>{forgotMessage.text}</div>}
                                  <button type="submit" disabled={forgotLoading} className="w-full bg-pink-600 hover:bg-pink-700 text-white font-black py-3 rounded-xl shadow-lg transition-all flex justify-center items-center disabled:opacity-50 hover:scale-[1.02]">
                                      {forgotLoading ? 'Gönderiliyor...' : <><Send className="w-4 h-4 mr-2"/> Kodu Gönder</>}
                                  </button>
                              </form>
                          </>
                      ) : (
                          // --- AŞAMA 2 ---
                          <>
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-5 leading-relaxed font-medium">Lütfen e-postanıza gelen 6 haneli kodu ve yeni şifrenizi girin.</p>
                              <form onSubmit={async (e) => {
                                  e.preventDefault();
                                  setForgotLoading(true); setForgotMessage(null);
                                  try {
                                      // 🚀 DÜZELTME: Localhost'a yönlendirildi
                                      const res = await axios.post('http://localhost:5000/api/reset-password', { email: forgotEmail, code: resetCode, newPassword: newPass });
                                      setForgotMessage({ type: 'success', text: res.data.message });
                                      setTimeout(() => { setShowForgotModal(false); setModalStep(1); setForgotEmail(''); setResetCode(''); setNewPass(''); setForgotMessage(null); setShowNewPassword(false); }, 3000);
                                  } catch(error) {
                                      setForgotMessage({ type: 'error', text: error.response?.data?.error || 'Hata oluştu.' });
                                  } finally {
                                      setForgotLoading(false);
                                  }
                              }} className="space-y-4">
                                  <div className="relative">
                                      <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                                      <input type="text" maxLength="6" value={resetCode} onChange={(e) => setResetCode(e.target.value)} placeholder="6 Haneli Kod" className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 font-bold tracking-widest text-center dark:text-white" required />
                                  </div>
                                  
                                  {/* 🚀 DÜZELTME: MODAL İÇİ YENİ ŞİFRE KUTUSU VE GÖZ İKONU */}
                                  <div className="relative">
                                      <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                                      <input 
                                        type={showNewPassword ? "text" : "password"} 
                                        value={newPass} 
                                        onChange={(e) => setNewPass(e.target.value)} 
                                        placeholder="Yeni Şifreniz" 
                                        className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 dark:text-white" 
                                        required 
                                        minLength="6" 
                                      />
                                      <button 
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors focus:outline-none"
                                      >
                                        {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                      </button>
                                  </div>

                                  {forgotMessage && <div className={`p-3 rounded-lg text-xs font-bold flex items-center ${forgotMessage.type === 'error' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-green-50 text-green-600 border border-green-200'}`}>{forgotMessage.text}</div>}
                                  <button type="submit" disabled={forgotLoading} className="w-full bg-green-600 hover:bg-green-700 text-white font-black py-3 rounded-xl shadow-lg transition-all flex justify-center items-center disabled:opacity-50">
                                      {forgotLoading ? 'Doğrulanıyor...' : 'Şifreyi Güncelle'}
                                  </button>
                              </form>
                          </>
                      )}
                  </div>
              </div>
          </div>
      )}
    </div>
  );
}