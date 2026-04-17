const express = require('express');
const router = express.Router();
const supabase = require('../supabase'); // 🚀 Final dosyasında da Supabase devrede!

// Risk hesaplama matematiğin (Kusursuz, hiç dokunmadık)
const calculateRiskLogic = (answers) => {
    const totalRisk = Object.values(answers).reduce((a, b) => a + b, 0);
    const percentage = (totalRisk / 30) * 100;
    let level = 'düşük';
    if (percentage > 60) level = 'yüksek';
    else if (percentage > 35) level = 'orta';
    return { percentage, level };
};

// 1. ANKETİ KAYDET
router.post('/survey', async (req, res) => {
    try {
        const { percentage, level } = calculateRiskLogic(req.body.answers);
        
        const { data: newSurvey, error } = await supabase
            .from('surveys')
            .insert([{ 
                user_id: req.body.userId, // Frontend'den gelen userId'yi SQL'deki user_id'ye eşledik
                answers: req.body.answers, 
                riskScore: percentage, 
                riskLevel: level 
            }])
            .select();

        if (error) throw error;
        res.json(newSurvey[0]);
    } catch (error) { 
        console.error("Anket Kayıt Hatası:", error);
        res.status(500).json({ error: "Anket kaydedilemedi." }); 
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
            risk: h.riskScore 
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