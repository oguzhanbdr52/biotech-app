@echo off
title BioTech Baslatiliyor...
color 0A

echo ===============================================
echo 🚀 BIOTECH SISTEMI BASLATILIYOR (RTX 4060 MODU)
echo ===============================================
echo.

echo [1/3] Yapay Zeka Motoru (Ollama - Llama 3.1) Hazirlaniyor...
:: Ollama'yı ayrı bir pencerede başlatıp hazır olmasını sağlıyoruz
start "Ollama AI Motoru" cmd /k "ollama run llama3.1"

echo.
echo [2/3] Backend Sunucusu Baslatiliyor...
cd backend
start "BioTech Backend" cmd /k "node server.js"
cd ..

echo.
echo [3/3] Frontend Arayuzu Baslatiliyor...
cd frontend
start "BioTech Frontend" cmd /k "npm run dev"
cd ..

echo.
echo ✅ TUM SISTEMLER AKTIF!
echo ⏳ Tarayici 5 saniye icinde acilacak...
timeout /t 5 >nul
start http://localhost:5173

exit