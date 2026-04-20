const express = require('express');
const router = express.Router();
const supabase = require('../supabase'); // 🚀 Final dosyasında da Supabase devrede!

// 1. KLİNİK ANKETİ KAYDET
router.post('/survey', async (req, res) => {
    try {
        const { userId, score, riskLevel, details, date } = req.body;

        const { data: newSurvey, error } = await supabase
            .from('surveys')
            .insert([{ 
                user_id: userId, 
                riskScore: score,       
                riskLevel: riskLevel,   
                details: details,       
                answers: details, // 🚀 HATA ÇÖZÜCÜ SATIR: Supabase'in "answers boş kalamaz" inadını kırmak için veriyi buraya da yazıyoruz!
                date: date || new Date()
            }])
            .select();

        if (error) throw error;
        res.status(201).json(newSurvey[0]);
    } catch (error) { 
        console.error("Anket Kayıt Hatası:", error);
        res.status(500).json({ error: error.message || "Anket kaydedilemedi." }); 
    }
});

// 2. GEÇMİŞİ ÇEK (Grafikler ve Liste İçin)
router.get('/history/:userId', async (req, res) => {
    try {
        const { data: history, error } = await supabase
            .from('surveys')
            .select('*')
            .eq('user_id', req.params.userId)
            .order('date', { ascending: true }); // Eskiden yeniye sırala

        if (error) throw error;

        // Grafiğin anlayacağı formata çeviriyoruz
        const chartData = history.map(h => ({ 
            date: new Date(h.date).toLocaleDateString('tr-TR'), 
            risk: h.riskScore // Grafik için puanı çekiyoruz
        }));
        
        res.json({ history, chartData });
    } catch (err) { 
        console.error("Geçmiş Çekme Hatası:", err);
        res.status(500).json({ error: "Geçmiş alınamadı." }); 
    }
});

// 3. GEÇMİŞİ SİL
router.delete('/history/:userId', async (req, res) => {
    try {
        const { error } = await supabase
            .from('surveys')
            .delete()
            .eq('user_id', req.params.userId);

        if (error) throw error;
        res.json({ message: "Geçmiş silindi." });
    } catch (err) { 
        console.error("Silme Hatası:", err);
        res.status(500).json({ error: "Silinemedi." }); 
    }
});

module.exports = router;