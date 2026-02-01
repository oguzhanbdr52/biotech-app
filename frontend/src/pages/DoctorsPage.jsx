import React from 'react';
import { Stethoscope, MapPin } from 'lucide-react';

export default function DoctorsPage() {
  // Meme kanseri ve ilgili alanlara yönelik doktor listesi
  const doctors = [
    { 
      id: 1, 
      name: 'Dr. Hande Yılmaz', 
      field: 'Tıbbi Onkoloji', 
      hospital: 'Merkez Araştırma Hastanesi', 
      distance: '1.2 km' 
    },
    { 
      id: 2, 
      name: 'Dr. Selim Demir', 
      field: 'Genel Cerrahi (Meme Cerrahisi)', 
      hospital: 'Özel Anadolu Hastanesi', 
      distance: '3.5 km' 
    },
    { 
      id: 3, 
      name: 'Dr. Zeynep Kaya', 
      field: 'Radyasyon Onkolojisi', 
      hospital: 'Üniversite Tıp Fakültesi', 
      distance: '5.8 km' 
    },
    { 
      id: 4, 
      name: 'Dr. Murat Çelik', 
      field: 'Tıbbi Genetik', 
      hospital: 'Şehir Hastanesi', 
      distance: '8.4 km' 
    },
  ];

  return (
    <div className="space-y-6 animate-fadeIn pb-24">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700">
        {/* Başlık (Uzman kelimesi kalktı) */}
        <h2 className="text-2xl font-black text-gray-800 dark:text-white flex items-center mb-6">
          <div className="bg-blue-100 p-2 rounded-lg mr-3">
             <Stethoscope className="w-6 h-6 text-blue-600" />
          </div>
          Doktorlar
        </h2>
        
        <div className="space-y-4">
          {doctors.map(doc => (
            <div key={doc.id} className="flex items-center justify-between p-5 bg-gray-50 dark:bg-gray-700/50 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-600">
              
              <div className="flex items-center space-x-4 w-full">
                {/* Doktor Avatarı */}
                <div className="w-14 h-14 bg-white dark:bg-gray-600 rounded-full flex items-center justify-center text-2xl shadow-sm border border-gray-100 dark:border-gray-500">
                  👨‍⚕️
                </div>
                
                {/* Doktor Bilgileri */}
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-800 dark:text-white">{doc.name}</h3>
                  <p className="text-sm text-purple-600 font-bold mb-1">{doc.field}</p>
                  
                  {/* Konum ve Mesafe */}
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-red-500" /> 
                    <span className="font-medium">{doc.hospital}</span>
                    <span className="mx-1">•</span>
                    <span className="text-gray-400 dark:text-gray-500">({doc.distance} uzaklıkta)</span>
                  </div>
                </div>
              </div>

              {/* Sağ taraftaki gereksiz butonlar kaldırıldı, sadeleştirildi */}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}