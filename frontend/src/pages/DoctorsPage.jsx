import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Navigation, MapPin, Activity, AlertTriangle, Loader2, Map, Search } from 'lucide-react';

import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const hospitalIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

function ChangeView({ center }) {
    const map = useMap();
    map.setView(center, 13);
    return null;
}

export default function DoctorsPage() {
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState(null);
  const [showManualSelect, setShowManualSelect] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  
  // 🚀 YENİ: Gerçek GPS mi yoksa Arama mı olduğunu anlayan dedektör!
  const [isRealGPS, setIsRealGPS] = useState(false); 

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

  const fetchHospitals = async (lat, lng) => {
    setLoading(true);
    setError(null);
    try {
        const query = `
            [out:json];
            (
              node["amenity"="hospital"](around:10000, ${lat}, ${lng});
              way["amenity"="hospital"](around:10000, ${lat}, ${lng});
            );
            out center;
        `;
        const response = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (data.elements) {
            const hospitalList = data.elements.map(el => {
                const hLat = el.lat || el.center.lat;
                const hLon = el.lon || el.center.lon;
                return {
                    id: el.id,
                    name: el.tags.name || "Sağlık Merkezi / Hastane",
                    lat: hLat,
                    lng: hLon,
                    distance: calculateDistance(lat, lng, hLat, hLon)
                };
            }).sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).slice(0, 10); 

            setHospitals(hospitalList);
        }
    } catch (err) {
        console.error("API Hatası:", err);
        setError("Hastaneler alınırken bağlantı hatası oluştu.");
    } finally {
        setLoading(false);
    }
  };

  const handleSearchLocation = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError(null);
    setSearchResults([]);

    try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=tr&limit=5`);
        const data = await res.json();

        if (data && data.length > 0) {
            setSearchResults(data); 
        } else {
            setError("Girdiğiniz konum bulunamadı. Lütfen daha detaylı yazın (Örn: Bahçelievler, Ordu).");
        }
    } catch (err) {
        console.error("Arama Hatası:", err);
        setError("Konum aranırken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
        setLoading(false);
    }
  };

  const handleSelectLocation = (lat, lon) => {
      const selectedLat = parseFloat(lat);
      const selectedLon = parseFloat(lon);
      
      // 🚀 Manuel seçim yapıldığı için gerçek GPS değil diyoruz:
      setIsRealGPS(false); 
      
      setUserLocation([selectedLat, selectedLon]);
      fetchHospitals(selectedLat, selectedLon);
      
      setShowManualSelect(false);
      setSearchResults([]); 
      setSearchQuery(""); 
  };

  const requestLocation = () => {
    setLoading(true);
    setError(null);
    setShowManualSelect(false);
    setSearchResults([]);

    if (!navigator.geolocation) {
        setError("Tarayıcınız konum özelliğini desteklemiyor.");
        setShowManualSelect(true);
        setLoading(false);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            // 🚀 Otomatik konum bulundu, demek ki Gerçek GPS var!
            setIsRealGPS(true); 
            setUserLocation([latitude, longitude]);
            fetchHospitals(latitude, longitude);
        },
        (err) => {
            console.warn("Chrome GPS engelledi:", err);
            setError("Cihazınız güvenlik nedeniyle (veya GPS kapalı olduğu için) otomatik konum izni vermedi.");
            setShowManualSelect(true); 
            setLoading(false);
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 } 
    );
  };

  useEffect(() => {
    requestLocation();
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 rounded-3xl shadow-lg text-white flex justify-between items-center">
         <div>
            <h2 className="text-xl font-black flex items-center gap-2">
                <Activity className="w-6 h-6" />
                En Yakın Hastaneler
            </h2>
            <p className="text-sm opacity-90 mt-1">
                {loading && searchResults.length === 0 ? "Aranıyor..." : 
                 userLocation ? (isRealGPS ? "Bulunduğunuz bölgedeki hastaneler:" : "Aradığınız bölgedeki hastaneler:") : "Konum bekleniyor..."}
            </p>
         </div>
      </div>

      {showManualSelect && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg border border-teal-100 dark:border-teal-900/30 flex flex-col items-center animate-fadeIn">
            <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/30 rounded-full flex items-center justify-center mb-4">
                <Map className="w-8 h-8 text-teal-600 dark:text-teal-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-2">Konumunuzu Yazın</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 px-2 text-center">
                {error} <br/>Lütfen bulunduğunuz İl veya İlçeyi yazıp arayın.
            </p>
            
            <form onSubmit={handleSearchLocation} className="w-full flex gap-2 mb-2">
                <input 
                    type="text" 
                    placeholder="Örn: Bahçelievler, Ordu" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <button 
                    type="submit"
                    disabled={loading}
                    className="bg-teal-600 hover:bg-teal-700 text-white p-3 rounded-xl transition-colors shadow-md flex items-center justify-center disabled:opacity-50"
                >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                </button>
            </form>

            {searchResults.length > 0 && (
                <div className="w-full mt-3 space-y-2 animate-fadeIn">
                    <p className="text-xs font-bold text-teal-600 dark:text-teal-400 mb-2">Lütfen doğru konumu seçin:</p>
                    {searchResults.map((result, index) => (
                        <button
                            key={index}
                            onClick={() => handleSelectLocation(result.lat, result.lon)}
                            className="w-full text-left p-3 bg-gray-50 dark:bg-gray-700 hover:bg-teal-50 dark:hover:bg-teal-900/30 border border-gray-100 dark:border-gray-600 rounded-xl transition-colors flex items-start gap-3 group"
                        >
                            <MapPin className="w-5 h-5 text-gray-400 group-hover:text-teal-500 shrink-0 mt-0.5" />
                            <span className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed">
                                {result.display_name}
                            </span>
                        </button>
                    ))}
                </div>
            )}

            <button
                onClick={requestLocation}
                className="text-teal-600 dark:text-teal-400 text-xs font-bold underline hover:text-teal-700 mt-5"
            >
                Veya GPS ile Otomatik Dene
            </button>
        </div>
      )}

      {!showManualSelect && !loading && userLocation && (
          <div className="h-64 md:h-80 w-full rounded-3xl overflow-hidden shadow-lg border-4 border-white dark:border-gray-700 relative z-0">
             <MapContainer center={userLocation} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <ChangeView center={userLocation} />
                <Marker position={userLocation} icon={userIcon}>
                    <Popup>📍 {isRealGPS ? "Bulunduğunuz Konum" : "Aranan Bölge Merkez"}</Popup>
                </Marker>
                {hospitals.map(h => (
                    <Marker key={h.id} position={[h.lat, h.lng]} icon={hospitalIcon}>
                        <Popup>
                            <strong>{h.name}</strong>
                            {/* 🚀 SADECE GPS VARSA MESAFEYİ HARİTADA GÖSTER */}
                            {isRealGPS && <><br/>Tahmini: {h.distance} km</>}
                        </Popup>
                    </Marker>
                ))}
             </MapContainer>
          </div>
      )}

      {!showManualSelect && (
        <div className="space-y-3">
            {loading ? (
                <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-teal-600"/></div>
            ) : (
                hospitals.map((h, index) => (
                    <div key={h.id} className="bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all">
                        <div className="bg-red-100 dark:bg-red-900/20 p-3 rounded-full text-red-600 dark:text-red-400 font-bold shrink-0">
                            {index + 1}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-800 dark:text-gray-200">{h.name}</h3>
                            
                            {/* 🚀 SADECE GPS VARSA MESAFEYİ LİSTEDE GÖSTER */}
                            {isRealGPS && (
                                <div className="flex items-center text-xs text-gray-500 mt-1">
                                    <MapPin className="w-3 h-3 mr-1" />
                                    {h.distance} km (Yaklaşık)
                                </div>
                            )}
                        </div>
                        
                        {/* 🚀 KUSURSUZ GOOGLE MAPS LİNKİ: Direkt yol tarifi modunda açar */}
                        <a 
                            href={`https://www.google.com/maps/dir/?api=1&destination=${h.lat},${h.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-teal-100 transition-colors"
                        >
                            <Navigation className="w-4 h-4"/>
                            Yol Tarifi
                        </a>
                    </div>
                ))
            )}
        </div>
      )}
      
      {!loading && hospitals.length === 0 && !showManualSelect && userLocation && (
          <div className="text-center text-gray-400 py-4 border border-dashed border-gray-300 rounded-xl mt-4">
            Bu bölgede (10km çapında) kayıtlı hastane bulunamadı.
          </div>
      )}

    </div>
  );
}