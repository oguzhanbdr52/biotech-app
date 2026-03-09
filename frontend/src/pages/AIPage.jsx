import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Send, Bot, Mic, MicOff, Volume2, StopCircle } from 'lucide-react';

export default function AiPage({ userData, messages, setMessages }) {
  
  const userName = userData?.name ? userData.name.split(' ')[0] : 'Misafir';
  
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false); 
  const [isSpeaking, setIsSpeaking] = useState(false);   
  
  const endRef = useRef(null);
  const utteranceRef = useRef(null); 

  const suggestedQuestions = [
    "Kendi kendine muayene nasıl yapılır?",
    "Riskimi nasıl düşürebilirim?",
    "Hangi besinler koruyucudur?",
    "Mamografi ne sıklıkla çekilmeli?"
  ];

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
    return () => window.speechSynthesis.cancel();
  }, [messages.length, setMessages, userName]); 

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) {
        console.error("Tarayıcı sesli okumayı desteklemiyor.");
        return;
    }

    window.speechSynthesis.cancel(); 
    
    const utterance = new SpeechSynthesisUtterance(text);
    utteranceRef.current = utterance; 

    utterance.lang = 'tr-TR'; 
    utterance.rate = 1.0; 
    
    const voices = window.speechSynthesis.getVoices();
    const turkishVoice = voices.find(voice => voice.lang.includes('tr'));
    if (turkishVoice) utterance.voice = turkishVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e) => {
        console.error('Sesli okuma hatası:', e);
        setIsSpeaking(false);
    };

    setTimeout(() => {
        window.speechSynthesis.speak(utterance);
    }, 100);
  };

  const fetchBotResponse = async (userMessage) => {
    try {
      // 🚀 DÜZELTİLEN KISIM: Eski '/api/chat' yerine artık bulut sunucumuzun tam adresini yazdık!
      const res = await axios.post('https://biotech-app.onrender.com/api/chat', { 
        message: userMessage,
        userName: userName
      });
      return res.data.reply;
    } catch (error) {
      console.error('API Hatası:', error);
      return `Hata Raporu: ${error.message} \n\n(Eğer Network Error diyorsa IP'ye gidemiyor, timeout diyorsa Llama yavaş cevap veriyor demektir.)`;
    }
  };

  const sendMessage = async (text, isVoice = false) => {
    if (!text.trim() || loading) return;
    setLoading(true);
    window.speechSynthesis.cancel(); 

    setMessages(prev => [...prev, { id: Date.now(), text: text, sender: "user" }]);

    const botReply = await fetchBotResponse(text);
    setMessages(prev => [...prev, { id: Date.now() + 1, text: botReply, sender: "bot" }]);
    setLoading(false);

    if (isVoice) {
      speakText(botReply);
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    const userText = input;
    setInput(""); 
    sendMessage(userText, false); 
  };

  const handleChipClick = (text) => {
    sendMessage(text, false); 
  };

  const handleVoiceInput = () => {
    if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Tarayıcınız ses tanıma özelliğini desteklemiyor.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'tr-TR'; 
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript;
        sendMessage(transcript, true); 
    };

    recognition.onerror = (event) => {
        console.error('Ses tanıma hatası:', event.error);
        setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-24 h-[calc(100vh-140px)] flex flex-col">
       
       <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-3xl shadow-lg text-white shrink-0 relative overflow-hidden">
          <div className="relative z-10 flex items-center justify-between">
             <div className="flex items-center">
                <Bot className="w-8 h-8 mr-3 animate-bounce" />
                <div>
                    <h2 className="text-xl font-black">AI Sağlık Asistanı</h2>
                    <p className="text-sm opacity-90">Merhaba {userName} Bey, sizi dinliyorum.</p>
                </div>
             </div>
             {isSpeaking && <Volume2 className="w-6 h-6 animate-pulse text-yellow-300" />}
          </div>
       </div>

       <div className="flex-1 bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden relative flex flex-col">
          
          <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-32"> 
             {messages.map((m) => (
                <div key={m.id} className="space-y-3">
                    <div className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                          max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm
                          ${m.sender === 'user' 
                            ? 'bg-purple-600 text-white rounded-tr-none' 
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-tl-none'}
                        `}>
                          {m.text}
                        </div>
                    </div>
                </div>
             ))}

             {loading && (
                <div className="flex justify-start">
                   <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-2xl rounded-tl-none text-xs text-gray-500 flex items-center gap-2 shadow-sm">
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.15s'}}></div>
                      <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '0.3s'}}></div>
                   </div>
                </div>
             )}
             <div ref={endRef} />
          </div>

          {/* Hızlı Sorular (Chips) */}
          {messages.length === 1 && (
            <div 
              className="absolute bottom-[84px] left-0 w-full px-4 flex gap-3 overflow-x-auto animate-fadeIn z-10 pb-3 pt-2 [&::-webkit-scrollbar]:hidden"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none', WebkitOverflowScrolling: 'touch' }} 
            >
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => handleChipClick(q)}
                  disabled={loading}
                  className="whitespace-nowrap flex-shrink-0 text-[13px] font-bold px-5 py-2.5 
                              bg-white dark:bg-gray-700 text-purple-700 dark:text-gray-100 
                              border border-gray-200 dark:border-gray-600 rounded-full 
                              hover:bg-purple-50 dark:hover:bg-gray-600 hover:border-purple-300 dark:hover:border-purple-500
                              transition-all shadow-md flex items-center group disabled:opacity-50"
                >
                  <span className="mr-2 text-base opacity-90 group-hover:scale-110 transition-transform">💡</span> {q}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleTextSubmit} className="absolute bottom-4 left-4 right-4 flex gap-2 bg-white dark:bg-gray-800 items-center z-20">
             <button
                type="button"
                onClick={handleVoiceInput}
                disabled={loading}
                className={`p-3 rounded-xl transition-all duration-300 disabled:opacity-50 shadow-sm ${
                    isListening 
                    ? 'bg-red-500 text-white animate-pulse' 
                    : isSpeaking 
                        ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200'
                }`}
             >
                {isListening ? <MicOff className="w-5 h-5" /> : isSpeaking ? <StopCircle className="w-5 h-5"/> : <Mic className="w-5 h-5" />}
             </button>

             <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? "Dinliyorum..." : "Yazın veya konuşun..."}
                disabled={loading}
                className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 shadow-inner" 
             />
             
             <button 
                type="submit" 
                disabled={loading || !input.trim()}
                className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700 transition-colors disabled:opacity-50 shadow-md"
             >
                <Send className="w-5 h-5" />
             </button>
          </form>

       </div>
    </div>
  );
}