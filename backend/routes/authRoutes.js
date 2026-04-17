const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const supabase = require('../supabase'); // 🚀 Mongoose gitti, Supabase geldi!

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: 'biotech.proje@gmail.com', pass: 'kdqujtkvfqlchscu' }
});

// 1. KAYIT OL
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        const safeEmail = email.trim().toLowerCase(); 
        
        // E-posta kullanımda mı kontrolü
        const { data: existingUser } = await supabase.from('users').select('*').eq('email', safeEmail);
        if (existingUser && existingUser.length > 0) {
            return res.status(400).json({ error: "Bu email adresi zaten sistemde kayıtlı." });
        }
        
        // Yeni kullanıcı kaydı
        const { data: newUser, error } = await supabase
            .from('users')
            .insert([{ name: name.trim(), email: safeEmail, password }])
            .select();

        if (error) throw error;
        res.json(newUser[0]);
    } catch (error) { 
        console.error("Kayıt Hatası:", error);
        res.status(500).json({ error: "Kayıt işlemi başarısız." }); 
    }
});

// 2. GİRİŞ YAP (2FA ve Mail Korumalı)
router.post('/login', async (req, res) => {
    try {
        const { email, password, isTrustedDevice } = req.body;
        const safeEmail = email.trim().toLowerCase();

        // Kullanıcıyı bul
        const { data: users, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', safeEmail)
            .eq('password', password);

        if (error) throw error;
        if (!users || users.length === 0) return res.status(401).json({ error: "Hatalı email veya şifre girdiniz." });

        const user = users[0];

        // 2FA Kontrolü
        if (user.twoFactorEnabled && !isTrustedDevice) {
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            
            // Kodu veritabanına kaydet
            await supabase.from('users').update({ twoFactorCode: code }).eq('id', user.id);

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
        
        // 🚀 Her şey tamamsa kullanıcıyı döndür
        res.json(user);
    } catch (error) { 
        console.error("Giriş Hatası:", error); 
        res.status(500).json({ error: "Giriş işlemi başarısız." }); 
    }
});

// 3. 2FA DOĞRULAMA
router.post('/verify-2fa', async (req, res) => {
    try {
        const safeEmail = req.body.email.trim().toLowerCase();
        
        const { data: users } = await supabase
            .from('users')
            .select('*')
            .eq('email', safeEmail)
            .eq('twoFactorCode', req.body.code);

        if (!users || users.length === 0) return res.status(400).json({ error: "Geçersiz veya süresi dolmuş kod." });
        
        const user = users[0];

        // Kodu sıfırla ve güncel kullanıcıyı çek
        const { data: updatedUser } = await supabase
            .from('users')
            .update({ twoFactorCode: null })
            .eq('id', user.id)
            .select();

        res.json(updatedUser[0]);
    } catch (error) { 
        console.error("2FA Doğrulama Hatası:", error);
        res.status(500).json({ error: "Doğrulama başarısız." }); 
    }
});

// 4. 2FA AÇ/KAPAT
router.put('/toggle-2fa', async (req, res) => {
    try {
        const { data: updatedUser, error } = await supabase
            .from('users')
            .update({ twoFactorEnabled: req.body.isEnabled })
            .eq('id', req.body.userId)
            .select();

        if (error || !updatedUser || updatedUser.length === 0) return res.status(404).json({error: "Kullanıcı bulunamadı"});
        
        res.json({ message: req.body.isEnabled ? "2 Adımlı Doğrulama açıldı 🛡️" : "2 Adımlı Doğrulama kapatıldı ⚠️", user: updatedUser[0] });
    } catch(err) { res.status(500).json({error: "Ayar değiştirilemedi."}); }
});

// 5. ŞİFREMİ UNUTTUM
router.post('/forgot-password', async (req, res) => {
    const safeEmail = req.body.email?.trim().toLowerCase();
    if (!safeEmail) return res.status(400).json({ error: 'Lütfen bir e-posta adresi girin.' });
    
    try {
        const { data: users } = await supabase.from('users').select('*').eq('email', safeEmail);
        if (!users || users.length === 0) return res.status(404).json({ error: 'Sistemde bu e-posta adresine ait hesap bulunamadı.' });

        const userExists = users[0];
        const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
        
        await supabase.from('users').update({ resetCode }).eq('id', userExists.id);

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

// 6. ŞİFREYİ SIFIRLA
router.post('/reset-password', async (req, res) => {
    try {
        const safeEmail = req.body.email.trim().toLowerCase();
        
        const { data: users } = await supabase
            .from('users')
            .select('*')
            .eq('email', safeEmail)
            .eq('resetCode', req.body.code);

        if (!users || users.length === 0) return res.status(400).json({ error: 'Girdiğiniz kod hatalı.' });
        
        await supabase.from('users').update({ password: req.body.newPassword, resetCode: null }).eq('id', users[0].id);
        
        res.status(200).json({ message: 'Şifreniz başarıyla değiştirildi!' });
    } catch (error) { res.status(500).json({ error: 'Hata oluştu.' }); }
});

// 7. PROFİL, E-POSTA VE ŞİFRE GÜNCELLEME
router.put('/update-profile', async (req, res) => {
    try {
        const { userId, currentPassword, newPassword, newEmail, age, gender, bloodType, weight, height } = req.body;
        
        const { data: users } = await supabase.from('users').select('*').eq('id', userId);
        if (!users || users.length === 0) return res.status(404).json({ error: "Kullanıcı bulunamadı." });

        const user = users[0];
        let message = "Profil başarıyla güncellendi.";
        const updates = {}; // Supabase'e göndereceğimiz güncellemeler paketi

        // 1. GÜVENLİK GÜNCELLEMESİ (Şifre/E-posta kontrolü)
        if (newPassword || newEmail) {
            if (user.password !== currentPassword) {
                return res.status(401).json({ error: "Mevcut şifreniz hatalı!" });
            }
            if (newPassword) { 
                updates.password = newPassword; 
                message = "Şifreniz güncellendi."; 
            }
            if (newEmail) {
                const safeEmail = newEmail.trim().toLowerCase();
                const { data: emailExists } = await supabase.from('users').select('id').eq('email', safeEmail);
                
                if (emailExists && emailExists.length > 0 && emailExists[0].id !== userId) {
                    return res.status(400).json({ error: "Bu e-posta kullanımda." });
                }
                updates.email = safeEmail;
                message = message === "Şifreniz güncellendi." ? "Şifre ve E-posta güncellendi." : "E-posta güncellendi.";
            }
        }

        // 2. FİZİKSEL ÖZELLİK GÜNCELLEMESİ
        if (age !== undefined) updates.age = age;
        if (gender !== undefined) updates.gender = gender;
        if (bloodType !== undefined) updates.bloodType = bloodType;
        if (weight !== undefined) updates.weight = weight;
        if (height !== undefined) updates.height = height;

        // Her şeyi tek seferde veritabanına yaz
        const { data: updatedUser, error } = await supabase
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select();

        if (error) throw error;
        
        res.json({ message, user: updatedUser[0] });
    } catch (error) { 
        console.error("Güncelleme Hatası:", error);
        res.status(500).json({ error: "Güncelleme başarısız." }); 
    }
});

module.exports = router;