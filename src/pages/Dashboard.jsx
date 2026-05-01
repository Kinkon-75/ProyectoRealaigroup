import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, Eye, DollarSign, TrendingUp, Package, 
  MoreVertical, Trash2, PauseCircle, PlayCircle, 
  Loader2, CheckCircle2, Crown, Sparkles, Star,
  BarChart3, ArrowRight, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { motion } from 'framer-motion';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DashboardPage() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: myListings = [], isLoading: listingsLoading } = useQuery({
    queryKey: ['myListings', user?.email],
    queryFn: () => base44.entities.Listing.filter({ owner_email: user.email }),
    enabled: !!user?.email,
  });

  const updateListingMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Listing.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myListings'] }),
  });

  const deleteListingMutation = useMutation({
    mutationFn: (id) => base44.entities.Listing.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['myListings'] }),
  });

  const { data: myOffers = [] } = useQuery({
    queryKey: ['myOffers', user?.email],
    queryFn: () => base44.entities.Offer.filter({ from_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: receivedOffers = [] } = useQuery({
    queryKey: ['receivedOffers', user?.email],
    queryFn: () => base44.entities.Offer.filter({ to_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: membership } = useQuery({
    queryKey: ['myMembership', user?.email],
    queryFn: async () => {
      const memberships = await base44.entities.Membership.filter({ user_email: user.email });
      return memberships[0];
    },
    enabled: !!user?.email,
  });

  const handleMarkAsSold = (listing) => updateListingMutation.mutate({ id: listing.id, data: { status: 'closed' } });
  const handleDelete = (listing) => { if (confirm('¿Eliminar esta publicación?')) deleteListingMutation.mutate(listing.id); };
  const handleToggleStatus = (listing) => {
    updateListingMutation.mutate({ id: listing.id, data: { status: listing.status === 'active' ? 'paused' : 'active' } });
  };

  const activeListings = myListings.filter(l => l.status === 'active');
  const totalViews = myListings.reduce((sum, l) => sum + (l.views_count || 0), 0);
  const pendingOffers = receivedOffers.filter(o => o.status === 'pending');

  const planInfo = {
    basic: { name: 'Básico', color: 'from-blue-500 to-cyan-500', icon: Zap, limit: '5 publicaciones', limitNum: 5 },
    professional: { name: 'Profesional', color: 'from-purple-500 to-indigo-500', icon: Star, limit: 'Ilimitado', limitNum: null },
    enterprise: { name: 'Empresarial', color: 'from-yellow-500 to-amber-500', icon: Crown, limit: 'Ilimitado + Exclusivo', limitNum: null },
  };
  const currentPlan = membership ? planInfo[membership.plan] : null;

  if (userLoading || listingsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-purple-500 mx-auto mb-3" />
          <p className="text-purple-600 font-medium">Cargando tu Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-800 via-purple-800 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-indigo-300 text-sm font-medium mb-1">Panel de Control</p>
              <h1 className="text-3xl sm:text-4xl font-bold">
                ¡Hola, {user?.full_name?.split(' ')[0] || 'Usuario'}! 👋
              </h1>
              <p className="text-indigo-200 mt-1">Gestiona tus publicaciones y oportunidades</p>
            </div>
            <div className="flex gap-3">
              {membership?.plan === 'enterprise' && (
                <Link to={createPageUrl('EnterpriseDashboard')}>
                  <Button className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold shadow-lg">
                    <Crown className="w-4 h-4 mr-2" />
                    Dashboard Pro
                  </Button>
                </Link>
              )}
              <Link to={createPageUrl('CreateListing')}>
                <Button className="bg-white text-indigo-800 hover:bg-indigo-50 font-bold shadow-lg">
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva publicación
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Publicaciones activas', value: activeListings.length, icon: Package, gradient: 'from-purple-500 to-indigo-600', bg: 'bg-purple-50', iconColor: 'text-purple-600' },
            { label: 'Vistas totales', value: totalViews, icon: Eye, gradient: 'from-blue-500 to-cyan-600', bg: 'bg-blue-50', iconColor: 'text-blue-600' },
            { label: 'Ofertas recibidas', value: receivedOffers.length, icon: DollarSign, gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', iconColor: 'text-violet-600', badge: pendingOffers.length > 0 ? pendingOffers.length : null },
            { label: 'Mis ofertas', value: myOffers.length, icon: TrendingUp, gradient: 'from-indigo-500 to-blue-600', bg: 'bg-indigo-50', iconColor: 'text-indigo-600' },
          ].map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="border-0 shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                <div className={`h-1.5 bg-gradient-to-r ${stat.gradient}`} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                      {stat.badge && <Badge className="mt-1 bg-amber-100 text-amber-700 text-xs">{stat.badge} pendientes</Badge>}
                    </div>
                    <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}>
                      <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Membership Card */}
        {membership ? (
          <Card className="border-0 shadow-lg overflow-hidden">
            <div className={`bg-gradient-to-r ${currentPlan?.color || 'from-slate-600 to-slate-800'} p-6 text-white`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                    {currentPlan && <currentPlan.icon className="w-7 h-7 text-white" />}
                  </div>
                  <div>
                    <p className="text-white/70 text-sm">Membresía activa</p>
                    <h3 className="text-2xl font-bold">Plan {currentPlan?.name}</h3>
                    <p className="text-white/80 text-sm">{currentPlan?.limit} • {membership.billing_cycle === 'annual' ? 'Anual' : 'Mensual'}</p>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  {membership.expires_at && (
                    <p className="text-white/70 text-xs">Vence el</p>
                  )}
                  {membership.expires_at && (
                    <p className="text-white font-semibold">{format(new Date(membership.expires_at), "d MMM yyyy", { locale: es })}</p>
                  )}
                  <Link to={createPageUrl('Pricing')}>
                    <Button size="sm" className="mt-2 bg-white/20 hover:bg-white/30 text-white border-0">
                      Mejorar plan <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>
                </div>
              </div>
              {membership.plan === 'basic' && (
                <div className="mt-4 bg-white/10 rounded-xl p-3">
                  <p className="text-sm text-white/80">Uso de publicaciones: <span className="font-bold text-white">{activeListings.length}/5</span></p>
                  <div className="mt-2 bg-white/20 rounded-full h-2">
                    <div className="bg-white rounded-full h-2 transition-all" style={{ width: `${Math.min((activeListings.length / 5) * 100, 100)}%` }} />
                  </div>
                </div>
              )}
            </div>
          </Card>
        ) : (
          <Card className="border-0 shadow-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
            <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center"><Sparkles className="w-6 h-6 text-white" /></div>
                <div>
                  <h3 className="font-bold text-lg">Sin membresía activa</h3>
                  <p className="text-indigo-200 text-sm">Activa un plan para publicar y acceder a todas las funciones</p>
                </div>
              </div>
              <Link to={createPageUrl('Pricing')}>
                <Button className="bg-white text-indigo-700 hover:bg-indigo-50 font-bold shadow-lg whitespace-nowrap">
                  Ver planes →
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Enterprise Quick Access */}
        {membership?.plan === 'enterprise' && (
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: BarChart3, label: 'Analítica Avanzada', desc: 'Reportes de mercado en tiempo real', color: 'from-amber-400 to-orange-500', link: 'EnterpriseDashboard' },
              { icon: Sparkles, label: 'Super Agente IA', desc: 'Contratos, facturas y más', color: 'from-purple-500 to-indigo-600', link: 'SuperAgent' },
              { icon: Crown, label: 'Dashboard Exclusivo', desc: 'Gestión empresarial avanzada', color: 'from-yellow-500 to-amber-500', link: 'EnterpriseDashboard' },
            ].map((item, i) => (
              <Link key={i} to={createPageUrl(item.link)}>
                <Card className="border-0 shadow-md hover:shadow-xl transition-all cursor-pointer group overflow-hidden">
                  <div className={`bg-gradient-to-r ${item.color} p-5 text-white`}>
                    <item.icon className="w-8 h-8 mb-2 opacity-90" />
                    <h4 className="font-bold">{item.label}</h4>
                    <p className="text-sm text-white/80">{item.desc}</p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Content Tabs */}
        <Tabs defaultValue="listings" className="space-y-6">
          <TabsList className="bg-white shadow-md border border-purple-100 p-1 rounded-xl">
            <TabsTrigger value="listings" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white text-slate-600 font-medium rounded-lg transition-all">
              📋 Mis publicaciones
            </TabsTrigger>
            <TabsTrigger value="received" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white text-slate-600 font-medium rounded-lg transition-all">
              📨 Ofertas recibidas {pendingOffers.length > 0 && <span className="ml-1 bg-amber-400 text-white text-xs rounded-full px-1.5 py-0.5">{pendingOffers.length}</span>}
            </TabsTrigger>
            <TabsTrigger value="sent" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-indigo-600 data-[state=active]:text-white text-slate-600 font-medium rounded-lg transition-all">
              📤 Mis ofertas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            {myListings.length === 0 ? (
              <Card className="border-0 shadow-lg bg-white">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-10 h-10 text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">No tienes publicaciones</h3>
                  <p className="text-slate-500 mb-6">Comienza publicando tu primera oferta o demanda</p>
                  <Link to={createPageUrl('CreateListing')}>
                    <Button className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg">
                      <Plus className="w-4 h-4 mr-2" />Crear publicación
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {myListings.map((listing, i) => (
                  <motion.div key={listing.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <Card className="border-0 shadow-sm hover:shadow-lg transition-all bg-white border-l-4 border-l-purple-400">
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <img src={listing.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=200'}
                            alt={listing.title} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <Badge className={listing.listing_type === 'offer' ? 'bg-indigo-100 text-indigo-700' : 'bg-purple-100 text-purple-700'}>
                                    {listing.listing_type === 'offer' ? '📤 Oferta' : '📥 Demanda'}
                                  </Badge>
                                  <Badge variant="outline" className={
                                    listing.status === 'active' ? 'border-green-400 text-green-600 bg-green-50' :
                                    listing.status === 'paused' ? 'border-yellow-400 text-yellow-600 bg-yellow-50' :
                                    'border-blue-400 text-blue-600 bg-blue-50'
                                  }>
                                    {listing.status === 'active' ? '✓ Activo' : listing.status === 'paused' ? '⏸ Pausado' : '✓ Vendido'}
                                  </Badge>
                                </div>
                                <h3 className={`font-semibold ${listing.status === 'closed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{listing.title}</h3>
                                <p className="text-sm text-slate-400">CP: {listing.postal_code}{listing.city && ` • ${listing.city}`}</p>
                              </div>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-700">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  {listing.status !== 'closed' && (
                                    <DropdownMenuItem onClick={() => handleMarkAsSold(listing)}>
                                      <CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />Marcar vendido
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuItem onClick={() => handleToggleStatus(listing)}>
                                    {listing.status === 'active' ? <><PauseCircle className="w-4 h-4 mr-2 text-yellow-500" />Pausar</> : <><PlayCircle className="w-4 h-4 mr-2 text-green-500" />Activar</>}
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleDelete(listing)} className="text-red-600">
                                    <Trash2 className="w-4 h-4 mr-2" />Eliminar
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              <span className="flex items-center gap-1 text-slate-400"><Eye className="w-3.5 h-3.5" />{listing.views_count || 0}</span>
                              <span className="flex items-center gap-1 text-slate-400"><DollarSign className="w-3.5 h-3.5" />{listing.offers_count || 0} ofertas</span>
                              {listing.price && <span className="font-bold text-purple-700">{listing.currency === 'USD' ? '$' : '€'}{listing.price.toLocaleString()}</span>}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="received">
            {receivedOffers.length === 0 ? (
              <Card className="border-0 shadow-lg bg-white">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <DollarSign className="w-10 h-10 text-blue-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Sin ofertas recibidas</h3>
                  <p className="text-slate-500">Las ofertas por tus publicaciones aparecerán aquí</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {receivedOffers.map((offer) => (
                  <Card key={offer.id} className="border-0 shadow-sm bg-white border-l-4 border-l-blue-400 hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-semibold text-slate-900">{offer.from_name}</p>
                          <p className="text-sm text-slate-500 mb-1">{offer.listing_title}</p>
                          <p className="text-xl font-bold text-indigo-700">{offer.currency === 'USD' ? '$' : '€'}{offer.amount?.toLocaleString()} {offer.currency}</p>
                          {offer.message && <p className="text-sm text-slate-600 mt-2 bg-slate-50 p-2 rounded-lg">{offer.message}</p>}
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <Badge className={offer.status === 'pending' ? 'bg-amber-100 text-amber-700' : offer.status === 'accepted' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {offer.status === 'pending' ? '⏳ Pendiente' : offer.status === 'accepted' ? '✓ Aceptada' : '✗ Rechazada'}
                          </Badge>
                          {offer.status === 'pending' && (
                            <div className="flex gap-2">
                              <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white">Aceptar</Button>
                              <Button size="sm" variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">Rechazar</Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="sent">
            {myOffers.length === 0 ? (
              <Card className="border-0 shadow-lg bg-white">
                <CardContent className="p-12 text-center">
                  <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <TrendingUp className="w-10 h-10 text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">Sin ofertas enviadas</h3>
                  <p className="text-slate-500 mb-4">Explora publicaciones y envía tus propuestas</p>
                  <Link to={createPageUrl('Explore')}>
                    <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">Explorar →</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {myOffers.map((offer) => (
                  <Card key={offer.id} className="border-0 shadow-sm bg-white border-l-4 border-l-indigo-400 hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <Link to={createPageUrl(`ListingDetail?id=${offer.listing_id}`)} className="font-semibold text-slate-900 hover:text-indigo-600 transition-colors">
                            {offer.listing_title}
                          </Link>
                          <p className="text-xl font-bold text-purple-700 mt-1">Mi oferta: {offer.currency === 'USD' ? '$' : '€'}{offer.amount?.toLocaleString()}</p>
                          {offer.message && <p className="text-sm text-slate-600 mt-1">{offer.message}</p>}
                        </div>
                        <Badge className={
                          offer.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                          offer.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          offer.status === 'countered' ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }>
                          {offer.status === 'pending' ? '⏳ Pendiente' : offer.status === 'accepted' ? '✓ Aceptada' : offer.status === 'countered' ? '↔ Contraoferta' : '✗ Rechazada'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}