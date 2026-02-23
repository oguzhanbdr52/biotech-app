const express = require('express');
const router = express.Router();
const Survey = require('../models/Survey');

const calculateRiskLogic = (answers) => {
    const totalRisk = Object.values(answers).reduce((a, b) => a + b, 0);
    const percentage = (totalRisk / 30) * 100;
    let level = 'düşük';
    if (percentage > 60) level = 'yüksek';
    else if (percentage > 35) level = 'orta';
    return { percentage, level };
};

router.post('/survey', async (req, res) => {
    try {
        const { percentage, level } = calculateRiskLogic(req.body.answers);
        const newSurvey = new Survey({ userId: req.body.userId, answers: req.body.answers, riskScore: percentage, riskLevel: level });
        await newSurvey.save();
        res.json(newSurvey);
    } catch (error) { res.status(500).json({ error: "Anket kaydedilemedi." }); }
});

router.get('/history/:userId', async (req, res) => {
    try {
        const history = await Survey.find({ userId: req.params.userId }).sort({ date: 1 });
        const chartData = history.map(h => ({ date: new Date(h.date).toLocaleDateString('tr-TR'), risk: h.riskScore }));
        res.json({ history, chartData });
    } catch (err) { res.status(500).json({ error: "Geçmiş alınamadı." }); }
});

router.delete('/history/:userId', async (req, res) => {
    try {
        await Survey.deleteMany({ userId: req.params.userId });
        res.json({ message: "Geçmiş silindi." });
    } catch (err) { res.status(500).json({ error: "Silinemedi." }); }
});

module.exports = router;