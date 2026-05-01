import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, Mail, Phone, Camera, Loader2, Save, 
  Package, TrendingUp, DollarSign, Eye, Edit2, Heart
} from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { useFavorites } from '../hooks/useFavorites';

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    bio: '',
    profile_picture: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        phone: user.phone || '',
        bio: user.bio || '',
        profile_picture: user.profile_picture || ''
      });
    }
  }, [user]);

  const { data: myListings = [] } = useQuery({
    queryKey: ['myListings', user?.email],
    queryFn: () => base44.entities.Listing.filter({ owner_email: user.email }),
    enabled: !!user?.email,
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

  const updateProfileMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setIsEditing(false);
      toast.success('Perfil actualizado exitosamente');
    },
    onError: () => {
      toast.error('Error al actualizar el perfil');
    }
  });

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setFormData(prev => ({ ...prev, profile_picture: file_url }));
        setUploading(false);
      } catch (error) {
        setUploading(false);
        toast.error('Error al subir la imagen');
      }
    }
  };

  const handleSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const { favorites } = useFavorites(user?.email);
  const activeListings = myListings.filter(l => l.status === 'active').length;
  const totalViews = myListings.reduce((sum, l) => sum + (l.views_count || 0), 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Mi Perfil</h1>
          <p className="text-slate-600">Gestiona tu información y revisa tu actividad</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <h2 className="text-xl font-bold text-slate-900">Información Personal</h2>
                  {!isEditing ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditing(true)}
                      className="gap-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      Editar
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsEditing(false);
                          setFormData({
                            full_name: user.full_name || '',
                            phone: user.phone || '',
                            bio: user.bio || '',
                            profile_picture: user.profile_picture || ''
                          });
                        }}
                      >
                        Cancelar
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleSave}
                        disabled={updateProfileMutation.isPending}
                        className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700"
                      >
                        {updateProfileMutation.isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Save className="w-4 h-4 mr-2" />
                        )}
                        Guardar
                      </Button>
                    </div>
                  )}
                </div>

                <div className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Avatar className="w-24 h-24">
                        <AvatarImage src={formData.profile_picture} />
                        <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-500 text-white text-2xl">
                          {user?.full_name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      {isEditing && (
                        <label className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center cursor-pointer hover:bg-slate-50">
                          <Camera className="w-4 h-4 text-slate-600" />
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          {uploading && (
                            <div className="absolute inset-0 bg-white bg-opacity-90 rounded-full flex items-center justify-center">
                              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            </div>
                          )}
                        </label>
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-lg">{user?.full_name}</h3>
                      <p className="text-slate-500">{user?.email}</p>
                      <Badge className="mt-2 bg-slate-800 text-white">
                        {user?.role === 'admin' ? 'Administrador' : 'Usuario'}
                      </Badge>
                    </div>
                  </div>

                  {/* Form Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">Nombre completo</Label>
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                        disabled={!isEditing}
                        className="bg-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        value={user?.email}
                        disabled
                        className="bg-slate-50"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="phone">Teléfono</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        disabled={!isEditing}
                        placeholder="+503 1234 5678"
                        className="bg-white"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="bio">Biografía</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                        disabled={!isEditing}
                        placeholder="Cuéntanos sobre ti..."
                        rows={4}
                        className="bg-white"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Activity Summary */}
          <div className="space-y-6">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <h3 className="font-bold text-slate-900 mb-4">Resumen de Actividad</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <Package className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Publicaciones</p>
                      <p className="text-xl font-bold text-slate-900">{myListings.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <Package className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Activas</p>
                      <p className="text-xl font-bold text-slate-900">{activeListings}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                      <Eye className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Vistas totales</p>
                      <p className="text-xl font-bold text-slate-900">{totalViews}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Ofertas recibidas</p>
                      <p className="text-xl font-bold text-slate-900">{receivedOffers.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-cyan-100 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-cyan-600" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Ofertas enviadas</p>
                      <p className="text-xl font-bold text-slate-900">{myOffers.length}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                      <Heart className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <p className="text-sm text-slate-500">Favoritos</p>
                      <p className="text-xl font-bold text-slate-900">{favorites.length}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Favorites Section */}
        {favorites.length > 0 && (
          <div className="mt-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500 fill-red-500" />
                    <h2 className="text-xl font-bold text-slate-900">Mis Favoritos</h2>
                    <Badge className="bg-red-100 text-red-700">{favorites.length}</Badge>
                  </div>
                  <Link to={createPageUrl('Explore')}>
                    <Button variant="outline" size="sm">Ver todos los listados</Button>
                  </Link>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {favorites.map(fav => (
                    <Link key={fav.id} to={createPageUrl(`ListingDetail?id=${fav.listing_id}`)}>
                      <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50 transition-all group">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${fav.listing_type === 'offer' ? 'bg-teal-100' : 'bg-amber-100'}`}>
                          <Heart className="w-5 h-5 text-red-400 fill-red-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 text-sm line-clamp-1 group-hover:text-red-700">{fav.listing_title}</p>
                          <div className="flex gap-1 mt-1">
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${fav.listing_type === 'offer' ? 'bg-teal-100 text-teal-700' : 'bg-amber-100 text-amber-700'}`}>
                              {fav.listing_type === 'offer' ? 'Oferta' : 'Demanda'}
                            </span>
                          </div>
                        </div>
                        <Eye className="w-4 h-4 text-slate-400 ml-auto flex-shrink-0 group-hover:text-red-500" />
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}