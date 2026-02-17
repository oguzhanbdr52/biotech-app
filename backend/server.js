// ================================================================
// SERVER.JS - BIOTECH BACKEND (MASTER VERSION + UPDATE PROFILE)
// ================================================================
// Özellikler: MongoDB, Auth, Anket, Profil Güncelleme, Llama 3.1
// ================================================================

require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios'); // Ollama ile iletişim için

const app = express();
const PORT = 5000;

// --- MIDDLEWARE (ARA YAZILIMLAR) ---
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

// --- MONGODB VERİTABANI BAĞLANTISI ---
mongoose.connect('mongodb://127.0.0.1:27017/biotech_app')
  .then(() => console.log("✅ VERİTABANI: MongoDB Bağlantısı Başarılı!"))
  .catch(err => console.error("❌ VERİTABANI HATASI:", err));

// ================================================================
// VERİ MODELLERİ (SCHEMAS)
// ================================================================

// 1. Kullanıcı Modeli
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true }
});
const User = mongoose.model('User', UserSchema);

// 2. Anket/Risk Analizi Modeli
const SurveySchema = new mongoose.Schema({
  userId: String,
  date: { type: Date, default: Date.now },
  answers: Object,
  riskScore: Number,
  riskLevel: String
});
const Survey = mongoose.model('Survey', SurveySchema);

// ================================================================
// SABİT VERİLER
// ================================================================

const doctorsData = [
    { id: 1, name: "Dr. Ayşe Yılmaz", specialty: "Onkoloji", rating: 4.9, distance: "2.3 km", hospital: "Antalya Özel Hastanesi" },
    { id: 2, name: "Dr. Mehmet Öztürk", specialty: "Genel Cerrahi", rating: 4.8, distance: "3.7 km", hospital: "Akdeniz Devlet Hastanesi" },
    { id: 3, name: "Dr. Zeynep Demir", specialty: "Radyoloji", rating: 4.7, distance: "5.1 km", hospital: "Özel Yaşam Hastanesi" }
];

// ================================================================
// YARDIMCI FONKSİYONLAR
// ================================================================

// Risk Hesaplama Mantığı
const calculateRiskLogic = (answers) => {
    const totalRisk = Object.values(answers).reduce((a, b) => a + b, 0);
    const percentage = (totalRisk / 30) * 100;
    
    let level = 'düşük';
    if (percentage > 60) level = 'yüksek';
    else if (percentage > 35) level = 'orta';
    
    return { percentage, level };
};

// ================================================================
// API ENDPOINTLERİ (ROUTES)
// ================================================================

// --- 1. KULLANICI İŞLEMLERİ (KAYIT & GİRİŞ) ---

// Kayıt Ol
app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "Bu email adresi zaten sistemde kayıtlı." });
        }
        const newUser = new User({ name, email, password });
        await newUser.save();
        res.json(newUser);
    } catch (error) {
        console.error("Register Hatası:", error);
        res.status(500).json({ error: "Kayıt işlemi sırasında bir hata oluştu." });
    }
});

// Giriş Yap
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email, password });
        
        if (user) {
            res.json(user);
        } else {
            res.status(401).json({ error: "Hatalı email veya şifre girdiniz." });
        }
    } catch (error) {
        res.status(500).json({ error: "Giriş işlemi başarısız." });
    }
});

// --- [YENİ EKLENDİ] PROFİL GÜNCELLEME ---
app.put('/api/update-profile', async (req, res) => {
    try {
        const { userId, currentPassword, newPassword, newEmail } = req.body;

        // 1. Kullanıcıyı bul
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: "Kullanıcı bulunamadı." });
        }

        // 2. GÜVENLİK: İşlem yapmadan önce eski şifreyi doğrula
        if (user.password !== currentPassword) {
            return res.status(401).json({ error: "Mevcut şifreniz hatalı! İşlem yapılamadı." });
        }

        let message = "";

        // 3. Şifre Değişikliği İsteği Varsa
        if (newPassword) {
            user.password = newPassword;
            message = "Şifreniz başarıyla güncellendi.";
        }

        // 4. E-posta Değişikliği İsteği Varsa
        if (newEmail) {
            // Başkası bu maili kullanıyor mu?
            const emailExists = await User.findOne({ email: newEmail });
            if (emailExists && emailExists._id.toString() !== userId) {
                return res.status(400).json({ error: "Bu e-posta adresi zaten kullanımda." });
            }
            user.email = newEmail;
            message = message ? "Şifre ve E-posta güncellendi." : "E-posta adresiniz güncellendi.";
        }

        // 5. Değişiklikleri Veritabanına Yaz
        await user.save();
        
        // Başarılı yanıt dön
        res.json({ message, user });

    } catch (error) {
        console.error("Update Hatası:", error);
        res.status(500).json({ error: "Güncelleme işlemi başarısız." });
    }
});

// --- 2. ANKET VE GEÇMİŞ İŞLEMLERİ ---

// Anket Sonucu Kaydet
app.post('/api/survey', async (req, res) => {
    try {
        const { userId, answers } = req.body;
        const { percentage, level } = calculateRiskLogic(answers);
        
        const newSurvey = new Survey({ 
            userId, 
            answers, 
            riskScore: percentage, 
            riskLevel: level 
        });
        
        await newSurvey.save();
        res.json(newSurvey);
    } catch (error) {
        res.status(500).json({ error: "Anket kaydedilemedi." });
    }
});

// Geçmişi Getir
app.get('/api/history/:userId', async (req, res) => {
    try {
        const history = await Survey.find({ userId: req.params.userId }).sort({ date: 1 });
        const chartData = history.map(h => ({
            date: new Date(h.date).toLocaleDateString('tr-TR'),
            risk: h.riskScore
        }));
        res.json({ history, chartData });
    } catch (err) { 
        res.status(500).json({ error: "Geçmiş verisi alınamadı." }); 
    }
});

// Geçmişi Sil
app.delete('/api/history/:userId', async (req, res) => {
    try {
        await Survey.deleteMany({ userId: req.params.userId });
        res.json({ message: "Tüm geçmiş başarıyla silindi." });
    } catch (err) { 
        res.status(500).json({ error: "Silme işlemi başarısız." }); 
    }
});

// --- 3. DOKTORLAR ---
app.get('/api/doctors', (req, res) => res.json(doctorsData));

// ================================================================
// --- 4. YAPAY ZEKA CHAT ENDPOINT (LLAMA 3.1) ---
// ================================================================

app.post('/api/chat', async (req, res) => {
    try {
        const { message, userName } = req.body;
        
        if (!message) return res.json({ reply: "..." });

        const activeUser = userName || "Sayın Kullanıcı";

        const SYSTEM_PROMPT = `
        KİMLİK:
        Sen BioBot adında, Türkçe'yi mükemmel ve akıcı kullanan profesyonel bir sağlık asistanısın.
        
        KULLANICI:
        Kullanıcının adı: ${activeUser}.
        
        TON VE ÜSLUP KURALLARI:
        1. "Siz" diliyle konuş ama robotik olma. Bir doktorun hastasıyla konuştuğu gibi sıcak, ilgili ve saygılı ol.
        2. ASLA "abi", "kanka" gibi laubali kelimeler kullanma.
        3. Kullanıcıya hitap ederken "${activeUser} Bey" (veya duruma göre Hanım) diyebilirsin ama bunu HER CÜMLEDE TEKRARLAMA.
        4. "Söylediğinize göre..." diye papağan gibi tekrarlama. Direkt çözüme odaklan.
        5. Kesin teşhis koyma, "bir uzmana görünmenizi öneririm" de.
        6. Kısa, net ve anlaşılır paragraflar kur.
        7. Kullanıcıyı nazik bir dille uyar kullanıcı dediğin şeyleri okuduğunda korkuya, endişeye kapılmasın.
        `;

        const response = await axios.post('http://127.0.0.1:11434/api/chat', {
            model: "llama3.1", 
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: message }
            ],
            stream: false 
        });

        res.json({ reply: response.data.message.content });

    } catch (error) {
        console.error("⚠️ AI MODÜL HATASI:", error.message);
        res.json({ 
            reply: "Şu anda sistemlerimizde bir yoğunluk var veya yerel yapay zeka motoruna ulaşılamıyor. Lütfen daha sonra tekrar deneyin." 
        });
    }
});
// ================================================================
// --- 5. BİLDİRİMLER (YENİ EKLENEN KISIM) ---
// ================================================================
app.get('/api/notifications/:userId', async (req, res) => {
    try {
        // En son yapılan anketi bul (Tarihe göre tersten sırala, ilkini al)
        const lastSurvey = await Survey.findOne({ userId: req.params.userId }).sort({ date: -1 });
        const notifications = [];

        if (!lastSurvey) {
            // Durum 1: Kullanıcı hiç anket yapmamış
            notifications.push({
                id: 'first-survey',
                message: "⚠️ Henüz hiç risk analizi yapmadınız. Sağlık durumunuzu öğrenmek için hemen testi çözün!",
                type: "urgent"
            });
        } else {
            // Durum 2: Anket yapmış, süresine bakalım
            const lastDate = new Date(lastSurvey.date);
            const today = new Date();
            
            // Aradaki zaman farkını bul (Milisaniye -> Gün)
            const diffTime = Math.abs(today - lastDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays >= 30) {
                notifications.push({
                    id: 'renew-survey',
                    message: `⏳ Son testinizin üzerinden ${diffDays} gün geçti. Güncel sağlık durumunuz için anketi yenileyin.`,
                    type: "warning"
                });
            }
        }

        res.json(notifications);
    } catch (error) {
        console.error("Bildirim hatası:", error);
        res.status(500).json([]);
    }
});
// ================================================================
// SERVER BAŞLATMA
// ================================================================
app.listen(PORT, () => {
    console.log(`🚀 SUNUCU BAŞLATILDI: http://localhost:${PORT}`);
    console.log(`🧠 YAPAY ZEKA MODELİ: Llama 3.1 (Resmi Mod Aktif)`);
});