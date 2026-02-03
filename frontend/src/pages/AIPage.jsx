import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Bot, Mic, MicOff, Volume2, StopCircle } from 'lucide-react';

export default function AiPage({ userData, messages, setMessages }) {
  
  const userName = userData?.name ? userData.name.split(' ')[0] : 'Misafir';
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false); // Dinliyor mu?
  const [isSpeaking, setIsSpeaking] = useState(false);   // Konuşuyor mu?
  
  const endRef = useRef(null);

  // --- İLK AÇILIŞ ---
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        { 
          id: 1, 
          text: `Merhaba ${userName} Bey! 👋 Ben BioBot. Size nasıl yardımcı olabilirim?`, 
          sender: "bot" 
        }
      ]);
    }
    // Sayfadan çıkarken konuşmayı durdur (Temizlik)
    return () => {
        window.speechSynthesis.cancel();
    };
  }, []);

  // Mesaj gelince kaydır
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- 1. METNİ SESLİ OKUMA (Text-to-Speech) ---
  const speakText = (text) => {
    // Önceki konuşmayı durdur
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR'; // Türkçe konuş
    utterance.rate = 1.0; // Hız (0.1 - 10)
    utterance.pitch = 1.0; // Ses tonu

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  // --- 2. SESİ YAZIYA ÇEVİRME (Speech-to-Text) ---
  const handleVoiceInput = () => {
    // Eğer zaten konuşuyorsa, konuşmayı durdur
    if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
    }

    // Tarayıcı desteği kontrolü
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Tarayıcınız sesli asistanı desteklemiyor. Lütfen Chrome kullanın.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'tr-TR'; // Türkçe dinle
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript); // Yazıyı kutuya koy
        handleSend(null, transcript); // Otomatik gönder
    };

    recognition.onerror = (event) => {
        console.error("Ses hatası:", event.error);
        setIsListening(false);
    };

    recognition.onend = () => setIsListening(false);

    recognition.start();
  };

  // --- MESAJ GÖNDERME ---
  // manualText parametresi: Sesli komut gelince direkt göndermek için
  const handleSend = async (e, manualText = null) => {
    if (e) e.preventDefault();

    const textToSend = manualText || input;
    if (!textToSend.trim() || loading) return;

    setInput(""); 
    setMessages(prev => [...prev, { id: Date.now(), text: textToSend, sender: "user" }]);
    setLoading(true);

    // Kullanıcı konuşurken yapay zeka susmalı
    window.speechSynthesis.cancel();

    try {
      const res = await axios.post('http://localhost:5000/api/chat', { 
        message: textToSend,
        userName: userName
      });

      const botReply = res.data.reply;
      
      // Cevabı ekrana bas
      setMessages(prev => [...prev, { id: Date.now()+1, text: botReply, sender: "bot" }]);
      
      // --- CEVABI SESLİ OKU ---
      speakText(botReply);

    } catch (error) {
      console.error("Hata:", error);
      const errorMsg = "Bağlantı hatası oluştu.";
      setMessages(prev => [...prev, { id: Date.now()+1, text: errorMsg, sender: "bot" }]);
      speakText(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-24 h-[calc(100vh-140px)] flex flex-col">
       
       {/* HEADER */}
       <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-3xl shadow-lg text-white shrink-0 relative overflow-hidden">
          <div className="relative z-10 flex items-center justify-between">
             <div className="flex items-center">
                <Bot className="w-8 h-8 mr-3 animate-bounce" />
                <div>
                    <h2 className="text-xl font-black">AI Sağlık Asistanı</h2>
                    <p className="text-sm opacity-90">Merhaba {userName} Bey, sizi dinliyorum.</p>
                </div>
             </div>
             {/* Konuşuyor İkonu */}
             {isSpeaking && <Volume2 className="w-6 h-6 animate-pulse text-yellow-300" />}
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

          {/* INPUT ALANI */}
          <form onSubmit={handleSend} className="absolute bottom-4 left-4 right-4 flex gap-2 bg-white dark:bg-gray-800 pt-2 items-center">
             
             {/* --- MİKROFON BUTONU --- */}
             <button
                type="button"
                onClick={handleVoiceInput}
                className={`p-3 rounded-xl transition-all duration-300 ${
                    isListening 
                    ? 'bg-red-500 text-white animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.7)]' // Dinlerken kırmızı
                    : isSpeaking 
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600' // Konuşurken sarı (Durdurma butonu olur)
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600' // Normal
                }`}
                title={isSpeaking ? "Konuşmayı Durdur" : "Sesli Söyle"}
             >
                {isListening ? <MicOff className="w-5 h-5" /> : isSpeaking ? <StopCircle className="w-5 h-5"/> : <Mic className="w-5 h-5" />}
             </button>

             <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? "Dinliyorum..." : "Yazın veya konuşun..."}
                disabled={loading}
                className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50" 
             />
             
             <button 
                type="submit" 
                disabled={loading || (!input.trim() && !isListening)}
                className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
             >
                <Send className="w-5 h-5" />
             </button>
          </form>

       </div>
    </div>
  );
}