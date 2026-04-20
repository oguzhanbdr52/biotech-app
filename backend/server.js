// ================================================================
// SERVER.JS - BIOTECH BACKEND (MUAYENE GEÇMİŞİ VE SİLME DESTEKLİ)
// ================================================================
require('dotenv').config(); 
const express = require('express');
const cors = require('cors');
const supabase = require('./supabase');

const app = express();
const PORT = process.env.PORT || 5000;

// --- MIDDLEWARE ---
app.use(cors({ origin: '*' }));
app.use(express.json()); 

// --- ROTALARI İÇE AKTAR ---
const authRoutes = require('./routes/authRoutes');
const surveyRoutes = require('./routes/surveyRoutes');
const apiRoutes = require('./routes/apiRoutes');

// TUR TARİHİNİ GÜNCELLEYEN ROTA
app.post('/api/update-tour', async (req, res) => {
  try {
    const { email } = req.body;
    const { error } = await supabase
      .from('users')
      .update({ lastTourDate: new Date() })
      .eq('email', email);

    if (error) throw error;
    res.status(200).json({ message: "Tur tarihi güncellendi!" });
  } catch (error) {
    console.error("Tur hatası:", error);
    res.status(500).json({ error: error.message });
  }
});

// YENİ: REGL DÖNGÜSÜ TARİHİNİ KAYDEDEN ROTA
app.post('/api/update-period', async (req, res) => {
  try {
    const { userId, periodDate } = req.body;
    
    const { error } = await supabase
      .from('users')
      .update({ periodDate: periodDate })
      .eq('id', userId);

    if (error) throw error;
    res.status(200).json({ message: "Döngü tarihi başarıyla güncellendi!" });
  } catch (error) {
    console.error("Döngü kayıt hatası:", error);
    res.status(500).json({ error: error.message });
  }
});

// 🚀 YENİ: MAMOGRAFİ TARİHİNİ KAYDEDEN ROTA
app.post('/api/update-mammo', async (req, res) => {
  try {
    const { userId, mammoDate } = req.body;
    
    const { error } = await supabase
      .from('users')
      .update({ lastMammoDate: mammoDate })
      .eq('id', userId);

    if (error) throw error;
    res.status(200).json({ message: "Mamografi tarihi başarıyla güncellendi!" });
  } catch (error) {
    console.error("Mamografi kayıt hatası:", error);
    res.status(500).json({ error: error.message });
  }
});

//  MUAYENE (CHECKUP) KAYIT ROTASI
app.post('/api/checkup', async (req, res) => {
  const { userId, hasFinding, findingNote, findingCoords } = req.body;

  console.log("👉 Gelen Kayıt Verisi:", { userId, hasFinding, findingNote, findingCoords });

  if (!userId) {
    return res.status(400).json({ error: "Kullanıcı ID (userId) boş geldi!" });
  }

  try {
    const { data, error } = await supabase
      .from('checkups')
      .insert([
        { 
          user_id: userId, 
          "hasFinding": hasFinding || false, 
          "findingNote": findingNote || "", 
          "findingCoords": findingCoords || null,
          date: new Date() 
        }
      ])
      .select();

    if (error) {
        console.error("❌ Supabase Kayıt Hatası:", error.message);
        return res.status(400).json({ error: error.message });
    }
    
    res.status(201).json({ message: "Başarıyla kaydedildi!", data });
  } catch (error) {
    console.error("💥 Sunucu Kayıt Hatası:", error);
    res.status(500).json({ error: "Sunucu tarafında bir hata oluştu." });
  }
});

// 🚀 MUAYENE (CHECKUP) GEÇMİŞİNİ GETİRME ROTASI
app.get('/api/checkups/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const { data, error } = await supabase
      .from('checkups')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false }); // En son muayeneyi en üstte getirir

    if (error) {
      console.error("❌ Supabase Çekme Hatası:", error.message);
      return res.status(400).json({ error: error.message });
    }

    res.status(200).json({ checkups: data });
  } catch (error) {
    console.error("💥 Sunucu Çekme Hatası:", error);
    res.status(500).json({ error: "Veriler çekilirken bir hata oluştu." });
  }
});

// YENİ: MUAYENE SİLME ROTASI
app.delete('/api/checkups/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const { error } = await supabase
      .from('checkups')
      .delete()
      .eq('id', id);

    if (error) throw error;
    
    res.status(200).json({ message: "Kayıt başarıyla silindi." });
  } catch (error) {
    console.error("💥 Silme Hatası:", error);
    res.status(500).json({ error: "Kayıt silinirken bir hata oluştu." });
  }
});

// --- ROTALARI KULLAN ---
app.use('/api', authRoutes);
app.use('/api', surveyRoutes);
app.use('/api', apiRoutes);

app.listen(PORT, '0.0.0.0', () => {
  console.log(` SUNUCU HAZIR: Port ${PORT}`);
  console.log(` VERİTABANI: Supabase Aktif!`);
});