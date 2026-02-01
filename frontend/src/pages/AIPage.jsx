import React from 'react';
import { MessageSquare, Send, Bot } from 'lucide-react';

export default function AiPage() {
  return (
    <div className="space-y-6 animate-fadeIn pb-24 h-[calc(100vh-140px)] flex flex-col">
       <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 rounded-3xl shadow-lg text-white">
          <div className="flex items-center">
             <Bot className="w-8 h-8 mr-3 animate-bounce" />
             <div>
                <h2 className="text-xl font-black">AI Sağlık Asistanı</h2>
                <p className="text-sm opacity-90">7/24 Sorularını yanıtlamaya hazır.</p>
             </div>
          </div>
       </div>

       {/* Chat Alanı (Görsel Temsili) */}
       <div className="flex-1 bg-white dark:bg-gray-800 rounded-3xl p-4 shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden relative">
          <div className="space-y-4">
             <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-2xl rounded-tl-none max-w-[80%] text-sm text-gray-700 dark:text-gray-200">
                   Merhaba! Ben senin yapay zeka asistanınım. Bugün nasıl hissediyorsun? 🤖
                </div>
             </div>
             <div className="flex justify-end">
                <div className="bg-purple-600 text-white p-3 rounded-2xl rounded-tr-none max-w-[80%] text-sm">
                   Biraz başım ağrıyor, ne yapabilirim?
                </div>
             </div>
          </div>

          {/* Mesaj Yazma Yeri */}
          <div className="absolute bottom-4 left-4 right-4 flex gap-2">
             <input type="text" placeholder="Bir şeyler yaz..." className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
             <button className="bg-purple-600 text-white p-3 rounded-xl hover:bg-purple-700">
                <Send className="w-5 h-5" />
             </button>
          </div>
       </div>
    </div>
  );
}