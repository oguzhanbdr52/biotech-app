// ================================================================
// SERVER.JS - BIOTECH BACKEND (MODULAR MASTER VERSION)
// ================================================================
require('dotenv').config(); 
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 5000;

// --- MIDDLEWARE ---
app.use(cors({ origin: '*' }));
app.use(bodyParser.json());

// --- MONGODB BAĞLANTISI ---
mongoose.connect('mongodb://127.0.0.1:27017/biotech_app')
  .then(() => console.log("✅ VERİTABANI: MongoDB Bağlantısı Başarılı!"))
  .catch(err => console.error("❌ VERİTABANI HATASI:", err));

// --- ROTALARI İÇE AKTAR (ROUTES) ---
const authRoutes = require('./routes/authRoutes');
const surveyRoutes = require('./routes/surveyRoutes');
const apiRoutes = require('./routes/apiRoutes');

// --- ROTALARI KULLAN ---
app.use('/api', authRoutes);
app.use('/api', surveyRoutes);
app.use('/api', apiRoutes);

// --- SUNUCUYU BAŞLAT ---
// DİKKAT: '0.0.0.0' ile telefonlara kapıyı açtık!
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 SUNUCU BAŞLATILDI: http://0.0.0.0:${PORT}`);
});