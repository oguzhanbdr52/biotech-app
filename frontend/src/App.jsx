import { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { Home, Stethoscope, MessageSquare, User } from 'lucide-react' 
import axios from 'axios'

// BİLEŞENLERİ İMPORT ET
import Header from './components/Header'
import OnboardingTour from './pages/OnboardingTour'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SurveyPage from './pages/SurveyPage'
import DoctorsPage from './pages/DoctorsPage'
import AiPage from './pages/AiPage'
import SettingsPage from './pages/SettingsPage'

// ================================================================
// 🚀 ÖLÜMSÜZ KOD (GOD MODE)
// ================================================================
axios.defaults.baseURL = `http://${window.location.hostname}:5000`;

function App() {
  const [user, setUser] = useState(null)
  
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  // 1. DÜZELTME: Başlangıçta boş array veriyoruz, veritabanından çekeceğiz.
  const [history, setHistory] = useState([])

  const [aiChatHistory, setAiChatHistory] = useState([]);

  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDarkMode])

  // 2. DÜZELTME: Kullanıcı giriş yaptığında (veya sayfa yenilendiğinde) MONGODB'den geçmişi çek!
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      
      // Veritabanından o kullanıcının anket geçmişini getir
      const userId = parsedUser._id || parsedUser.id;
      if (userId) {
          axios.get(`/api/history/${userId}`)
            .then(res => {
                // MongoDB'den gelen geçmişi sisteme yükle
                setHistory(res.data.history || []);
            })
            .catch(err => console.error("Geçmiş veritabanından çekilemedi:", err));
      }
    }
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
    
    // Giriş anında geçmişi anında çek ki ana sayfada hemen görünsün
    const userId = userData._id || userData.id;
    axios.get(`/api/history/${userId}`)
        .then(res => setHistory(res.data.history || []))
        .catch(err => console.error(err));

    navigate('/dashboard')
  }

  const handleLogout = () => {
    setUser(null)
    setHistory([]) // Çıkış yapınca geçmişi ekrandan temizle
    setAiChatHistory([]); 
    localStorage.removeItem('user')
    navigate('/login')
  }

  // 3. DÜZELTME: Anketi çözer çözmez MONGODB'ye kaydet (Tüm cihazlarda görünsün)
  const saveSurveyResult = async (result, redirectTo = '/dashboard') => {
    const userId = user?._id || user?.id;
    if (!userId) return;

    try {
        // Backend'e gönderiyoruz (Senin backend'in "answers" bekliyor olabilir, 
        // o yüzden result'u direkt veya answers formatında yolluyoruz)
        const payload = {
            userId: userId,
            answers: result.answers || result 
        };

        // Veritabanına kaydet
        await axios.post('/api/survey', payload);

        // Kaydettikten sonra güncel listeyi tekrar çek ki ekran yenilensin
        const res = await axios.get(`/api/history/${userId}`);
        setHistory(res.data.history || []);

        navigate(redirectTo);
    } catch (error) {
        console.error("Anket buluta kaydedilemedi:", error);
        
        // Eğer bulut çökerse eski usul ekrana yansıt (Çökme koruması)
        const newRecord = { id: Date.now(), date: new Date().toISOString(), ...result }
        setHistory([...history, newRecord]);
        navigate(redirectTo);
    }
  }

  // 4. DÜZELTME: Geçmişi silerken MONGODB'den de sil!
  const handleClearHistory = async () => {
    if(window.confirm("Tüm test geçmişini kalıcı olarak silmek istediğine emin misin?")) {
        const userId = user?._id || user?.id;
        try {
            if (userId) {
                await axios.delete(`/api/history/${userId}`);
            }
            setHistory([]);
        } catch (error) {
            console.error("Buluttan silinemedi:", error);
            setHistory([]);
        }
    }
  }

  const navItems = [
    { id: 'dashboard', label: 'Ana Sayfa', icon: Home, tourClass: '' }, 
    { id: 'doctors', label: 'Doktorlar', icon: Stethoscope, tourClass: 'tour-harita' },
    { id: 'ai', label: 'AI Destek', icon: MessageSquare, tourClass: 'tour-ai' },
    { id: 'settings', label: 'Profil', icon: User, tourClass: 'tour-profil' } 
  ]

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={<RegisterPage onLogin={handleLogin} />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 pb-20 relative">
      
      <Header /> 

      <OnboardingTour />
      
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <Routes>
          <Route path="/dashboard" element={
            <HomePage 
              user={user} 
              history={history} 
              onStartSurvey={() => navigate('/survey')} 
            />
          } />
          
          <Route path="/survey" element={<SurveyPage onSave={saveSurveyResult} onCancel={() => navigate('/dashboard')} />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          
          <Route path="/ai" element={
            <AiPage 
                userData={user} 
                messages={aiChatHistory} 
                setMessages={setAiChatHistory} 
            />
          } />
          
          <Route path="/settings" element={
            <SettingsPage 
                user={user} 
                onLogout={handleLogout} 
                onClearHistory={handleClearHistory} 
                isDarkMode={isDarkMode}             
                toggleDarkMode={() => setIsDarkMode(!isDarkMode)} 
            />
          } />
          
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </div>

      {location.pathname !== '/survey' && (
        <nav className="fixed bottom-0 left-0 w-full bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 pb-safe z-50 shadow-lg">
          <div className="container mx-auto max-w-5xl">
            <div className="flex justify-around items-center h-16 px-2">
              
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname.includes(item.id)

                return (
                  <button
                    key={item.id}
                    onClick={() => navigate(`/${item.id}`)}
                    className={`
                      relative flex flex-col items-center justify-center w-full h-full space-y-1
                      transition-all duration-300 group ${item.tourClass}
                      ${isActive 
                        ? 'text-purple-600 dark:text-purple-400' 
                        : 'text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300'}
                    `}
                  >
                    {isActive && (
                      <span className="absolute -top-[1px] left-1/2 -translate-x-1/2 w-8 h-1 bg-purple-600 dark:bg-purple-400 rounded-b-full shadow-[0_2px_10px_rgba(147,51,234,0.5)]"></span>
                    )}
                    <div className={`
                      p-1.5 rounded-xl transition-all duration-300
                      ${isActive ? 'bg-purple-50 dark:bg-purple-900/20 -translate-y-1' : ''}
                    `}>
                      <Icon 
                        className={`
                          w-6 h-6 transition-transform duration-300
                          ${isActive ? 'scale-110' : 'group-hover:scale-110'}
                        `} 
                        strokeWidth={isActive ? 2.5 : 2}
                      />
                    </div>
                    <span className={`text-[10px] font-bold transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                      {item.label}
                    </span>
                  </button>
                )
              })}

            </div>
          </div>
        </nav>
      )}
    </div>
  )
}

export default App