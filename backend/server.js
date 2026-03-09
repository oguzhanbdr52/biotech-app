// ================================================================
// SERVER.JS - BIOTECH BACKEND (MODULAR MASTER VERSION)
// ================================================================
require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

// 🚀 BİZ EKLEDİK: User modelini çağırdık ki veritabanına erişebilelim
const User = require('./models/User'); 

const app = express();
// 🚀 BULUT İÇİN GÜNCELLEME: Bulut sunucusu kendi portunu verecek, yoksa 5000 kullan.
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

// --- MONGODB BAĞLANTISI (BULUT ENTEGRASYONU) ---
// 🚀 GİZLİ KASADAN ( .env ) ŞİFRELİ LİNKİ ÇEKİYORUZ!
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ VERİTABANI: Bulut (MongoDB Atlas) Bağlantısı Başarılı! 🌍"))
  .catch(err => console.error("❌ VERİTABANI HATASI:", err));

// 🚀 BİZ EKLEDİK: TUR TARİHİNİ GÜNCELLEYEN YENİ ROTA
app.post('/api/update-tour', async (req, res) => {
  try {
    const { email } = req.body;
    // Kullanıcıyı bul ve lastTourDate değerini "ŞU AN" (new Date()) olarak güncelle
    await User.findOneAndUpdate({ email: email }, { lastTourDate: new Date() });
    res.status(200).json({ message: "Tur tarihi başarıyla güncellendi!" });
  } catch (error) {
    console.error("Tur güncelleme hatası:", error);
    res.status(500).json({ error: "Sunucu hatası" });
  }
});

// --- ROTALARI İÇE AKTAR (ROUTES) ---
const authRoutes = require('./routes/authRoutes');
const surveyRoutes = require('./routes/surveyRoutes');
const apiRoutes = require('./routes/apiRoutes');

// --- ROTALARI KULLAN ---
app.use('/api', authRoutes);
app.use('/api', surveyRoutes);
app.use('/api', apiRoutes);

// --- SUNUCUYU BAŞLAT ---
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 SUNUCU BAŞLATILDI: Port ${PORT} üzerinde dinleniyor...`);
});