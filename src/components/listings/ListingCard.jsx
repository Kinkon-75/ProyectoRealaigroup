import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Eye, Calendar, Heart, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { useFavorites } from '../../hooks/useFavorites';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const categoryLabels = {
  real_estate: 'Inmobiliario',
  services: 'Servicios',
  products: 'Productos',
  employment: 'Empleo',
  rentals: 'Rentas',
  other: 'Otro'
};

const categoryIcons = {
  real_estate: '🏠',
  services: '🔧',
  products: '📦',
  employment: '💼',
  rentals: '🔑',
  other: '📋'
};

export default function ListingCard({ listing, onHover, isHighlighted = false }) {
  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me(), retry: false });
  const { isFavorite, toggle } = useFavorites(user?.email);

  const formatPrice = () => {
    if (!listing.price && !listing.price_min) return 'A convenir';
    if (listing.price_type === 'range' && listing.price_min && listing.price_max) {
      return `$${listing.price_min.toLocaleString()} - $${listing.price_max.toLocaleString()}`;
    }
    return listing.price ? `$${listing.price.toLocaleString()}` : 'A convenir';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onMouseEnter={() => onHover && onHover(listing.id)}
      onMouseLeave={() => onHover && onHover(null)}
    >
      <Card className={`overflow-hidden transition-all duration-300 ${
        isHighlighted 
          ? 'ring-2 ring-teal-500 shadow-xl' 
          : 'hover:shadow-xl'
      }`}>
        <div className="relative">
          {listing.images?.[0] ? (
            <img 
              src={listing.images[0]} 
              alt={listing.title}
              className="w-full h-48 object-cover"
            />
          ) : (
            <div className="w-full h-48 bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
              <span className="text-5xl">{categoryIcons[listing.category] || '📋'}</span>
            </div>
          )}
          
          <div className="absolute top-3 left-3 flex gap-2">
            <Badge className={`${
              listing.listing_type === 'offer' 
                ? 'bg-teal-500 hover:bg-teal-600' 
                : 'bg-amber-500 hover:bg-amber-600'
            } text-white shadow-lg`}>
              {listing.listing_type === 'offer' ? 'Oferta' : 'Demanda'}
            </Badge>
            {listing.is_featured && (
              <Badge className="bg-violet-500 hover:bg-violet-600 text-white shadow-lg">
                <TrendingUp className="w-3 h-3 mr-1" />
                Destacado
              </Badge>
            )}
          </div>
          
          <button
            onClick={(e) => { e.preventDefault(); toggle(listing); }}
            className={`absolute top-3 right-3 p-2 backdrop-blur-sm rounded-full shadow-lg transition-colors ${isFavorite(listing.id) ? 'bg-red-50' : 'bg-white/90 hover:bg-white'}`}
          >
            <Heart className={`w-4 h-4 transition-colors ${isFavorite(listing.id) ? 'fill-red-500 text-red-500' : 'text-slate-400 hover:text-red-500'}`} />
          </button>
        </div>
        
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs font-normal">
              {categoryIcons[listing.category]} {categoryLabels[listing.category] || listing.category}
            </Badge>
          </div>
          
          <h3 className="font-semibold text-slate-900 line-clamp-2 mb-2 min-h-[48px]">
            {listing.title}
          </h3>
          
          <div className="flex items-center text-sm text-slate-500 mb-3">
            <MapPin className="w-4 h-4 mr-1.5 text-teal-500" />
            <span>CP: {listing.postal_code}</span>
            {listing.city && <span className="ml-1">• {listing.city}</span>}
          </div>
          
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div>
              <p className="text-xs text-slate-400 mb-0.5">Precio</p>
              <p className="font-bold text-lg text-slate-900">{formatPrice()}</p>
              {listing.currency && listing.price && (
                <p className="text-xs text-slate-400">{listing.currency}</p>
              )}
            </div>
            
            <Link to={createPageUrl(`ListingDetail?id=${listing.id}`)}>
              <Button className="bg-slate-900 hover:bg-slate-800 text-white">
                <Eye className="w-4 h-4 mr-2" />
                Ver detalle
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 text-xs text-slate-400">
            <div className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {listing.views_count || 0} vistas
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {listing.created_date && format(new Date(listing.created_date), 'dd MMM yyyy', { locale: es })}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}