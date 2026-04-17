// ================================================================
// SERVER.JS - BIOTECH BACKEND (SUPABASE MASTER VERSION)
// ================================================================
require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const supabase = require('./supabase'); // 🚀 Bizim oluşturduğumuz bağlantı dosyası

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
app.use(cors({ origin: '*' }));
app.use(express.json()); // Body-parser yerine express'in kendi json çözücüsü

// --- ROTALARI İÇE AKTAR (ROUTES) ---
const authRoutes = require('./routes/authRoutes');
const surveyRoutes = require('./routes/surveyRoutes');
const apiRoutes = require('./routes/apiRoutes');

// 🚀 BİZ EKLEDİK: TUR TARİHİNİ GÜNCELLEYEN ROTA (SUPABASE VERSİYONU)
app.post('/api/update-tour', async (req, res) => {
  try {
    const { email } = req.body;

    // Supabase "users" tablosunda güncelleme yap
    const { error } = await supabase
      .from('users')
      .update({ lastTourDate: new Date() })
      .eq('email', email);

    if (error) throw error;

    res.status(200).json({ message: "Tur tarihi başarıyla güncellendi!" });
  } catch (error) {
    console.error("Tur güncelleme hatası:", error);
    res.status(500).json({ error: "Veritabanı güncelleme hatası" });
  }
});

// --- ROTALARI KULLAN ---
app.use('/api', authRoutes);
app.use('/api', surveyRoutes);
app.use('/api', apiRoutes);

// --- SUNUCUYU BAŞLAT ---
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 SUNUCU BAŞLATILDI: Port ${PORT} üzerinde dinleniyor...`);
  console.log(`⚡ VERİTABANI: Supabase (PostgreSQL) Bağlantısı Aktif!`);
});