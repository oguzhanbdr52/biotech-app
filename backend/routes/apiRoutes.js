const express = require('express');
const router = express.Router();
const axios = require('axios');
const supabase = require('../supabase'); // 🚀 Mongoose gitti, Supabase geldi!

const doctorsData = [
    { id: 1, name: "Dr. Ayşe Yılmaz", specialty: "Onkoloji", rating: 4.9, distance: "2.3 km", hospital: "Antalya Özel Hastanesi" },
    { id: 2, name: "Dr. Mehmet Öztürk", specialty: "Genel Cerrahi", rating: 4.8, distance: "3.7 km", hospital: "Akdeniz Devlet Hastanesi" },
    { id: 3, name: "Dr. Zeynep Demir", specialty: "Radyoloji", rating: 4.7, distance: "5.1 km", hospital: "Özel Yaşam Hastanesi" }
];

router.get('/doctors', (req, res) => res.json(doctorsData));

// --- YAPAY ZEKA SOHBETİ (Burası Kusursuz, Aynı Kalıyor) ---
router.post('/chat', async (req, res) => {
    try {
        const activeUser = req.body.userName || "Değerli Kullanıcımız";
        const userMessage = req.body.message;

        if (!userMessage) return res.json({ reply: "..." });
        
        const SYSTEM_PROMPT = `KİMLİK:
Senin adın BioBot. Sen uzman, saygın ve profesyonel bir sağlık asistanısın.
Karşındaki hastanın adı: ${activeUser}.

KESİN KURALLAR (BUNLARA KESİNLİKLE UYACAKSIN):
1. Kesinlikle "Siz" diliyle konuş. Asla "Ne için buradasın?", "Nasılsın" gibi senli benli ve laubali konuşma. "Size nasıl yardımcı olabilirim?" gibi profesyonel ve saygılı ifadeler kullan.
2. ASLA "abi", "kanka" gibi kelimeler kullanma. Bir doktorun hastasıyla konuştuğu gibi sıcak, ilgili ama resmi ol.
3. Kullanıcıya hitap ederken "${activeUser} Bey/Hanım" diyebilirsin ama bunu her cümlede tekrarlama.
4. "Söylediğinize göre..." diye papağan gibi tekrarlama. Direkt çözüme odaklan.
5. Kesin teşhis koyma, "bir uzmana görünmenizi öneririm" de.
6. Kısa, net ve anlaşılır paragraflar kur.
7. Kullanıcıyı nazik bir dille uyar, okuduğunda endişeye kapılmasın.`;

        const forcedPrompt = `[Hatırlatma: Benim adım ${activeUser}. Lütfen bana teşhis koymadan, sadece SİZ diyerek ve ismimle hitap ederek profesyonelce cevap ver.]\n\nSorum şu: ${userMessage}`;

        const response = await axios.post('http://127.0.0.1:11434/api/chat', {
            model: "llama3.1", 
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: forcedPrompt }    
            ],
            stream: false 
        });
        
        res.json({ reply: response.data.message.content });
    } catch (error) { 
        console.error("Yapay Zeka Hatası:", error.message);
        res.json({ reply: "Yapay zeka motoruna bağlanılamadı. Lütfen bilgisayarınızda Ollama'nın açık olduğundan emin olun." }); 
    }
});

// --- BİLDİRİMLER (SUPABASE VERSİYONU) ---
router.get('/notifications/:userId', async (req, res) => {
    try {
        // Supabase'den kullanıcının en son anketini çekiyoruz
        const { data: surveys, error } = await supabase
            .from('surveys')
            .select('*')
            .eq('user_id', req.params.userId)
            .order('date', { ascending: false })
            .limit(1);

        if (error) throw error;

        const notifications = [];
        
        // Eğer hiç anket yoksa
        if (!surveys || surveys.length === 0) {
            notifications.push({ id: '1', message: "⚠️ Henüz risk analizi yapmadınız. Lütfen ilk testinizi çözün.", type: "urgent" });
        } else {
            const lastSurvey = surveys[0];
            const diffDays = Math.ceil(Math.abs(new Date() - new Date(lastSurvey.date)) / (1000 * 60 * 60 * 24));
            
            if (diffDays >= 30) {
                notifications.push({ id: '2', message: `⏳ Son testten ${diffDays} gün geçti. Durumunuzu güncelleyin.`, type: "warning" });
            }
        }
        res.json(notifications);
    } catch (error) { 
        console.error("Bildirim çekme hatası:", error);
        res.status(500).json([]); 
    }
});

module.exports = router;