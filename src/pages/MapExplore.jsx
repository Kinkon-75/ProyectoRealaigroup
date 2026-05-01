import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Loader2, Navigation, SlidersHorizontal, X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useFavorites } from '../hooks/useFavorites';
import { Heart, Eye } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createIcon = (type) => L.divIcon({
  className: 'custom-marker',
  html: `<div style="width:32px;height:32px;background:${type === 'offer' ? '#0EA5A9' : '#F59E0B'};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);color:white;font-size:12px;font-weight:bold;">${type === 'offer' ? 'O' : 'D'}</span></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const userLocationIcon = L.divIcon({
  className: '',
  html: `<div style="width:20px;height:20px;background:#3B82F6;border-radius:50%;border:3px solid white;box-shadow:0 0 0 4px rgba(59,130,246,0.3);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

function FlyToLocation({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo(coords, 12, { duration: 1.5 });
  }, [coords, map]);
  return null;
}

const CATEGORIES = [
  { value: 'all', label: 'Todas' },
  { value: 'real_estate', label: 'Inmobiliario' },
  { value: 'services', label: 'Servicios' },
  { value: 'products', label: 'Productos' },
  { value: 'employment', label: 'Empleo' },
  { value: 'rentals', label: 'Rentas' },
];

export default function MapExplorePage() {
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [radiusKm, setRadiusKm] = useState(50);
  const [showNearby, setShowNearby] = useState(false);

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const { isFavorite, toggle } = useFavorites(user?.email);

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ['allListingsMap'],
    queryFn: () => base44.entities.Listing.filter({ status: 'active' }),
  });

  const [geocodedListings, setGeocodedListings] = useState([]);
  const [geocoding, setGeocoding] = useState(false);

  useEffect(() => {
    if (listings.length === 0) return;

    const withCoords = listings.filter(l => l.latitude && l.longitude);
    const withoutCoords = listings.filter(l => !l.latitude || !l.longitude);

    if (withoutCoords.length === 0) {
      setGeocodedListings(withCoords);
      return;
    }

    setGeocoding(true);
    const geocodeOne = async (listing) => {
      const parts = [listing.city, listing.state, listing.postal_code, listing.country].filter(Boolean);
      if (parts.length === 0) return null;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(parts.join(', '))}&format=json&limit=1`);
        const data = await res.json();
        if (data && data.length > 0) {
          return { ...listing, latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) };
        }
      } catch {}
      return null;
    };

    // Geocode in sequence with small delay to respect Nominatim rate limit
    (async () => {
      const results = [...withCoords];
      for (const listing of withoutCoords) {
        const geocoded = await geocodeOne(listing);
        if (geocoded) results.push(geocoded);
        await new Promise(r => setTimeout(r, 300));
      }
      setGeocodedListings(results);
      setGeocoding(false);
    })();
  }, [listings]);

  const listingsWithCoords = useMemo(() => geocodedListings, [geocodedListings]);

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2)**2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  };

  const filtered = useMemo(() => {
    let result = listingsWithCoords;
    if (filterType !== 'all') result = result.filter(l => l.listing_type === filterType);
    if (filterCategory !== 'all') result = result.filter(l => l.category === filterCategory);
    if (showNearby && userLocation) {
      result = result.filter(l => getDistance(userLocation[0], userLocation[1], l.latitude, l.longitude) <= radiusKm);
    }
    return result;
  }, [listingsWithCoords, filterType, filterCategory, showNearby, userLocation, radiusKm]);

  const handleLocate = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
        setLocating(false);
        setShowNearby(true);
      },
      () => {
        setLocating(false);
        alert('No se pudo obtener tu ubicación. Verifica los permisos del navegador.');
      }
    );
  };

  const formatPrice = (l) => {
    if (!l.price && !l.price_min) return 'A convenir';
    if (l.price_type === 'range' && l.price_min && l.price_max) return `$${l.price_min.toLocaleString()} - $${l.price_max.toLocaleString()}`;
    return l.price ? `$${l.price.toLocaleString()} ${l.currency || ''}` : 'A convenir';
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      {/* Header */}
      <div className="bg-slate-900 text-white px-4 py-4 border-b border-slate-700">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-teal-400" />
            <h1 className="text-xl font-bold">Mapa Interactivo</h1>
            <Badge className="bg-teal-500/20 text-teal-300 border-teal-500/30">
              {filtered.length} en mapa
            </Badge>
            {geocoding && (
              <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" /> Geocodificando...
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap gap-2 ml-auto items-center">
            {/* Tipo */}
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-36 bg-slate-800 border-slate-600 text-white h-9">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="offer">Ofertas</SelectItem>
                <SelectItem value="demand">Demandas</SelectItem>
              </SelectContent>
            </Select>

            {/* Categoría */}
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-40 bg-slate-800 border-slate-600 text-white h-9">
                <SelectValue placeholder="Categoría" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
              </SelectContent>
            </Select>

            {/* Radio si hay ubicación */}
            {showNearby && (
              <Select value={String(radiusKm)} onValueChange={v => setRadiusKm(Number(v))}>
                <SelectTrigger className="w-32 bg-slate-800 border-slate-600 text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 km</SelectItem>
                  <SelectItem value="25">25 km</SelectItem>
                  <SelectItem value="50">50 km</SelectItem>
                  <SelectItem value="100">100 km</SelectItem>
                  <SelectItem value="250">250 km</SelectItem>
                </SelectContent>
              </Select>
            )}

            {/* Geolocalizar */}
            {showNearby ? (
              <Button size="sm" variant="outline" className="border-slate-600 text-white hover:bg-slate-700 h-9"
                onClick={() => setShowNearby(false)}>
                <X className="w-4 h-4 mr-1" /> Quitar radio
              </Button>
            ) : (
              <Button size="sm" onClick={handleLocate} disabled={locating}
                className="bg-teal-600 hover:bg-teal-700 text-white h-9">
                {locating ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Navigation className="w-4 h-4 mr-1" />}
                Mi ubicación
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="flex-1 relative" style={{ minHeight: 'calc(100vh - 120px)' }}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-10 h-10 animate-spin text-teal-400" />
          </div>
        ) : (
          <MapContainer
            center={userLocation || [13.7942, -88.8965]}
            zoom={userLocation ? 10 : 7}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap"
            />
            <FlyToLocation coords={userLocation} />

            {/* User location marker */}
            {userLocation && (
              <>
                <Marker position={userLocation} icon={userLocationIcon}>
                  <Popup><strong>Tu ubicación actual</strong></Popup>
                </Marker>
                {showNearby && (
                  <Circle center={userLocation} radius={radiusKm * 1000}
                    pathOptions={{ color: '#3B82F6', fillColor: '#3B82F6', fillOpacity: 0.08, weight: 2 }} />
                )}
              </>
            )}

            {/* Listing markers */}
            {filtered.map(listing => (
              <Marker key={listing.id} position={[listing.latitude, listing.longitude]}
                icon={createIcon(listing.listing_type)}>
                <Popup maxWidth={280}>
                  <div className="p-1 min-w-[240px]">
                    {listing.images?.[0] && (
                      <img src={listing.images[0]} alt={listing.title} className="w-full h-28 object-cover rounded-lg mb-2" />
                    )}
                    <div className="flex gap-1 mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold text-white ${listing.listing_type === 'offer' ? 'bg-teal-500' : 'bg-amber-500'}`}>
                        {listing.listing_type === 'offer' ? 'Oferta' : 'Demanda'}
                      </span>
                    </div>
                    <h3 className="font-semibold text-sm text-slate-900 mb-1 line-clamp-2">{listing.title}</h3>
                    <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                      <span>📍</span> {listing.city || listing.postal_code}
                    </p>
                    <p className="font-bold text-slate-800 mb-3">{formatPrice(listing)}</p>
                    <div className="flex gap-2">
                      <Link to={createPageUrl(`ListingDetail?id=${listing.id}`)} className="flex-1">
                        <button className="w-full bg-slate-900 text-white text-xs py-1.5 rounded-lg flex items-center justify-center gap-1 hover:bg-slate-700">
                          <Eye className="w-3 h-3" /> Ver detalle
                        </button>
                      </Link>
                      <button
                        onClick={() => toggle(listing)}
                        className={`p-1.5 rounded-lg border transition-colors ${isFavorite(listing.id) ? 'bg-red-50 border-red-300' : 'border-slate-200 hover:border-red-300'}`}
                      >
                        <Heart className={`w-4 h-4 ${isFavorite(listing.id) ? 'fill-red-500 text-red-500' : 'text-slate-400'}`} />
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}

        {/* Empty state overlay */}
        {!isLoading && listingsWithCoords.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Card className="shadow-xl max-w-sm mx-4">
              <CardContent className="p-6 text-center">
                <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-600 font-medium">No hay publicaciones con coordenadas aún</p>
                <p className="text-sm text-slate-400 mt-1">Las publicaciones aparecerán aquí cuando tengan ubicación asignada</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}