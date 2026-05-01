import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Loader2, Map, Globe, MapPin } from 'lucide-react';
import { Button } from "@/components/ui/button";
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const TILE_LAYERS = {
  street: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    label: 'Mapa',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &mdash; Esri, DeLorme, NAVTEQ',
    label: 'Satélite',
  },
};

function RecenterMap({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.setView(coords, 15);
  }, [coords, map]);
  return null;
}

async function geocodeAddress(listing) {
  const parts = [];
  if (listing.city) parts.push(listing.city);
  if (listing.state) parts.push(listing.state);
  if (listing.postal_code) parts.push(listing.postal_code);
  if (listing.country) parts.push(listing.country);

  if (parts.length === 0) return null;

  const query = encodeURIComponent(parts.join(', '));
  const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1`);
  const data = await res.json();
  if (data && data.length > 0) {
    return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
  }
  return null;
}

export default function PropertyMap({ listing, height = '350px' }) {
  const [coords, setCoords] = useState(
    listing?.latitude && listing?.longitude ? [listing.latitude, listing.longitude] : null
  );
  const [loading, setLoading] = useState(false);
  const [tileMode, setTileMode] = useState('street');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (coords) return;
    setLoading(true);
    geocodeAddress(listing).then(result => {
      if (result) {
        setCoords(result);
      } else {
        setNotFound(true);
      }
      setLoading(false);
    });
  }, [listing?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center bg-slate-100 rounded-xl" style={{ height }}>
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-teal-500 mx-auto mb-2" />
          <p className="text-sm text-slate-500">Cargando mapa...</p>
        </div>
      </div>
    );
  }

  if (notFound || !coords) {
    return (
      <div className="flex items-center justify-center bg-slate-100 rounded-xl" style={{ height }}>
        <div className="text-center text-slate-400">
          <MapPin className="w-10 h-10 mx-auto mb-2" />
          <p className="text-sm">Ubicación no disponible</p>
        </div>
      </div>
    );
  }

  const tile = TILE_LAYERS[tileMode];
  const locationLabel = [listing.city, listing.state, listing.country].filter(Boolean).join(', ');

  return (
    <div className="relative rounded-xl overflow-hidden" style={{ height }}>
      <MapContainer center={coords} zoom={15} style={{ height: '100%', width: '100%' }} zoomControl={true}>
        <TileLayer key={tileMode} url={tile.url} attribution={tile.attribution} />
        <RecenterMap coords={coords} />
        <Marker position={coords}>
          <Popup>
            <strong>{listing.title}</strong>
            {locationLabel && <><br /><span className="text-slate-500 text-xs">{locationLabel}</span></>}
          </Popup>
        </Marker>
      </MapContainer>

      {/* Toggle street/satellite */}
      <div className="absolute top-3 right-3 z-[1000] flex rounded-lg overflow-hidden shadow-lg border border-white/40">
        {Object.entries(TILE_LAYERS).map(([key, layer]) => (
          <button
            key={key}
            onClick={() => setTileMode(key)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all ${
              tileMode === key
                ? 'bg-slate-900 text-white'
                : 'bg-white/90 text-slate-700 hover:bg-white'
            }`}
          >
            {key === 'street' ? <Map className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
            {layer.label}
          </button>
        ))}
      </div>
    </div>
  );
}