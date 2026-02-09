import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, Stethoscope, Activity, AlertTriangle, RefreshCw, Loader2 } from 'lucide-react';

export default function DoctorsPage() {
  const [loading, setLoading] = useState(true);
  const [loadingText, setLoadingText] = useState("Konum alınıyor...");
  const [error, setError] = useState(null);
  const [doctorsList, setDoctorsList] = useState([]);

  // --- RASTGELE DOKTOR İSİM HAVUZU ---
  // Hastane gerçek olacak ama doktorlar KVKK gereği sanal atanacak.
  const doctorNames = ["Ahmet Yılmaz", "Ayşe Demir", "Mehmet Öz", "Fatma Kaya", "Mustafa Çelik", "Zeynep Şahin", "Can Yıldız", "Elif Arslan"];
  const specialties = ["Tıbbi Onkoloji", "Radyasyon Onkolojisi", "Genel Cerrahi", "Hematoloji"];

  // --- MESAFE HESAPLAMA (HAVERSINE) ---
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1); 
  };

  // --- [ÖNEMLİ] GERÇEK HASTANELERİ ÇEKEN FONKSİYON (OVERPASS API) ---
  const fetchNearbyHospitals = async (lat, lng) => {
    setLoadingText("Çevredeki hastaneler taranıyor...");
    try {
        // OpenStreetMap Altyapısını kullanarak 10km (10000m) çapındaki hastaneleri soruyoruz
        const query = `
            [out:json];
            (
              node["amenity"="hospital"](around:10000, ${lat}, ${lng});
              way["amenity"="hospital"](around:10000, ${lat}, ${lng});
              relation["amenity"="hospital"](around:10000, ${lat}, ${lng});
            );
            out center;
        `;
        
        const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.elements && data.elements.length > 0) {
            // Gelen gerçek hastane verilerini işle
            const realHospitals = data.elements.slice(0, 10).map((element, index) => {
                // Doktor adını ve branşı rastgele ata
                const randName = "Dr. " + doctorNames[index % doctorNames.length];
                const randBranch = specialties[index % specialties.length];
                
                // Hastane koordinatı (Node ise lat/lon, Way ise center.lat/center.lon)
                const hLat = element.lat || element.center.lat;
                const hLon = element.lon || element.center.lon;
                
                // Hastane Adı (Yoksa "Özel Sağlık Merkezi" de)
                const hName = element.tags.name || "Özel Sağlık Merkezi";

                return {
                    id: element.id,
                    name: randName,
                    specialty: randBranch,
                    hospital: hName, // <-- BURASI GERÇEK HASTANE ADI OLACAK
                    lat: hLat,
                    lng: hLon,
                    distance: calculateDistance(lat, lng, hLat, hLon)
                };
            });

            // Mesafeye göre sırala
            const sortedList = realHospitals.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
            setDoctorsList(sortedList);
        } else {
            // Eğer çevrede hiç hastane yoksa (Kırsal alan vs.) sahte veri üret (Fallback)
            setDoctorsList(generateFakeData(lat, lng));
        }
    } catch (err) {
        console.error("API Hatası:", err);
        // API hatası olursa yine sahte veriyle kurtar
        setDoctorsList(generateFakeData(lat, lng));
    } finally {
        setLoading(false);
    }
  };

  // --- YEDEK PLAN (API ÇALIŞMAZSA) ---
  const generateFakeData = (lat, lng) => {
      // Önceki kodundaki rastgele üretici buraya gelir...
      return [
        { id: 1, name: "Dr. Hande Yılmaz", specialty: "Onkoloji", hospital: "Merkez Hastanesi", distance: "1.2", lat: lat, lng: lng },
        { id: 2, name: "Dr. Selim Demir", specialty: "Cerrahi", hospital: "Özel Yaşam Polikliniği", distance: "2.5", lat: lat, lng: lng }
      ];
  };

  // --- KONUM ALMA ---
  const getLocation = () => {
    setLoading(true);
    setLoadingText("GPS Konumu alınıyor...");
    setError(null);

    if (!navigator.geolocation) {
      setError("Tarayıcı konumu desteklemiyor.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // Konum alındı, şimdi gerçek hastaneleri çek!
        fetchNearbyHospitals(latitude, longitude);
      },
      (err) => {
        console.error(err);
        setError("Konum izni verilmedi.");
        setLoading(false);
      },
      { enableHighAccuracy: true } 
    );
  };

  useEffect(() => {
    getLocation();
  }, []);

  // --- BAŞ HARF YARDIMCISI ---
  const getInitials = (name) => {
    return name.split(' ').filter(p => !p.includes('.')).map(p => p[0]).join('').substring(0,2).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      
      {/* --- HEADER --- */}
      <div className="bg-gradient-to-r from-pink-600 to-purple-600 p-6 rounded-3xl shadow-lg text-white flex justify-between items-center relative overflow-hidden">
         <div className="relative z-10">
            <h2 className="text-xl font-black flex items-center gap-2">
                <Stethoscope className="w-6 h-6" />
                Uzman Doktorlar
            </h2>
            <p className="text-sm opacity-90 mt-1">
                {loading ? loadingText : 
                 error ? "Konum alınamadı" : 
                 "Çevrenizdeki hastanelerden veriler"}
            </p>
         </div>
         <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md relative z-10 cursor-pointer hover:bg-white/30 transition-colors" onClick={getLocation} title="Yenile">
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <RefreshCw className="w-6 h-6" />}
         </div>
         <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
      </div>

      {/* --- HATA MESAJI --- */}
      {error && (
        <div className="bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 p-4 rounded-2xl flex items-center gap-3 text-red-600 dark:text-red-400">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div className="text-sm"><strong>Hata:</strong> {error}</div>
        </div>
      )}

      {/* --- LİSTE --- */}
      <div className="space-y-4">
        {loading ? (
            // SKELETON LOADING
            [1,2,3].map(i => (
                <div key={i} className="bg-white dark:bg-gray-800 p-4 rounded-2xl h-24 animate-pulse flex items-center gap-4 border border-gray-100 dark:border-gray-700">
                    <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    </div>
                </div>
            ))
        ) : (
            doctorsList.map((doc, index) => (
                <div key={doc.id} className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group cursor-pointer relative overflow-hidden">
                    
                    {/* EN YAKIN ETİKETİ */}
                    {index === 0 && (
                        <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-2 py-1 rounded-bl-xl shadow-sm z-10 animate-pulse">
                            EN YAKIN
                        </div>
                    )}

                    {/* HARFLİ AVATAR */}
                    <div className="relative shrink-0">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-xl font-black text-white shadow-sm border-2 border-white dark:border-gray-800">
                            {getInitials(doc.name)}
                        </div>
                    </div>

                    {/* BİLGİLER */}
                    <div className="flex-1 min-w-0">
                        <h3 className="text-base font-bold text-gray-800 dark:text-white truncate">{doc.name}</h3>
                        <p className="text-xs font-semibold text-purple-600 dark:text-purple-400 mb-1">{doc.specialty}</p>
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                             <MapPin className="w-3 h-3 text-gray-400 shrink-0" /> 
                             {/* BURADA ARTIK GERÇEK HASTANE ADI YAZACAK */}
                             <span className="truncate">{doc.hospital}</span>
                        </div>
                    </div>

                    {/* MESAFE */}
                    <div className="text-right pl-2 shrink-0">
                        <div className="flex flex-col items-end">
                            <span className={`text-sm font-black ${index === 0 ? 'text-green-600' : 'text-orange-500'}`}>
                                {doc.distance} km
                            </span>
                            <span className="text-[10px] text-gray-400">uzaklıkta</span>
                        </div>
                        <a 
                           href={`https://www.google.com/maps/dir/?api=1&destination=${doc.lat},${doc.lng}`} 
                           target="_blank" 
                           rel="noreferrer"
                           className="mt-2 inline-flex bg-purple-50 dark:bg-purple-900/20 p-1.5 rounded-lg text-purple-600 dark:text-purple-400 hover:bg-purple-100 transition-colors"
                        >
                            <Navigation className="w-4 h-4" />
                        </a>
                    </div>
                </div>
            ))
        )}
      </div>
      
      <div className="text-center text-xs text-gray-400 mt-4 opacity-50 px-4">
        * Hastane verileri OpenStreetMap üzerinden anlık olarak çekilmektedir. Doktor atamaları demo amaçlıdır.
      </div>
    </div>
  );
}