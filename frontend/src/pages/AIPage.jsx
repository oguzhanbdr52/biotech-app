import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Bot } from 'lucide-react';

// 1. PROPSLARA 'messages' ve 'setMessages' GELDİ
export default function AiPage({ userData, messages, setMessages }) {
  
  const userName = userData?.name ? userData.name.split(' ')[0] : 'Dostum';
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  // --- 2. YENİ MANTIK: İLK AÇILIŞ KONTROLÜ ---
  // Eğer hafıza boşsa (ilk kez giriliyorsa), Merhaba mesajını ekle.
  // Eğer hafıza doluysa (başka sayfadan geri geldiyse), hiçbir şey yapma (eski mesajlar zaten props'tan geliyor).
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { 
          id: 1, 
          text: `Merhaba ${userName}! 👋 Ben senin kişisel sağlık asistanınım. Bugün nasıl hissediyorsun?`, 
          sender: "bot" 
        }
      ]);
    }
  }, []); // Sadece sayfa ilk açıldığında çalışır

  // Mesajlar değişince en aşağı kaydır
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userText = input;
    setInput(""); 
    
    // Mesajı App.jsx'teki listeye ekle
    setMessages(prev => [...prev, { id: Date.now(), text: userText, sender: "user" }]);
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/chat', { 
        message: userText,
        userName: userName
      });

      setMessages(prev => [...prev, { id: Date.now()+1, text: res.data.reply, sender: "bot" }]);

    } catch (error) {
      console.error("Hata:", error);
      setMessages(prev => [...prev, { id: Date.now()+1, text: "⚠️ Bağlantı hatası!", sender: "bot" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-24 h-[calc(100vh-140px)] flex flex-col">
       
       {/* HEADER */}
       <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-3xl shadow-lg text-white shrink-0">
          <div className="flex items-center">
             <Bot className="w-8 h-8 mr-3 animate-bounce" />
             <div>
                <h2 className="text-xl font-black">AI Sağlık Asistanı</h2>
                <p className="text-sm opacity-90">Merhaba {userName}, 7/24 sorularını yanıtlamaya hazırım.</p>
             </div>
          </div>
       </div>

       {/* CHAT ALANI */}
       <div className="flex-1 bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden relative flex flex-col">
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-20"> 
             {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <div className={`
                      max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
                      ${m.sender === 'user' 
                        ? 'bg-purple-600 text-white rounded-tr-none' 
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-tl-none'}
                   `}>
                      {m.text}
                   </div>
                </div>
             ))}

             {loading && (
                <div className="flex justify-start animate-pulse">
                   <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-2xl rounded-tl-none text-xs text-gray-500 flex items-center gap-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                   </div>
                </div>
             )}
             <div ref={endRef} />
          </div>

          <form onSubmit={handleSend} className="absolute bottom-4 left-4 right-4 flex gap-2 bg-white dark:bg-gray-800 pt-2">
             <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={loading ? "BioBot düşünüyor..." : "Bir şeyler yaz..."}
                disabled={loading}
                className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50" 
             />
             <button 
                type="submit" 
                disabled={loading || !input.trim()}
                className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
             >
                <Send className="w-5 h-5" />
             </button>
          </form>

       </div>
    </div>
  );
}