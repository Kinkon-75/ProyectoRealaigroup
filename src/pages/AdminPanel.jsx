import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Gift, Mail, Crown, Loader2, CheckCircle2, 
  AlertCircle, Calendar, Trash2
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminPanelPage() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [plan, setPlan] = useState('professional');
  const [duration, setDuration] = useState('annual');

  const { data: user, isLoading: loadingUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: memberships = [], isLoading: loadingMemberships } = useQuery({
    queryKey: ['complimentaryMemberships'],
    queryFn: () => base44.entities.Membership.filter({ is_complimentary: true }),
    enabled: user?.role === 'admin',
  });

  const grantMembershipMutation = useMutation({
    mutationFn: async (data) => {
      const today = new Date();
      const expiresAt = new Date(today);
      
      if (duration === 'monthly') {
        expiresAt.setMonth(expiresAt.getMonth() + 1);
      } else {
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);
      }

      return base44.entities.Membership.create({
        user_email: data.email,
        plan: data.plan,
        billing_cycle: duration,
        status: 'active',
        starts_at: today.toISOString().split('T')[0],
        expires_at: expiresAt.toISOString().split('T')[0],
        is_complimentary: true,
        granted_by: user.email,
        price_paid: 0,
        auto_renew: false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complimentaryMemberships'] });
      setEmail('');
      toast.success('Membresía gratuita otorgada exitosamente');
    },
    onError: (error) => {
      toast.error('Error al otorgar la membresía: ' + error.message);
    }
  });

  const revokeMembershipMutation = useMutation({
    mutationFn: (membershipId) => base44.entities.Membership.delete(membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['complimentaryMemberships'] });
      toast.success('Membresía revocada');
    }
  });

  const handleGrant = () => {
    if (!email.trim()) {
      toast.error('Por favor ingresa un email');
      return;
    }
    grantMembershipMutation.mutate({ email: email.trim(), plan });
  };

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Alert className="max-w-md">
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>
            No tienes permisos para acceder a esta página. Solo administradores.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const plans = [
    { value: 'basic', label: 'Basic', color: 'bg-blue-500' },
    { value: 'professional', label: 'Professional', color: 'bg-purple-500' },
    { value: 'enterprise', label: 'Enterprise', color: 'bg-amber-500' }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Crown className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Panel de Administración</h1>
              <p className="text-slate-600">Otorga membresías gratuitas a usuarios</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Grant Membership Form */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b bg-gradient-to-r from-purple-50 to-pink-50">
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-purple-600" />
                Otorgar Membresía Gratuita
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email del usuario</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="usuario@ejemplo.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="plan">Plan</Label>
                <Select value={plan} onValueChange={setPlan}>
                  <SelectTrigger id="plan">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="basic">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                        Basic
                      </span>
                    </SelectItem>
                    <SelectItem value="professional">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-purple-500"></span>
                        Professional
                      </span>
                    </SelectItem>
                    <SelectItem value="enterprise">
                      <span className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        Enterprise
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duración</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger id="duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">1 mes</SelectItem>
                    <SelectItem value="annual">1 año</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleGrant}
                disabled={grantMembershipMutation.isPending}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {grantMembershipMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Otorgando...
                  </>
                ) : (
                  <>
                    <Gift className="w-4 h-4 mr-2" />
                    Otorgar Membresía
                  </>
                )}
              </Button>

              <Alert className="bg-blue-50 border-blue-200">
                <AlertCircle className="w-4 h-4 text-blue-600" />
                <AlertDescription className="text-sm text-blue-800">
                  Las membresías gratuitas no se renuevan automáticamente y tienen precio $0.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>

          {/* Active Complimentary Memberships */}
          <Card className="border-0 shadow-lg">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center justify-between">
                <span>Membresías Gratuitas Activas</span>
                <Badge className="bg-purple-100 text-purple-700">
                  {memberships.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {loadingMemberships ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
                </div>
              ) : memberships.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Gift className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-500">No hay membresías gratuitas activas</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {memberships.map((membership) => {
                    const planInfo = plans.find(p => p.value === membership.plan);
                    return (
                      <div
                        key={membership.id}
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`w-2 h-2 rounded-full ${planInfo?.color}`}></span>
                            <span className="font-medium text-slate-900">
                              {membership.user_email}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Badge variant="outline" className="text-xs">
                              {planInfo?.label}
                            </Badge>
                            <span>•</span>
                            <Calendar className="w-3 h-3" />
                            <span>Expira: {new Date(membership.expires_at).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm('¿Revocar esta membresía?')) {
                              revokeMembershipMutation.mutate(membership.id);
                            }
                          }}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}