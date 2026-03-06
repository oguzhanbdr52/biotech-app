const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const User = require('../models/User'); 

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: 'biotech.proje@gmail.com', pass: 'kdqujtkvfqlchscu' }
});

// 1. KAYIT OL (Boşlukları temizler)
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const safeEmail = email.trim().toLowerCase(); 
        
        const existingUser = await User.findOne({ email: safeEmail });
        if (existingUser) return res.status(400).json({ error: "Bu email adresi zaten sistemde kayıtlı." });
        
        const newUser = new User({ name: name.trim(), email: safeEmail, password });
        await newUser.save();
        res.json(newUser);
    } catch (error) { 
        console.error("Kayıt Hatası:", error);
        res.status(500).json({ error: "Kayıt işlemi başarısız." }); 
    }
});

// 2. GİRİŞ YAP (2FA ve Mail Korumalı - CLOUD VERİLERİ OTOMATİK İNER)
router.post('/login', async (req, res) => {
    try {
        const { email, password, isTrustedDevice } = req.body;
        const safeEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: safeEmail, password });
        if (!user) return res.status(401).json({ error: "Hatalı email veya şifre girdiniz." });

        if (user.twoFactorEnabled && !isTrustedDevice) {
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            user.twoFactorCode = code;
            await user.save();

            const mailOptions = {
                from: 'biotech.proje@gmail.com',
                to: safeEmail,
                subject: 'BioTech - Güvenlik Kodu (2FA) 🛡️',
                html: `<div style="padding: 20px; background-color: #f9fafb;">
                        <h2 style="color: #059669;">BioTech 2 Adımlı Doğrulama</h2>
                        <h3 style="padding: 10px; text-align: center; letter-spacing: 5px;">${code}</h3>
                      </div>`
            };
            
            try {
                await transporter.sendMail(mailOptions);
            } catch (mailErr) {
                console.error("Mail Gönderme Hatası:", mailErr.message);
                return res.status(500).json({ error: "Güvenlik kodu gönderilemedi. Lütfen gerçek bir e-posta kullanın." });
            }

            return res.status(200).json({ require2FA: true, message: "Güvenlik kodu gönderildi." });
        }
        
        // 🚀 User objesi doğrudan dönüyor. User.js'e eklediğimiz boy, kilo, yaş da otomatik gidecek!
        res.json(user);
    } catch (error) { 
        console.error("Giriş Hatası:", error); 
        res.status(500).json({ error: "Giriş işlemi başarısız." }); 
    }
});

router.post('/verify-2fa', async (req, res) => {
    try {
        const safeEmail = req.body.email.trim().toLowerCase();
        const user = await User.findOne({ email: safeEmail, twoFactorCode: req.body.code });
        if (!user) return res.status(400).json({ error: "Geçersiz veya süresi dolmuş kod." });
        
        user.twoFactorCode = null;
        await user.save();
        res.json(user);
    } catch (error) { 
        console.error("2FA Doğrulama Hatası:", error);
        res.status(500).json({ error: "Doğrulama başarısız." }); 
    }
});

router.put('/toggle-2fa', async (req, res) => {
    try {
        const user = await User.findById(req.body.userId);
        if(!user) return res.status(404).json({error: "Kullanıcı bulunamadı"});
        
        user.twoFactorEnabled = req.body.isEnabled;
        await user.save();
        res.json({ message: req.body.isEnabled ? "2 Adımlı Doğrulama açıldı 🛡️" : "2 Adımlı Doğrulama kapatıldı ⚠️", user });
    } catch(err) { res.status(500).json({error: "Ayar değiştirilemedi."}); }
});

router.post('/forgot-password', async (req, res) => {
    const safeEmail = req.body.email?.trim().toLowerCase();
    if (!safeEmail) return res.status(400).json({ error: 'Lütfen bir e-posta adresi girin.' });
    try {
        const userExists = await User.findOne({ email: safeEmail });
        if (!userExists) return res.status(404).json({ error: 'Sistemde bu e-posta adresine ait hesap bulunamadı.' });

        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        userExists.resetCode = resetCode;
        await userExists.save();

        await transporter.sendMail({
          from: 'biotech.proje@gmail.com', to: safeEmail, subject: 'BioTech - Şifre Sıfırlama Kodu 🔐',
          html: `<h3>Güvenlik Kodunuz: ${resetCode}</h3>`
        });
        res.status(200).json({ message: 'Şifre sıfırlama kodu gönderildi!' });
    } catch (error) { 
        console.error("Şifre Sıfırlama Mail Hatası:", error);
        res.status(500).json({ error: 'Mail gönderilemedi.' }); 
    }
});

router.post('/reset-password', async (req, res) => {
    try {
        const safeEmail = req.body.email.trim().toLowerCase();
        const user = await User.findOne({ email: safeEmail, resetCode: req.body.code });
        if (!user) return res.status(400).json({ error: 'Girdiğiniz kod hatalı.' });
        user.password = req.body.newPassword;
        user.resetCode = null; 
        await user.save();
        res.status(200).json({ message: 'Şifreniz başarıyla değiştirildi!' });
    } catch (error) { res.status(500).json({ error: 'Hata oluştu.' }); }
});

// 🚀 PROFİL, E-POSTA VE ŞİFRE GÜNCELLEME (AKILLI KONTROL SİSTEMİ EKLENDİ)
router.put('/update-profile', async (req, res) => {
    try {
        const { userId, currentPassword, newPassword, newEmail, age, gender, bloodType, weight, height } = req.body;
        
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı." });

        let message = "Profil başarıyla güncellendi.";

        // 1. GÜVENLİK GÜNCELLEMESİ VARSA (E-posta veya Şifre değişecekse şifre kontrolü yap)
        if (newPassword || newEmail) {
            if (user.password !== currentPassword) {
                return res.status(401).json({ error: "Mevcut şifreniz hatalı!" });
            }
            if (newPassword) { 
                user.password = newPassword; 
                message = "Şifreniz güncellendi."; 
            }
            if (newEmail) {
                const safeEmail = newEmail.trim().toLowerCase();
                const emailExists = await User.findOne({ email: safeEmail });
                if (emailExists && emailExists._id.toString() !== userId) {
                    return res.status(400).json({ error: "Bu e-posta kullanımda." });
                }
                user.email = safeEmail;
                message = message === "Şifreniz güncellendi." ? "Şifre ve E-posta güncellendi." : "E-posta güncellendi.";
            }
        }

        // 2. FİZİKSEL ÖZELLİK GÜNCELLEMESİ (Şifre gerektirmez, direkt buluta yazar)
        if (age !== undefined) user.age = age;
        if (gender !== undefined) user.gender = gender;
        if (bloodType !== undefined) user.bloodType = bloodType;
        if (weight !== undefined) user.weight = weight;
        if (height !== undefined) user.height = height;

        await user.save();
        res.json({ message, user });
    } catch (error) { 
        console.error("Güncelleme Hatası:", error);
        res.status(500).json({ error: "Güncelleme başarısız." }); 
    }
});

module.exports = router;