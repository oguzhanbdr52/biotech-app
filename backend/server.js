// ================================================================
// SERVER.JS - BIOTECH BACKEND (MASTER VERSION + UPDATE PROFILE)
// ================================================================
// Özellikler: MongoDB, Auth, Anket, Profil Güncelleme, Llama 3.1, 2FA
// ================================================================

require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios'); 
const nodemailer = require('nodemailer'); 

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

// 1. Kullanıcı Modeli (2FA eklendi)
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  resetCode: { type: String, default: null },
  twoFactorEnabled: { type: Boolean, default: false }, // <-- 2FA Açık mı?
  twoFactorCode: { type: String, default: null }       // <-- 2FA Kodu buraya gelecek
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

// --- MAİL GÖNDERME MOTORU ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'biotech.proje@gmail.com', 
    pass: 'kdqujtkvfqlchscu' 
  }
});

// --- 1. KULLANICI İŞLEMLERİ (KAYIT, GİRİŞ VE 2FA) ---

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

// AKILLI GİRİŞ YAP (2FA KONTROLLÜ)
app.post('/api/login', async (req, res) => {
    try {
        // isTrustedDevice = Bu cihaz daha önce hatırlandı mı?
        const { email, password, isTrustedDevice } = req.body;
        const user = await User.findOne({ email, password });
        
        if (!user) {
            return res.status(401).json({ error: "Hatalı email veya şifre girdiniz." });
        }

        // --- 2FA KONTROLÜ ---
        // Eğer adamın 2FA'sı açıksa ve cihaz daha önce kaydedilmediyse:
        if (user.twoFactorEnabled && !isTrustedDevice) {
            // Güvenlik Kodu Üret ve Kaydet
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            user.twoFactorCode = code;
            await user.save();

            // Kodu Mail At
            const mailOptions = {
                from: 'biotech.proje@gmail.com',
                to: email,
                subject: 'BioTech - Güvenlik Kodu (2FA) 🛡️',
                html: `
                  <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
                    <h2 style="color: #059669;">BioTech 2 Adımlı Doğrulama</h2>
                    <p>Merhaba <b>${user.name}</b>,</p>
                    <p>Yeni bir cihazdan giriş yapmaya çalıştığınızı fark ettik. Güvenliğiniz için giriş kodunuz:</p>
                    <h3 style="background-color: #d1fae5; padding: 10px; text-align: center; letter-spacing: 5px; color: #047857; border-radius: 5px;">${code}</h3>
                    <p style="font-size: 12px; color: #6b7280;">Eğer bu girişi siz yapmadıysanız lütfen şifrenizi hemen değiştirin.</p>
                  </div>
                `
            };
            await transporter.sendMail(mailOptions);

            // 206 Kodu (Kısmi İçerik): "Şifre doğru ama 2FA kodu lazım" demek
            return res.status(206).json({ require2FA: true, message: "Güvenlik kodu e-postanıza gönderildi." });
        }

        // 2FA kapalıysa veya cihaz hatırlanmışsa DİREKT İÇERİ AL
        res.json(user);
    } catch (error) {
        console.error("Login hatası:", error);
        res.status(500).json({ error: "Giriş işlemi başarısız." });
    }
});

// --- 2FA KODUNU DOĞRULAMA ---
app.post('/api/verify-2fa', async (req, res) => {
    const { email, code } = req.body;
    try {
        const user = await User.findOne({ email, twoFactorCode: code });
        if (!user) {
            return res.status(400).json({ error: "Geçersiz veya süresi dolmuş kod." });
        }
        
        // Kod doğruysa temizle ve içeri al
        user.twoFactorCode = null;
        await user.save();
        res.json(user);
    } catch (error) {
        console.error("2FA doğrulama hatası:", error);
        res.status(500).json({ error: "Doğrulama sırasında bir hata oluştu." });
    }
});

// --- AYARLARDAN 2FA AÇ/KAPAT ---
app.put('/api/toggle-2fa', async (req, res) => {
    const { userId, isEnabled } = req.body;
    try {
        const user = await User.findById(userId);
        if(!user) return res.status(404).json({error: "Kullanıcı bulunamadı"});
        
        user.twoFactorEnabled = isEnabled;
        await user.save();
        
        res.json({ message: isEnabled ? "2 Adımlı Doğrulama açıldı 🛡️" : "2 Adımlı Doğrulama kapatıldı ⚠️", user });
    } catch(err) {
        console.error("Toggle 2FA hatası:", err);
        res.status(500).json({error: "Ayar değiştirilemedi."});
    }
});


// --- ŞİFRE SIFIRLAMA (Şifremi Unuttum) ---
// 1. Aşama: Şifre Sıfırlama Kodu Gönder
app.post('/api/forgot-password', async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
      return res.status(400).json({ error: 'Lütfen bir e-posta adresi girin.' });
  }

  try {
      const userExists = await User.findOne({ email });
      if (!userExists) {
          return res.status(404).json({ error: 'Sistemde bu e-posta adresine ait bir hesap bulunamadı.' });
      }

      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      userExists.resetCode = resetCode;
      await userExists.save();

      const mailOptions = {
        from: 'biotech.proje@gmail.com', 
        to: email, 
        subject: 'BioTech - Şifre Sıfırlama Kodu 🔐',
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f9fafb; border-radius: 10px;">
            <h2 style="color: #db2777;">BioTech Şifre Sıfırlama</h2>
            <p>Merhaba <b>${userExists.name}</b>,</p>
            <p>Şifrenizi sıfırlamak için aşağıdaki 6 haneli güvenlik kodunu kullanabilirsiniz:</p>
            <h3 style="background-color: #f3e8ff; padding: 10px; text-align: center; letter-spacing: 5px; color: #9333ea; border-radius: 5px;">${resetCode}</h3>
            <p style="font-size: 12px; color: #6b7280;">Eğer bu talebi siz yapmadıysanız lütfen bu maili dikkate almayın.</p>
          </div>
        `
      };

      await transporter.sendMail(mailOptions);
      res.status(200).json({ message: 'Şifre sıfırlama kodu e-postanıza gönderildi!' });
  } catch (error) {
      console.error("Mail gönderme hatası:", error);
      res.status(500).json({ error: 'Mail gönderilirken sunucuda bir hata oluştu.' });
  }
});

// 2. Aşama: YENİ ŞİFREYİ KAYDETME
app.post('/api/reset-password', async (req, res) => {
    const { email, code, newPassword } = req.body;
    try {
        const user = await User.findOne({ email, resetCode: code });
        if (!user) return res.status(400).json({ error: 'Girdiğiniz kod hatalı veya süresi dolmuş.' });

        user.password = newPassword;
        user.resetCode = null; 
        await user.save();

        res.status(200).json({ message: 'Şifreniz başarıyla değiştirildi! Giriş yapabilirsiniz.' });
    } catch (error) {
        console.error("Şifre sıfırlama hatası:", error);
        res.status(500).json({ error: 'Şifre sıfırlanırken bir hata oluştu.' });
    }
});


// --- PROFİL GÜNCELLEME ---
app.put('/api/update-profile', async (req, res) => {
    try {
        const { userId, currentPassword, newPassword, newEmail } = req.body;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı." });

        if (user.password !== currentPassword) {
            return res.status(401).json({ error: "Mevcut şifreniz hatalı! İşlem yapılamadı." });
        }

        let message = "";

        if (newPassword) {
            user.password = newPassword;
            message = "Şifreniz başarıyla güncellendi.";
        }

        if (newEmail) {
            const emailExists = await User.findOne({ email: newEmail });
            if (emailExists && emailExists._id.toString() !== userId) {
                return res.status(400).json({ error: "Bu e-posta adresi zaten kullanımda." });
            }
            user.email = newEmail;
            message = message ? "Şifre ve E-posta güncellendi." : "E-posta adresiniz güncellendi.";
        }

        await user.save();
        res.json({ message, user });

    } catch (error) {
        console.error("Update Hatası:", error);
        res.status(500).json({ error: "Güncelleme işlemi başarısız." });
    }
});

// --- 2. ANKET VE GEÇMİŞ İŞLEMLERİ ---
app.post('/api/survey', async (req, res) => {
    try {
        const { userId, answers } = req.body;
        const { percentage, level } = calculateRiskLogic(answers);
        const newSurvey = new Survey({ userId, answers, riskScore: percentage, riskLevel: level });
        await newSurvey.save();
        res.json(newSurvey);
    } catch (error) {
        res.status(500).json({ error: "Anket kaydedilemedi." });
    }
});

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
        res.json({ reply: "Şu anda sistemlerimizde bir yoğunluk var veya yerel yapay zeka motoruna ulaşılamıyor. Lütfen daha sonra tekrar deneyin." });
    }
});

// ================================================================
// --- 5. BİLDİRİMLER ---
// ================================================================
app.get('/api/notifications/:userId', async (req, res) => {
    try {
        const lastSurvey = await Survey.findOne({ userId: req.params.userId }).sort({ date: -1 });
        const notifications = [];

        if (!lastSurvey) {
            notifications.push({
                id: 'first-survey',
                message: "⚠️ Henüz hiç risk analizi yapmadınız. Sağlık durumunuzu öğrenmek için hemen testi çözün!",
                type: "urgent"
            });
        } else {
            const lastDate = new Date(lastSurvey.date);
            const today = new Date();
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