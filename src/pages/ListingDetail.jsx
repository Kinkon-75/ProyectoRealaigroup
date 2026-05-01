import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, Calendar, Eye, Heart, Share2, Flag,
  MessageSquare, DollarSign, ArrowLeft, Phone,
  Mail, User, Building2, Tag, ChevronLeft, ChevronRight,
  AlertCircle, Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion, AnimatePresence } from 'framer-motion';
import OfferForm from '../components/offers/OfferForm';
import PropertyMap from '../components/map/PropertyMap';
import { toast } from 'sonner';

const categoryLabels = {
  real_estate: 'Inmobiliario',
  services: 'Servicios',
  products: 'Productos',
  employment: 'Empleo',
  rentals: 'Rentas',
  other: 'Otro'
};

export default function ListingDetailPage() {
  const urlParams = new URLSearchParams(window.location.search);
  const listingId = urlParams.get('id');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: membership } = useQuery({
    queryKey: ['currentMembership', user?.email],
    queryFn: async () => {
      const memberships = await base44.entities.Membership.filter({ user_email: user.email, status: 'active' });
      return memberships[0];
    },
    enabled: !!user?.email,
  });

  const { data: listing, isLoading, error } = useQuery({
    queryKey: ['listing', listingId],
    queryFn: () => base44.entities.Listing.filter({ id: listingId }),
    select: (data) => data[0],
    enabled: !!listingId,
  });

  const { data: relatedListings = [] } = useQuery({
    queryKey: ['relatedListings', listing?.category, listing?.postal_code],
    queryFn: () => base44.entities.Listing.filter({ 
      category: listing.category, 
      status: 'active' 
    }),
    enabled: !!listing,
    select: (data) => data.filter(l => l.id !== listingId).slice(0, 3),
  });

  const { data: offers = [] } = useQuery({
    queryKey: ['listingOffers', listingId],
    queryFn: () => base44.entities.Offer.filter({ listing_id: listingId }),
    enabled: !!listingId,
  });

  // Increment view count
  useEffect(() => {
    if (listing) {
      base44.entities.Listing.update(listing.id, {
        views_count: (listing.views_count || 0) + 1
      });
    }
  }, [listing?.id]);

  const createOfferMutation = useMutation({
    mutationFn: (data) => base44.entities.Offer.create(data),
    onSuccess: () => {
      toast.success('¡Oferta enviada exitosamente!');
      setShowOfferForm(false);
      queryClient.invalidateQueries(['listingOffers', listingId]);
    },
    onError: () => {
      toast.error('Error al enviar la oferta');
    },
  });

  const formatPrice = () => {
    if (!listing.price && !listing.price_min) return 'A convenir';
    if (listing.price_type === 'range' && listing.price_min && listing.price_max) {
      return `$${listing.price_min.toLocaleString()} - $${listing.price_max.toLocaleString()}`;
    }
    return listing.price ? `$${listing.price.toLocaleString()}` : 'A convenir';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Listado no encontrado</h1>
        <p className="text-slate-500 mb-4">El listado que buscas no existe o fue eliminado</p>
        <Link to={createPageUrl('Explore')}>
          <Button>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a explorar
          </Button>
        </Link>
      </div>
    );
  }

  const images = listing.images?.length > 0 ? listing.images : [
    'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800'
  ];

  const isOwner = user?.email === listing.owner_email;
  const hasActiveMembership = membership?.status === 'active';
  const canViewFullDetails = isOwner || hasActiveMembership;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Back button */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to={createPageUrl('Explore')} className="inline-flex items-center text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a resultados
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery */}
            <Card className="overflow-hidden border-0 shadow-lg">
              <div className="relative aspect-video">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentImageIndex}
                    src={images[currentImageIndex]}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                </AnimatePresence>
                
                {images.length > 1 && (
                  <>
                    <button
                      onClick={() => setCurrentImageIndex(prev => prev === 0 ? images.length - 1 : prev - 1)}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 rounded-full shadow-lg hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setCurrentImageIndex(prev => prev === images.length - 1 ? 0 : prev + 1)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/90 rounded-full shadow-lg hover:bg-white transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                    
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-2 h-2 rounded-full transition-all ${
                            index === currentImageIndex 
                              ? 'bg-white w-6' 
                              : 'bg-white/50 hover:bg-white/80'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </Card>

            {/* Details */}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <Badge className={`${
                    listing.listing_type === 'offer' 
                      ? 'bg-teal-500 hover:bg-teal-600' 
                      : 'bg-amber-500 hover:bg-amber-600'
                  } text-white`}>
                    {listing.listing_type === 'offer' ? 'Oferta' : 'Demanda'}
                  </Badge>
                  <Badge variant="outline">
                    {categoryLabels[listing.category] || listing.category}
                  </Badge>
                  {listing.price_type === 'negotiable' && (
                    <Badge variant="outline" className="border-green-500 text-green-600">
                      Negociable
                    </Badge>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
                  {listing.title}
                </h1>

                <div className="flex flex-wrap gap-4 text-sm text-slate-500 mb-6">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-teal-500" />
                    CP: {listing.postal_code}
                    {listing.city && `, ${listing.city}`}
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4" />
                    {listing.views_count || 0} vistas
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {listing.created_date && format(new Date(listing.created_date), "d 'de' MMMM, yyyy", { locale: es })}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl mb-6">
                  <p className="text-sm text-slate-500 mb-1">Precio</p>
                  <p className="text-3xl font-bold text-slate-900">
                    {formatPrice()}
                    {listing.currency && listing.price && (
                      <span className="text-lg font-normal text-slate-400 ml-2">
                        {listing.currency}
                      </span>
                    )}
                  </p>
                </div>

                {listing.description && (
                  <div className="prose prose-slate max-w-none">
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">Descripción</h3>
                    <p className="text-slate-600 whitespace-pre-line">
                      {canViewFullDetails 
                        ? listing.description 
                        : listing.description.slice(0, 150) + (listing.description.length > 150 ? '...' : '')
                      }
                    </p>
                    {!canViewFullDetails && listing.description.length > 150 && (
                      <div className="mt-2 p-3 bg-slate-50 border rounded-lg">
                        <p className="text-sm text-slate-600">
                          <span className="font-semibold">Descripción limitada.</span> Activa una membresía para ver el contenido completo.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-3 mt-6 pt-6 border-t">
                  <Button variant="outline" className="flex-1">
                    <Heart className="w-4 h-4 mr-2" />
                    Guardar
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Share2 className="w-4 h-4 mr-2" />
                    Compartir
                  </Button>
                  <Button variant="outline" size="icon">
                    <Flag className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Map */}
            <Card className="border-0 shadow-lg overflow-hidden">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-teal-600" />
                  Ubicación
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 px-4 pb-4">
                <PropertyMap listing={listing} height="320px" />
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card className="border-0 shadow-lg sticky top-4">
              <CardContent className="p-6">
                {canViewFullDetails ? (
                  <>
                    <div className="flex items-center gap-4 mb-6">
                      <Avatar className="w-14 h-14">
                        <AvatarFallback className="bg-slate-200 text-slate-700 text-lg">
                          {listing.owner_name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {listing.owner_name || 'Usuario'}
                        </p>
                        <p className="text-sm text-slate-500">Publicador</p>
                      </div>
                    </div>

                    {!isOwner && (
                      <div className="space-y-3">
                        <Button 
                          className="w-full bg-slate-800 hover:bg-slate-900"
                          onClick={() => setShowOfferForm(!showOfferForm)}
                        >
                          <DollarSign className="w-4 h-4 mr-2" />
                          Hacer una oferta
                        </Button>
                        <Button variant="outline" className="w-full">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Enviar mensaje
                        </Button>
                        <div className="pt-3 border-t space-y-2">
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Phone className="w-4 h-4" />
                            <a href={`tel:${listing.owner_phone}`} className="hover:text-teal-600">
                              {listing.owner_phone || 'No disponible'}
                            </a>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Mail className="w-4 h-4" />
                            <a href={`mailto:${listing.owner_email}`} className="hover:text-teal-600">
                              {listing.owner_email || 'No disponible'}
                            </a>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-6">
                    <div className="flex items-center gap-4 mb-6">
                      <Avatar className="w-14 h-14">
                        <AvatarFallback className="bg-slate-200 text-slate-700 text-lg">
                          {listing.owner_name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-slate-900 line-through decoration-2 decoration-slate-400">
                          {listing.owner_name || 'Usuario'}
                        </p>
                        <p className="text-sm text-slate-500">Publicador</p>
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Phone className="w-4 h-4" />
                        <span className="line-through">+503 ••• ••••</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Mail className="w-4 h-4" />
                        <span className="line-through">••••••@••••.com</span>
                      </div>
                    </div>

                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg mb-4">
                      <p className="text-sm text-amber-800 font-medium mb-1">
                        🔒 Contenido bloqueado
                      </p>
                      <p className="text-xs text-amber-700">
                        Activa una membresía para ver contactos y hacer ofertas
                      </p>
                    </div>

                    <Link to={createPageUrl('Pricing')}>
                      <Button className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700">
                        Ver planes de membresía
                      </Button>
                    </Link>
                  </div>
                )}

                {isOwner && (
                  <div className="p-3 bg-slate-50 rounded-lg text-center text-sm text-slate-600">
                    Esta es tu publicación
                  </div>
                )}

                <AnimatePresence>
                  {showOfferForm && user && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4"
                    >
                      <OfferForm
                        listing={listing}
                        user={user}
                        onSubmit={(data) => createOfferMutation.mutate(data)}
                        isLoading={createOfferMutation.isPending}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            {/* Offers received */}
            {isOwner && offers.length > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">
                    Ofertas recibidas ({offers.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {offers.map((offer) => (
                    <div key={offer.id} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <p className="font-medium">{offer.from_name}</p>
                        <Badge className={
                          offer.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          offer.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }>
                          {offer.status === 'pending' ? 'Pendiente' :
                           offer.status === 'accepted' ? 'Aceptada' : 'Rechazada'}
                        </Badge>
                      </div>
                      <p className="text-lg font-bold text-teal-600">
                        ${offer.amount?.toLocaleString()} {offer.currency}
                      </p>
                      {offer.message && (
                        <p className="text-sm text-slate-500 mt-1">{offer.message}</p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Related Listings */}
        {relatedListings.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">
              Publicaciones similares
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              {relatedListings.map((related) => (
                <Link key={related.id} to={createPageUrl(`ListingDetail?id=${related.id}`)}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    <img 
                      src={related.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=400'} 
                      alt={related.title}
                      className="w-full h-32 object-cover"
                    />
                    <CardContent className="p-4">
                      <Badge className={`${
                        related.listing_type === 'offer' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'
                      } mb-2`}>
                        {related.listing_type === 'offer' ? 'Oferta' : 'Demanda'}
                      </Badge>
                      <h3 className="font-semibold text-slate-900 line-clamp-1">{related.title}</h3>
                      <p className="text-sm text-slate-500">CP: {related.postal_code}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}