import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap, useMapEvents } from 'react-leaflet';
import { useEffect } from 'react';
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Eye, Map, Globe, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const TILE_LAYERS = {
  street: { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attribution: '&copy; OpenStreetMap', label: 'Mapa' },
  satellite: { url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attribution: '&copy; Esri', label: 'Satélite' },
};

const CATEGORIES = [
  { value: 'all', label: 'Todas' },
  { value: 'real_estate', label: 'Inmobiliario' },
  { value: 'services', label: 'Servicios' },
  { value: 'products', label: 'Productos' },
  { value: 'employment', label: 'Empleo' },
  { value: 'rentals', label: 'Rentas' },
  { value: 'other', label: 'Otro' },
];

const createCustomIcon = (type, isHighlighted = false) => {
  const color = type === 'offer' ? '#0EA5A9' : '#D4AF37';
  const size = isHighlighted ? 40 : 30;
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="width:${size}px;height:${size}px;background:${color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;"><span style="transform:rotate(45deg);color:white;font-size:${size*0.4}px;font-weight:bold;">${type === 'offer' ? 'O' : 'D'}</span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size]
  });
};

function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => { if (center) map.setView(center, zoom || 13); }, [center, zoom, map]);
  return null;
}

function MapFilterPanel({ filters, onChange, listings }) {
  const [open, setOpen] = useState(true);

  const maxPrice = useMemo(() => {
    const prices = listings.map(l => l.price || l.price_max || 0).filter(Boolean);
    return prices.length > 0 ? Math.max(...prices) : 1000000;
  }, [listings]);

  const activeCount = [
    filters.category !== 'all',
    filters.type !== 'all',
    filters.priceMax < maxPrice,
  ].filter(Boolean).length;

  const reset = () => onChange({ category: 'all', type: 'all', priceMax: maxPrice });

  return (
    <div className="absolute top-4 left-4 z-[1000] w-60">
      <div className="bg-white/97 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <button
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-center justify-between px-4 py-3 bg-slate-900 text-white font-semibold text-sm"
        >
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4" />
            Filtros del Mapa
            {activeCount > 0 && (
              <span className="bg-teal-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {activeCount}
              </span>
            )}
          </div>
          {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {open && (
          <div className="p-4 space-y-4">
            {/* Tipo */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Tipo</p>
              <div className="flex gap-1.5 flex-wrap">
                {[{ v: 'all', l: 'Todos' }, { v: 'offer', l: 'Oferta' }, { v: 'demand', l: 'Demanda' }].map(opt => (
                  <button key={opt.v} onClick={() => onChange({ ...filters, type: opt.v })}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                      filters.type === opt.v
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}>
                    {opt.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Categoría */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">Categoría</p>
              <div className="flex gap-1.5 flex-wrap">
                {CATEGORIES.map(cat => (
                  <button key={cat.value} onClick={() => onChange({ ...filters, category: cat.value })}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all border ${
                      filters.category === cat.value
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-teal-400'
                    }`}>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Precio */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">
                Precio máx: <span className="text-slate-800 font-bold">${filters.priceMax?.toLocaleString()}</span>
              </p>
              <input
                type="range"
                min={0}
                max={maxPrice}
                step={Math.max(1, Math.round(maxPrice / 100))}
                value={filters.priceMax}
                onChange={e => onChange({ ...filters, priceMax: Number(e.target.value) })}
                className="w-full accent-teal-600"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1">
                <span>$0</span>
                <span>${maxPrice.toLocaleString()}</span>
              </div>
            </div>

            {/* Reset */}
            {activeCount > 0 && (
              <button onClick={reset}
                className="w-full flex items-center justify-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium py-1.5 border border-red-200 rounded-lg hover:bg-red-50 transition-all">
                <X className="w-3.5 h-3.5" /> Limpiar filtros
              </button>
            )}

            {/* Counter */}
            <p className="text-xs text-center text-slate-400">
              Mostrando <span className="font-bold text-slate-700">{listings.length}</span> marcadores
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ListingMap({
  listings = [],
  center = [19.4326, -99.1332],
  zoom = 12,
  onMarkerClick,
  selectedId,
  showRadius,
  radiusKm = 5,
  height = "500px"
}) {
  const [hoveredId, setHoveredId] = useState(null);
  const [tileMode, setTileMode] = useState('street');

  const maxPrice = useMemo(() => {
    const prices = listings.map(l => l.price || l.price_max || 0).filter(Boolean);
    return prices.length > 0 ? Math.max(...prices) : 1000000;
  }, [listings]);

  const [filters, setFilters] = useState({ category: 'all', type: 'all', priceMax: maxPrice });

  // Sync priceMax when listings change
  useEffect(() => {
    setFilters(f => ({ ...f, priceMax: maxPrice }));
  }, [maxPrice]);

  const filteredListings = useMemo(() => {
    return listings.filter(l => {
      if (filters.type !== 'all' && l.listing_type !== filters.type) return false;
      if (filters.category !== 'all' && l.category !== filters.category) return false;
      const price = l.price || l.price_max || 0;
      if (price > 0 && price > filters.priceMax) return false;
      return true;
    });
  }, [listings, filters]);

  const formatPrice = (listing) => {
    if (!listing.price && !listing.price_min) return 'A convenir';
    if (listing.price_type === 'range' && listing.price_min && listing.price_max)
      return `$${listing.price_min.toLocaleString()} - $${listing.price_max.toLocaleString()}`;
    return listing.price ? `$${listing.price.toLocaleString()} ${listing.currency || 'USD'}` : 'A convenir';
  };

  const currentTile = TILE_LAYERS[tileMode];

  return (
    <div className="relative rounded-2xl overflow-hidden shadow-lg" style={{ height }}>
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }} className="z-0">
        <TileLayer key={tileMode} attribution={currentTile.attribution} url={currentTile.url} />
        <MapController center={center} zoom={zoom} />

        {showRadius && (
          <Circle center={center} radius={radiusKm * 1000}
            pathOptions={{ color: '#0EA5A9', fillColor: '#0EA5A9', fillOpacity: 0.1, weight: 2 }} />
        )}

        {filteredListings.map((listing) => {
          if (!listing.latitude || !listing.longitude) return null;
          const isHighlighted = selectedId === listing.id || hoveredId === listing.id;
          return (
            <Marker key={listing.id} position={[listing.latitude, listing.longitude]}
              icon={createCustomIcon(listing.listing_type, isHighlighted)}
              eventHandlers={{
                click: () => onMarkerClick && onMarkerClick(listing),
                mouseover: () => setHoveredId(listing.id),
                mouseout: () => setHoveredId(null),
              }}>
              <Popup>
                <Card className="border-0 shadow-none p-0 min-w-[240px]">
                  {listing.images?.[0] && <img src={listing.images[0]} alt={listing.title} className="w-full h-24 object-cover rounded-t-lg" />}
                  <div className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className={`text-xs ${listing.listing_type === 'offer' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>
                        {listing.listing_type === 'offer' ? 'Oferta' : 'Demanda'}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {CATEGORIES.find(c => c.value === listing.category)?.label || listing.category}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-sm line-clamp-1 mb-1">{listing.title}</h3>
                    <div className="flex items-center text-xs text-slate-500 mb-2">
                      <MapPin className="w-3 h-3 mr-1" />CP: {listing.postal_code}{listing.city && `, ${listing.city}`}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{formatPrice(listing)}</span>
                      <Link to={createPageUrl(`ListingDetail?id=${listing.id}`)}>
                        <Button size="sm" variant="outline" className="h-7 text-xs">
                          <Eye className="w-3 h-3 mr-1" />Ver
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Filter Panel */}
      <MapFilterPanel filters={filters} onChange={setFilters} listings={filteredListings} />

      {/* Tile Toggle */}
      <div className="absolute top-4 right-4 z-[1000] flex rounded-xl overflow-hidden shadow-lg border border-white/30">
        {Object.entries(TILE_LAYERS).map(([key, layer]) => (
          <button key={key} onClick={() => setTileMode(key)}
            className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-all ${
              tileMode === key ? 'bg-slate-900 text-white' : 'bg-white/90 text-slate-700 hover:bg-white'
            }`}>
            {key === 'street' ? <Map className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
            {layer.label}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg z-[1000]">
        <p className="text-xs font-medium text-slate-600 mb-2">Leyenda</p>
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-teal-500" /><span className="text-xs text-slate-600">Oferta</span></div>
          <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500" /><span className="text-xs text-slate-600">Demanda</span></div>
        </div>
      </div>
    </div>
  );
}