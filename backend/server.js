// server.js (Gemini Entegre Edilmiş Versiyon)
require('dotenv').config(); // .env dosyasını okumak için
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const { GoogleGenerativeAI } = require('@google/generative-ai'); // Google AI kütüphanesi

const app = express();

// Tüm cihazlardan erişime izin ver
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

// --- GEMINI AI AYARLARI ---
// NOT: Eğer .env dosyası yapamadıysan process.env.GEMINI_API_KEY yerine tırnak içinde keyini yaz.
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const SYSTEM_INSTRUCTION = `
Sen BioTech adında bir sağlık uygulamasının yapay zeka asistanısın. İsmin BioBot.
Görevin: Kullanıcılara meme kanseri, sağlıklı yaşam, erken teşhis ve doktor randevuları hakkında yardımcı olmak.
Tonun: Empatik, kibar, profesyonel ve cesaretlendirici.
Kural 1: Asla kesin tıbbi teşhis koyma (Örn: "Kansersin" deme). Her zaman "Bir uzmana görünmenizi öneririm" gibi yönlendirmeler yap.
Kural 2: Sağlık dışındaki konulara (siyaset, futbol vb.) kibarca cevap verip konuyu sağlığa getir.
Kural 3: Cevapların çok uzun olmasın, okunabilir olsun.
`;

// --- MONGODB BAĞLANTISI ---
mongoose.connect('mongodb://127.0.0.1:27017/biotech_app')
  .then(() => console.log("✅ MongoDB Bağlandı!"))
  .catch(err => console.error("❌ MongoDB Bağlantı Hatası:", err));

// --- MODELLER ---
const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});
const User = mongoose.model('User', UserSchema);

const SurveySchema = new mongoose.Schema({
  userId: String,
  date: { type: Date, default: Date.now },
  answers: Object,
  riskScore: Number,
  riskLevel: String
});
const Survey = mongoose.model('Survey', SurveySchema);

// --- DOKTOR VERİSİ ---
const doctorsData = [
    { id: 1, name: "Dr. Ayşe Yılmaz", specialty: "Onkoloji", rating: 4.9, distance: "2.3 km", hospital: "Antalya Özel Hastanesi" },
    { id: 2, name: "Dr. Mehmet Öztürk", specialty: "Genel Cerrahi", rating: 4.8, distance: "3.7 km", hospital: "Akdeniz Devlet Hastanesi" },
    { id: 3, name: "Dr. Zeynep Demir", specialty: "Radyoloji", rating: 4.7, distance: "5.1 km", hospital: "Özel Yaşam Hastanesi" }
];

// --- YARDIMCI FONKSİYON ---
const calculateRiskLogic = (answers) => {
    const totalRisk = Object.values(answers).reduce((a, b) => a + b, 0);
    const percentage = (totalRisk / 30) * 100;
    let level = 'düşük';
    if (percentage > 60) level = 'yüksek';
    else if (percentage > 35) level = 'orta';
    return { percentage, level };
};

// --- API ENDPOINTLERİ ---

// KAYIT OL
app.post('/api/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: "Bu email zaten kullanımda." });

        const newUser = new User({ name, email, password });
        await newUser.save();
        res.json(newUser);
    } catch (error) {
        console.error("Kayıt Hatası:", error);
        res.status(500).json({ error: "Kayıt işlemi başarısız." });
    }
});

// GİRİŞ YAP
app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email, password });
        if (user) res.json(user);
        else res.status(401).json({ error: "Hatalı email veya şifre!" });
    } catch (error) {
        res.status(500).json({ error: "Giriş işlemi başarısız." });
    }
});

// ANKET GÖNDER
app.post('/api/survey', async (req, res) => {
    const { userId, answers } = req.body;
    const { percentage, level } = calculateRiskLogic(answers);
    const newSurvey = new Survey({ userId, answers, riskScore: percentage, riskLevel: level });
    await newSurvey.save();
    res.json(newSurvey);
});

// GEÇMİŞİ GETİR
app.get('/api/history/:userId', async (req, res) => {
    try {
        const history = await Survey.find({ userId: req.params.userId }).sort({ date: 1 });
        const chartData = history.map(h => ({
            date: new Date(h.date).toLocaleDateString('tr-TR'),
            risk: h.riskScore
        }));
        res.json({ history, chartData });
    } catch (err) { res.status(500).json({ error: "Veri hatası" }); }
});

// GEÇMİŞİ SİL
app.delete('/api/history/:userId', async (req, res) => {
    try {
        await Survey.deleteMany({ userId: req.params.userId });
        res.json({ message: "Silindi" });
    } catch (err) { res.status(500).json({ error: "Silinemedi" }); }
});

// DOKTORLAR
app.get('/api/doctors', (req, res) => res.json(doctorsData));

// --- YENİ CHAT ENDPOINT (GEMINI AI) ---
app.post('/api/chat', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.json({ reply: "..." });

        // Sohbeti başlatıyoruz
        const chat = model.startChat({
            history: [
                {
                    role: "user",
                    parts: [{ text: "Sen kimsin?" }],
                },
                {
                    role: "model",
                    parts: [{ text: SYSTEM_INSTRUCTION }], // Sisteme kim olduğunu hatırlatıyoruz
                },
            ],
        });

        // Gemini'ye mesajı gönder
        const result = await chat.sendMessage(message);
        const response = await result.response;
        const text = response.text();

        // Cevabı frontend'e yolla
        res.json({ reply: text });

    } catch (error) {
        console.error("AI Hatası:", error);
        // Hata olursa kullanıcıya kibar bir mesaj dön
        res.json({ reply: "Şu an bağlantıda küçük bir sorun var, ancak doktorunuza danışmanız her zaman en doğrusudur." });
    }
});

app.listen(5000, () => console.log('🚀 Server 5000 portunda çalışıyor...'));