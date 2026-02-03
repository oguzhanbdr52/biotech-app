import { useState, useEffect } from 'react'
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { Home, Stethoscope, MessageSquare, User } from 'lucide-react' 

// BİLEŞENLERİ İMPORT ET
import Header from './components/Header'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SurveyPage from './pages/SurveyPage'
import DoctorsPage from './pages/DoctorsPage'
import AiPage from './pages/AiPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  const [user, setUser] = useState(null)
  
  // 1. KARANLIK MOD DURUMU (Varsayılan: Kapalı)
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('riskHistory')
    return saved ? JSON.parse(saved) : []
  })

  // --- 2. YENİ EKLENEN: AI MESAJ HAFIZASI ---
  // Sayfalar arası geçişte mesajlar silinmesin diye burada tutuyoruz.
  const [aiChatHistory, setAiChatHistory] = useState([]);

  const navigate = useNavigate()
  const location = useLocation()

  // KARANLIK MODU UYGULA
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDarkMode])

  // Kullanıcı kontrolü
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
  }, [])

  // Geçmiş kaydetme
  useEffect(() => {
    localStorage.setItem('riskHistory', JSON.stringify(history))
  }, [history])

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('user', JSON.stringify(userData))
    navigate('/dashboard')
  }

  const handleLogout = () => {
    setUser(null)
    // Çıkış yapınca sohbet geçmişini de temizleyelim ki yeni giren görmesin
    setAiChatHistory([]); 
    localStorage.removeItem('user')
    navigate('/login')
  }

  const saveSurveyResult = (result) => {
    const newRecord = {
      id: Date.now(),
      date: new Date().toISOString(),
      ...result
    }
    const updatedHistory = [...history, newRecord]
    setHistory(updatedHistory)
    navigate('/dashboard')
  }

  // GEÇMİŞİ TEMİZLEME FONKSİYONU
  const handleClearHistory = () => {
    if(window.confirm("Tüm test geçmişini silmek istediğine emin misin?")) {
        setHistory([]);
        localStorage.removeItem('riskHistory');
    }
  }

  const navItems = [
    { id: 'dashboard', label: 'Ana Sayfa', icon: Home },
    { id: 'doctors', label: 'Doktorlar', icon: Stethoscope },
    { id: 'ai', label: 'AI Destek', icon: MessageSquare },
    { id: 'settings', label: 'Profil', icon: User } 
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 pb-20">
      
      <Header /> 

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
          
          {/* --- 3. GÜNCELLENEN KISIM: AI PAGE PROPS --- */}
          {/* Artık hem kullanıcıyı hem de mesaj geçmişini sayfaya gönderiyoruz */}
          <Route path="/ai" element={
            <AiPage 
                userData={user} 
                messages={aiChatHistory} 
                setMessages={setAiChatHistory} 
            />
          } />
          {/* ------------------------------------------ */}
          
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
                      transition-all duration-300 group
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