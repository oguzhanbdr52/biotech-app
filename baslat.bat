@echo off
echo BioTech Uygulamasi Baslatiliyor...
echo Lutfen pencereleri kapatmayin!

:: 1. Backend'i (Sunucuyu) Yeni Pencerede Başlat
cd backend
start "Backend Sunucusu (Mutfak)" cmd /k "node server.js"

:: 2. Ana Klasöre Geri Dön
cd ..

:: 3. Frontend'i (Arayüzü) Yeni Pencerede Başlat
cd frontend
start "Frontend (Arayuz)" cmd /k "npm run dev"

:: 4. Biraz bekle (sistem açılsın) ve Tarayıcıyı Aç
timeout /t 3
start http://localhost:5173

exit