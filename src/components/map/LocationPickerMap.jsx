import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import { Loader2, MapPin, Search } from 'lucide-react';
import { Button } from "@/components/ui/button";
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function RecenterMap({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.setView(coords, map.getZoom() || 15);
  }, [coords, map]);
  return null;
}

function ClickHandler({ setCoords }) {
  useMapEvents({
    click(e) {
      setCoords([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

export default function LocationPickerMap({ addressData, onLocationChange }) {
  const [coords, setCoords] = useState(null); // [lat, lng]
  const [loading, setLoading] = useState(false);
  const [geocodedAddress, setGeocodedAddress] = useState('');
  const markerRef = useRef(null);

  // Intentar geocodificar la dirección cuando cambia
  useEffect(() => {
    const geocode = async () => {
      const parts = [];
      if (addressData.city) parts.push(addressData.city);
      if (addressData.state) parts.push(addressData.state);
      if (addressData.postal_code) parts.push(addressData.postal_code);
      if (addressData.country) parts.push(addressData.country);

      const queryStr = parts.join(', ');
      if (!queryStr || queryStr === geocodedAddress) return;

      setLoading(true);
      try {
        const query = encodeURIComponent(queryStr);
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`);
        const data = await res.json();
        
        if (data && data.length > 0) {
          const newCoords = [parseFloat(data[0].lat), parseFloat(data[0].lon)];
          setCoords(newCoords);
          setGeocodedAddress(queryStr);
          if (onLocationChange) onLocationChange(newCoords);
        }
      } catch (error) {
        console.error("Geocoding error", error);
      } finally {
        setLoading(false);
      }
    };

    // Agregar un debounce para no llamar a la API con cada tecla
    const timeout = setTimeout(() => {
      geocode();
    }, 1000);

    return () => clearTimeout(timeout);
  }, [addressData.city, addressData.state, addressData.postal_code, addressData.country]);

  const handleDragEnd = () => {
    const marker = markerRef.current;
    if (marker != null) {
      const latLng = marker.getLatLng();
      const newCoords = [latLng.lat, latLng.lng];
      setCoords(newCoords);
      if (onLocationChange) onLocationChange(newCoords);
    }
  };

  const handleMapClick = (newCoords) => {
    setCoords(newCoords);
    if (onLocationChange) onLocationChange(newCoords);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-700">Ubicación exacta en el mapa</p>
        {loading && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
      </div>
      <p className="text-xs text-slate-500 mb-2">
        La ubicación se actualizará automáticamente según la dirección. También puedes arrastrar el marcador o hacer clic en el mapa para ajustar la posición.
      </p>
      
      <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100" style={{ height: '300px' }}>
        {coords ? (
          <MapContainer center={coords} zoom={15} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            />
            <RecenterMap coords={coords} />
            <ClickHandler setCoords={handleMapClick} />
            <Marker 
              position={coords} 
              draggable={true} 
              ref={markerRef}
              eventHandlers={{
                dragend: handleDragEnd,
              }}
            >
              <Popup>Ubicación de tu propiedad</Popup>
            </Marker>
          </MapContainer>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400">
            <MapPin className="w-10 h-10 mb-2 opacity-50" />
            <p className="text-sm">Ingresa una dirección para ver el mapa</p>
          </div>
        )}
      </div>
    </div>
  );
}
