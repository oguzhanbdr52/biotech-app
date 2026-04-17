import React, { useEffect } from 'react';
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import axios from 'axios'; 

export default function OnboardingTour({ user }) { 
  
  useEffect(() => {
    // 🚀 AKILLI TUR MANTIĞI BAŞLIYOR
    if (!user) return; // Kullanıcı yoksa hiçbir şey yapma

    let shouldShowTour = false;

    // 1. KONTROL: Daha önce hiç tur görmüş mü? (Kayıt tarihi yoksa ilk giriştir)
    if (!user.lastTourDate) {
      shouldShowTour = true;
    } 
    // 2. KONTROL: Varsa üzerinden 90 gün geçmiş mi?
    else {
      const lastDate = new Date(user.lastTourDate);
      const now = new Date();
      const diffTime = Math.abs(now - lastDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays >= 90) {
        shouldShowTour = true;
      }
    }

    // Eğer şartlar uymuyorsa turu başlatma, burada dur.
    if (!shouldShowTour) return;

    const driverObj = driver({
      showProgress: true,
      animate: true,
      nextBtnText: 'İleri ➔',
      prevBtnText: '⬅ Geri',
      doneBtnText: 'Bitir ✔',
      progressText: '{{current}} / {{total}}', 
      allowClose: true, 
      
      // 🚀 Tur Kapatıldığında veya Bittiğinde Tarihi Güncelle
      onDestroyed: async () => {
        try {
          if (user && user.email) {
             await axios.post('http://localhost:5000/api/update-tour', { 
               email: user.email 
             });
             
             // Tarayıcı hafızasını güncelle (F5 atınca tekrar çıkmasın diye)
             const currentUser = JSON.parse(localStorage.getItem('user')) || {};
             currentUser.lastTourDate = new Date();
             localStorage.setItem('user', JSON.stringify(currentUser));
             
             console.log("Tur tarihi başarıyla güncellendi!");
          }
        } catch (error) {
          console.error("Tur kaydedilirken hata oluştu:", error);
        }
      },
      
      steps: [
        { 
          popover: { 
            title: 'BioTech\'e Hoş Geldiniz! 👋', 
            description: 'Sağlık durumunuzu takip etmek ve risklerinizi öğrenmek için kısa bir tura çıkalım. İstediğiniz zaman sağ üstten kapatabilirsiniz.', 
            align: 'center' 
          } 
        },
        { 
          element: '.tour-anket', 
          popover: { 
            title: 'Risk Analizi', 
            description: 'Buradan yapay zeka destekli Meme Kanseri Risk Analizi testimizi çözebilirsiniz. En önemli adım bu!', 
            side: "top", 
            align: 'start' 
          } 
        },
        { 
          element: '.tour-harita', 
          popover: { 
            title: 'Hastaneler ve Doktorlar', 
            description: 'Risk durumunuza göre size en yakın uzman doktorları ve hastaneleri bu haritadan bulabilirsiniz.', 
            side: "top", 
            align: 'start' 
          } 
        },
        { 
          element: '.tour-ai', 
          popover: { 
            title: 'AI Asistan', 
            description: 'Aklınıza takılan soruları 7/24 sesli veya yazılı olarak BioBot sağlık asistanımıza sorabilirsiniz.', 
            side: "top", 
            align: 'start' 
          } 
        },
        { 
          element: '.tour-profil', 
          popover: { 
            title: 'Profil ve Ayarlar', 
            description: 'Ayarlarınızı ve kişisel verilerinizi silme (KVKK) işlemlerini buradan yönetebilirsiniz. Sağlıklı günler dileriz! 🚀', 
            side: "top", 
            align: 'start' 
          } 
        }
      ]
    });

    // Küçük bir gecikmeyle turu başlat
    setTimeout(() => {
      driverObj.drive();
    }, 1000);
    
  }, [user]); 

  return (
    <style>{`
      /* ANA KUTU TASARIMI */
      .driver-popover {
        max-width: 420px !important;
        padding: 28px !important;
        border-radius: 24px !important;
        background: linear-gradient(145deg, #ffffff, #faf5ff) !important; 
        border: 1px solid #f3e8ff !important;
        box-shadow: 0 20px 40px -10px rgba(147, 51, 234, 0.25) !important; 
      }
      
      /* BAŞLIK TASARIMI */
      .driver-popover-title {
        font-size: 24px !important;
        font-weight: 900 !important;
        margin-bottom: 12px !important;
        background: linear-gradient(to right, #db2777, #9333ea) !important; 
        -webkit-background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        display: inline-block !important;
      }
      
      /* AÇIKLAMA YAZISI */
      .driver-popover-description {
        font-size: 16px !important;
        line-height: 1.6 !important;
        color: #4b5563 !important;
        font-weight: 500 !important;
      }
      
      /* BUTONLARIN GENEL HALİ */
      .driver-popover-footer button {
        font-size: 14px !important;
        font-weight: 800 !important;
        padding: 10px 20px !important;
        border-radius: 12px !important;
        text-shadow: none !important;
        transition: all 0.3s ease !important;
      }
      
      /* İLERİ / BİTİR BUTONU */
      .driver-popover-footer .driver-popover-next-btn {
        background: linear-gradient(to right, #db2777, #9333ea) !important;
        color: white !important;
        border: none !important;
        box-shadow: 0 4px 10px rgba(219, 39, 119, 0.3) !important;
      }
      .driver-popover-footer .driver-popover-next-btn:hover {
        transform: scale(1.05) !important;
      }
      
      /* GERİ BUTONU */
      .driver-popover-footer .driver-popover-prev-btn {
        background: #f3e8ff !important;
        color: #9333ea !important;
        border: none !important;
      }
      .driver-popover-footer .driver-popover-prev-btn:hover {
        background: #e9d5ff !important;
      }
      
      /* ADIM SAYACI (1/5) */
      .driver-popover-progress-text {
        font-size: 15px !important;
        font-weight: 900 !important;
        color: #9333ea !important;
      }
      
      /* ÇARPI (KAPATMA) İKONU */
      .driver-popover-close-btn {
        color: #9ca3af !important;
        transition: all 0.2s !important;
        font-size: 20px !important; 
        top: 15px !important; 
        right: 15px !important;
        background-color: #f3f4f6 !important; 
        border-radius: 50% !important; 
        width: 32px !important;
        height: 32px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .driver-popover-close-btn:hover {
        color: white !important;
        background-color: #db2777 !important; 
      }
    `}</style>
  );
}