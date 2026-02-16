import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Navigation, MapPin, Activity, AlertTriangle, Loader2, Phone } from 'lucide-react';

// Leaflet varsayılan ikon hatasını düzeltme
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// Özel Hastane İkonu (Kırmızı)
const hospitalIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Özel Kullanıcı İkonu (Mavi)
const userIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Haritayı merkeze odaklayan yardımcı bileşen
function ChangeView({ center }) {
    const map = useMap();
    map.setView(center, 13);
    return null;
}

export default function HospitalsPage() {
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [error, setError] = useState(null);

  // --- MESAFE HESAPLAMA ---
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

  // --- HASTANELERİ ÇEK (API) ---
  const fetchHospitals = async (lat, lng) => {
    try {
        // 10km çapındaki hastaneleri getir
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
                    name: el.tags.name || "Özel Sağlık Merkezi",
                    lat: hLat,
                    lng: hLon,
                    distance: calculateDistance(lat, lng, hLat, hLon)
                };
            }).sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance)).slice(0, 10); // En yakın 10 tanesi

            setHospitals(hospitalList);
        }
    } catch (err) {
        console.error("API Hatası:", err);
        setError("Hastaneler alınırken bağlantı hatası oluştu.");
    } finally {
        setLoading(false);
    }
  };

  // --- KONUM AL ---
  useEffect(() => {
    if (!navigator.geolocation) {
        setError("Tarayıcı konumu desteklemiyor.");
        setLoading(false);
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude } = pos.coords;
            setUserLocation([latitude, longitude]);
            fetchHospitals(latitude, longitude);
        },
        (err) => {
            setError("Konum izni verilmedi.");
            setLoading(false);
        },
        { enableHighAccuracy: true }
    );
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      
      {/* HEADER */}
      <div className="bg-gradient-to-r from-teal-600 to-emerald-600 p-6 rounded-3xl shadow-lg text-white flex justify-between items-center">
         <div>
            <h2 className="text-xl font-black flex items-center gap-2">
                <Activity className="w-6 h-6" />
                En Yakın Hastaneler
            </h2>
            <p className="text-sm opacity-90 mt-1">
                {loading ? "Konum ve hastaneler yükleniyor..." : 
                 userLocation ? "Çevrenizdeki sağlık kuruluşları haritada işaretlendi." : "Konum bekleniyor..."}
            </p>
         </div>
      </div>

      {/* HATA MESAJI */}
      {error && (
        <div className="bg-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-600 border border-red-200">
            <AlertTriangle className="w-5 h-5"/> {error}
        </div>
      )}

      {/* --- HARİTA ALANI (LEAFLET) --- */}
      {!loading && userLocation && (
          <div className="h-64 md:h-80 w-full rounded-3xl overflow-hidden shadow-lg border-4 border-white dark:border-gray-700 relative z-0">
             <MapContainer center={userLocation} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                
                {/* Haritayı konuma odakla */}
                <ChangeView center={userLocation} />

                {/* Kullanıcı Konumu */}
                <Marker position={userLocation} icon={userIcon}>
                    <Popup>📍 Buradasınız</Popup>
                </Marker>

                {/* Hastaneler */}
                {hospitals.map(h => (
                    <Marker key={h.id} position={[h.lat, h.lng]} icon={hospitalIcon}>
                        <Popup>
                            <strong>{h.name}</strong> <br/>
                            {h.distance} km uzakta
                        </Popup>
                    </Marker>
                ))}
             </MapContainer>
          </div>
      )}

      {/* --- LİSTE ALANI --- */}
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
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                            <MapPin className="w-3 h-3 mr-1" />
                            {h.distance} km mesafe
                        </div>
                    </div>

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
      
      {!loading && hospitals.length === 0 && !error && (
          <div className="text-center text-gray-400 py-4">Yakınınızda hastane bulunamadı.</div>
      )}

    </div>
  );
}