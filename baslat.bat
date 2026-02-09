@echo off
color 0A
title BioTech Tam Otomatik Baslatici v2 🚀

echo ===================================================
echo   BIOTECH SISTEMLERI BASLATILIYOR...
echo ===================================================

:: 1. ADIM: OLLAMA (Yapay Zeka)
echo.
echo [1/4] Yapay Zeka Beyni (Ollama) aciliyor...
start "BioTech AI" cmd /k "ollama serve"

timeout /t 2 /nobreak >nul

:: 2. ADIM: BACKEND (Sunucu)
echo.
echo [2/4] Backend Sunucusu baslatiliyor...
:: Klasör kontrolü yapıyoruz
if exist "backend\server.js" (
    start "BioTech Backend" cmd /k "cd backend && node server.js"
) else (
    echo [HATA] 'backend' klasoru veya server.js bulunamadi!
)

:: 3. ADIM: FRONTEND (Arayüz)
echo.
echo [3/4] Frontend Arayuzu hazirlaniyor...
if exist "frontend\package.json" (
    start "BioTech Frontend" cmd /k "cd frontend && npm run dev"
) else (
    echo [HATA] 'frontend' klasoru bulunamadi!
)

:: 4. ADIM: TARAYICIYI AÇ
echo.
echo [4/4] Tarayici aciliyor...
echo Lutfen sistemlerin yuklenmesi icin 5 saniye bekleyin...
timeout /t 5 /nobreak >nul

:: Otomatik olarak Chrome/Edge'i açar
start http://localhost:5173

echo.
echo ===================================================
echo   ✅ ISLEM TAMAM!
echo   Siyah pencereleri kapatma knk, onlar motor.
echo ===================================================
pause