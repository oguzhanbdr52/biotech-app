import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { CheckCircle, AlertCircle, ChevronRight, Activity, AlertTriangle, MapPin } from 'lucide-react'; 

export default function SurveyPage({ onSave }) {
  const navigate = useNavigate(); 

  const [surveyStep, setSurveyStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(false);

  const surveyQuestions = [
    { 
      id: 1, 
      question: "Yaş aralığınız nedir?", 
      options: ["18-30", "31-40", "41-50", "51 ve üzeri"], 
      risk: [0, 1, 3, 5] 
    },
    { 
      id: 2, 
      question: "Ailenizde (anne, kız kardeş, teyze) meme kanseri öyküsü var mı?", 
      options: ["Hayır, yok", "Evet, uzak akraba", "Evet, 1. derece akraba", "Birden fazla 1. derece akraba"], 
      risk: [0, 2, 5, 8] 
    },
    { 
      id: 3, 
      question: "Kendi kendinize yaptığınız muayenede elinize kitle veya sertlik geliyor mu?", 
      options: ["Hayır", "Emin değilim", "Evet, bazen", "Evet, belirgin bir kitle var"], 
      risk: [0, 2, 5, 10] 
    },
    { 
      id: 4, 
      question: "Daha önce meme biyopsisi yaptırdınız mı?", 
      options: ["Hayır", "Evet, temiz çıktı", "Evet, riskli hücre görüldü"], 
      risk: [0, 2, 6] 
    },
    { 
      id: 5, 
      question: "İlk adet görme yaşınız nedir?", 
      options: ["12 yaş ve sonrası", "12 yaşından önce"], 
      risk: [0, 2] 
    },
    { 
      id: 6, 
      question: "Hiç doğum yaptınız mı? (İlk doğum yaşı)", 
      options: ["30 yaşından önce", "30 yaşından sonra", "Hiç doğum yapmadım"], 
      risk: [0, 2, 3] 
    },
    { 
      id: 7, 
      question: "Menopoz durumunuz nedir?", 
      options: ["Menopozda değilim", "55 yaşından önce girdim", "55 yaşından sonra girdim"], 
      risk: [0, 1, 3] 
    },
    { 
      id: 8, 
      question: "Sigara veya alkol tüketiminiz nasıl?", 
      options: ["Kullanmıyorum", "Nadiren / Sosyal içici", "Düzenli kullanıyorum"], 
      risk: [0, 2, 4] 
    },
    { 
      id: 9, 
      question: "Hormon replasman tedavisi (HRT) gördünüz mü?", 
      options: ["Hayır", "Kısa süre", "5 yıldan uzun süre"], 
      risk: [0, 2, 5] 
    },
    { 
      id: 10, 
      question: "Meme cildinde kızarıklık, çekilme veya portakal kabuğu görünümü var mı?", 
      options: ["Hayır", "Hafif değişiklikler var", "Evet, belirgin"], 
      risk: [0, 5, 10] 
    }
  ];

  const handleAnswer = (idx) => {
    const q = surveyQuestions[surveyStep];
    const newAns = { ...answers, [q.id]: q.risk[idx] };
    setAnswers(newAns);
    
    if (surveyStep < surveyQuestions.length - 1) {
      setSurveyStep(surveyStep + 1);
    } else {
      setLoading(true);
      setTimeout(() => {
          const totalScore = Object.values(newAns).reduce((a, b) => a + b, 0);
          const maxPossibleScore = 56; 
          const percentage = Math.min(100, Math.round((totalScore / maxPossibleScore) * 100));

          let level = 'düşük';
          if (percentage > 30) level = 'orta';
          if (percentage > 60) level = 'yüksek';

          const result = {
            riskScore: percentage,
            riskLevel: level,
            answers: newAns
          };

          setResultData(result);
          setLoading(false);
          setShowResult(true);
      }, 2000);
    }
  };

  // SADECE KAYDET VE ÇIK (Dashboard'a gider)
  const handleComplete = () => {
    if (onSave && resultData) {
      onSave(resultData, '/dashboard'); 
    }
  };

  // --- 1. DÜZELTİLEN KISIM: KAYDET VE DOKTORLARA GİT ---
  const handleFindDoctor = () => {
    if (onSave && resultData) {
      onSave(resultData, '/doctors'); 
    }
  };

  const DisclaimerBox = () => (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-r-xl shadow-sm flex items-start gap-4">
        <div className="bg-yellow-100 p-2 rounded-full shrink-0">
            <AlertTriangle className="w-6 h-6 text-yellow-600" />
        </div>
        <div>
            <h3 className="font-bold text-yellow-800 text-lg mb-1">Yasal Uyarı</h3>
            <p className="text-yellow-700 font-medium leading-snug">
                Bu uygulama tıbbi bir tanı veya teşhis aracı <strong>değildir.</strong> 
                Sonuçlar sadece istatistiksel verilere dayanır. 
                Kesin teşhis için lütfen doktorunuza başvurun.
            </p>
        </div>
    </div>
  );

  if (showResult && resultData) {
    return (
      <div className="space-y-6 animate-fadeIn pb-24">
        
        <DisclaimerBox />

        <div className={`rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden ${resultData.riskLevel === 'yüksek' ? 'bg-gradient-to-br from-red-500 to-orange-600' : (resultData.riskLevel === 'orta' ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gradient-to-br from-emerald-400 to-green-600')}`}>
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-10 -mt-10 blur-xl"></div>
            
            <div className="relative z-10 text-center">
                {resultData.riskLevel === 'yüksek' ? <AlertCircle className="w-20 h-20 mx-auto mb-4 animate-bounce" /> : <CheckCircle className="w-20 h-20 mx-auto mb-4 animate-pulse" />}
                
                <h2 className="text-3xl font-black tracking-tight">Analiz Tamamlandı</h2>
                <div className="mt-4 bg-white/20 p-6 rounded-2xl backdrop-blur-sm border border-white/30">
                    <p className="text-sm font-bold opacity-90 uppercase tracking-widest mb-1">RİSK SEVİYESİ</p>
                    <p className="text-4xl font-black">{resultData.riskLevel.toUpperCase()}</p>
                </div>

                <div className="mt-6 flex justify-center items-end space-x-2">
                    <span className="text-6xl font-black">%{resultData.riskScore}</span>
                    <span className="text-lg font-bold opacity-80 mb-2">Puan</span>
                </div>

                <p className="mt-4 text-sm opacity-90 font-medium px-4">
                    {resultData.riskLevel === 'yüksek' 
                        ? "Verileriniz bazı risk faktörlerine işaret ediyor. Doktor kontrolü önerilir." 
                        : "Verileriniz normal aralıkta görünüyor. Düzenli kontrollerinizi aksatmayın."}
                </p>
            </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full">
            <button onClick={handleComplete} className="flex-1 bg-white border-2 border-purple-100 text-purple-600 py-4 rounded-xl font-black text-lg shadow-lg hover:bg-purple-50 transition-all flex items-center justify-center group">
                <Activity className="mr-2 w-6 h-6" />
                Kaydet ve Çık
                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* --- 2. DÜZELTİLEN KISIM: Butonun onClick olayı güncellendi --- */}
            <button 
                type="button"
                onClick={handleFindDoctor} 
                className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white font-black py-4 rounded-xl shadow-lg shadow-red-500/30 transform hover:scale-[1.02] transition-all text-lg"
            >
                <MapPin className="w-6 h-6 animate-bounce" />
                En Yakın Uzmanı Bul
            </button>
        </div>

      </div>
    );
  }

  return (
    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl animate-fadeIn relative overflow-hidden min-h-[500px] flex flex-col">
       
       {loading ? (
           <div className="flex-1 flex flex-col items-center justify-center text-center">
               <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
               <h3 className="text-xl font-bold text-gray-700 animate-pulse">Risk Yüzdeniz Hesaplanıyor...</h3>
           </div>
       ) : (
           <>
               <DisclaimerBox />

               <div className="relative w-full h-3 bg-gray-100 rounded-full mb-6 overflow-hidden">
                   <div 
                     className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500 ease-out rounded-full"
                     style={{ width: `${((surveyStep + 1) / surveyQuestions.length) * 100}%` }}
                   ></div>
               </div>

               <div className="mb-4 flex justify-between items-end">
                  <span className="text-4xl font-black text-purple-600 opacity-20">{surveyStep + 1}<span className="text-2xl">/{surveyQuestions.length}</span></span>
                  <span className="text-xs font-bold text-gray-500 bg-gray-100 px-3 py-1 rounded-full">Soru {surveyStep + 1}</span>
               </div>
               
               <h2 className="text-2xl font-black text-gray-800 mb-6 leading-snug min-h-[64px]">{surveyQuestions[surveyStep].question}</h2>
               
               <div className="space-y-3 flex-1">
                 {surveyQuestions[surveyStep].options.map((opt, i) => (
                   <button 
                     key={i} 
                     onClick={() => handleAnswer(i)} 
                     className="w-full text-left p-5 rounded-2xl border-2 border-gray-100 hover:border-purple-500 hover:bg-purple-50 hover:shadow-md transition-all font-bold text-gray-600 hover:text-purple-700 flex items-center justify-between group"
                   >
                       {opt}
                       <div className="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-purple-500 group-hover:bg-purple-500 transition-colors"></div>
                   </button>
                 ))}
               </div>
           </>
       )}
    </div>
  );
}