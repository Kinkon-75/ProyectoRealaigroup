import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Crown, BarChart3, Globe, Zap, Users, Building2, 
  TrendingUp, DollarSign, Eye, ArrowRight, Code2,
  MessageSquare, FileText, Lock, Loader2, Star,
  RefreshCw, Package, Link2, Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const marketData = [
  { month: 'Oct', listings: 42, offers: 18, views: 320 },
  { month: 'Nov', listings: 58, offers: 24, views: 410 },
  { month: 'Dic', listings: 71, offers: 31, views: 520 },
  { month: 'Ene', listings: 85, offers: 40, views: 680 },
  { month: 'Feb', listings: 102, offers: 55, views: 890 },
  { month: 'Mar', listings: 128, offers: 72, views: 1100 },
];

const categoryData = [
  { name: 'Inmobiliario', value: 42, color: '#8b5cf6' },
  { name: 'Servicios', value: 28, color: '#6366f1' },
  { name: 'Productos', value: 18, color: '#3b82f6' },
  { name: 'Empleo', value: 8, color: '#06b6d4' },
  { name: 'Rentas', value: 4, color: '#a78bfa' },
];

export default function EnterpriseDashboardPage() {
  const [activeTab, setActiveTab] = useState('analytics');

  const { data: user, isLoading: loadingUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: membership, isLoading: loadingMembership } = useQuery({
    queryKey: ['myMembership', user?.email],
    queryFn: async () => {
      const m = await base44.entities.Membership.filter({ user_email: user.email, status: 'active' });
      return m[0];
    },
    enabled: !!user?.email,
  });

  const { data: myListings = [] } = useQuery({
    queryKey: ['myListings', user?.email],
    queryFn: () => base44.entities.Listing.filter({ owner_email: user.email }),
    enabled: !!user?.email,
  });

  const { data: allListings = [] } = useQuery({
    queryKey: ['allListings'],
    queryFn: () => base44.entities.Listing.filter({ status: 'active' }),
  });

  if (loadingUser || loadingMembership) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-amber-500 mx-auto mb-3" />
          <p className="text-amber-700 font-medium">Cargando Dashboard Empresarial...</p>
        </div>
      </div>
    );
  }

  if (membership?.plan !== 'enterprise') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-0 shadow-2xl">
          <CardContent className="p-10 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Acceso Exclusivo</h2>
            <p className="text-slate-500 mb-6">El Dashboard Empresarial es exclusivo para clientes del Plan Enterprise.</p>
            <Link to={createPageUrl('Pricing')}>
              <Button className="w-full bg-gradient-to-r from-yellow-500 to-amber-500 text-slate-900 font-bold hover:from-yellow-600 hover:to-amber-600">
                <Crown className="w-4 h-4 mr-2" />Obtener Plan Empresarial
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalViews = myListings.reduce((s, l) => s + (l.views_count || 0), 0);
  const activeListings = myListings.filter(l => l.status === 'active');
  const countryCoverage = [...new Set(allListings.map(l => l.country).filter(Boolean))];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
      {/* Hero Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-xl">
                <Crown className="w-8 h-8 text-slate-900" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-yellow-400/20 text-yellow-300 border-yellow-400/30">
                    <Star className="w-3 h-3 mr-1" />Plan Enterprise
                  </Badge>
                </div>
                <h1 className="text-3xl font-bold">Dashboard Empresarial</h1>
                <p className="text-amber-200/70">Bienvenido, {user?.full_name?.split(' ')[0]}  — Acceso Exclusivo Total</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link to={createPageUrl('SuperAgent')}>
                <Button className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 shadow-lg">
                  <Sparkles className="w-4 h-4 mr-2" />Super Agente IA
                </Button>
              </Link>
              <Link to={createPageUrl('CreateListing')}>
                <Button className="bg-yellow-400 text-slate-900 hover:bg-yellow-300 font-bold shadow-lg">
                  + Nueva publicación
                </Button>
              </Link>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            {[
              { label: 'Mis publicaciones', value: myListings.length, icon: Package, sub: `${activeListings.length} activas` },
              { label: 'Vistas totales', value: totalViews.toLocaleString(), icon: Eye, sub: 'En todas tus pub.' },
              { label: 'Mercado global', value: allListings.length, icon: Globe, sub: 'Listados activos' },
              { label: 'Países activos', value: countryCoverage.length || 4, icon: Building2, sub: 'Cobertura' },
            ].map((kpi, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/10">
                <kpi.icon className="w-5 h-5 text-amber-300 mb-2" />
                <p className="text-2xl font-bold text-white">{kpi.value}</p>
                <p className="text-xs text-white/60">{kpi.label}</p>
                <p className="text-xs text-amber-300">{kpi.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white shadow-lg border border-amber-100 p-1 rounded-xl flex-wrap h-auto gap-1">
            {[
              { value: 'analytics', label: '📊 Analítica Avanzada' },
              { value: 'crm', label: '🔗 CRM & Contactos' },
              { value: 'api', label: '⚡ API Access' },
              { value: 'reports', label: '📄 Reportes' },
              { value: 'platform', label: '🏢 Gestión Plataforma' },
            ].map(tab => (
              <TabsTrigger key={tab.value} value={tab.value}
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-amber-500 data-[state=active]:to-yellow-500 data-[state=active]:text-slate-900 text-slate-600 font-medium rounded-lg text-sm">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl">
                  <CardTitle className="flex items-center gap-2 text-indigo-800">
                    <TrendingUp className="w-5 h-5" />Tendencia de Mercado — Últimos 6 meses
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={marketData}>
                      <defs>
                        <linearGradient id="colorListings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="listings" stroke="#8b5cf6" fill="url(#colorListings)" name="Publicaciones" />
                      <Area type="monotone" dataKey="views" stroke="#3b82f6" fill="url(#colorViews)" name="Vistas" />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-t-xl">
                  <CardTitle className="flex items-center gap-2 text-amber-800">
                    <BarChart3 className="w-5 h-5" />Distribución por Categoría
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={categoryData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value">
                        {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-2 mt-2">
                    {categoryData.map((cat, i) => (
                      <div key={i} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ background: cat.color }} />
                          <span className="text-slate-600">{cat.name}</span>
                        </div>
                        <span className="font-semibold text-slate-800">{cat.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              {[
                { label: 'Tasa de conversión', value: '18.4%', trend: '+2.3%', color: 'text-green-600', bg: 'bg-green-50', border: 'border-l-green-400' },
                { label: 'Precio promedio', value: '$285,000', trend: '+5.1%', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-l-blue-400' },
                { label: 'Tiempo en mercado', value: '23 días', trend: '-4 días', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-l-purple-400' },
              ].map((metric, i) => (
                <Card key={i} className={`border-0 shadow-md ${metric.bg} border-l-4 ${metric.border}`}>
                  <CardContent className="p-5">
                    <p className="text-sm text-slate-500">{metric.label}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{metric.value}</p>
                    <p className={`text-sm font-medium ${metric.color} mt-1`}>{metric.trend} vs mes anterior</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* CRM Tab */}
          <TabsContent value="crm" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg">
                <CardHeader><CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-indigo-600" />Pipeline de Ventas</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { stage: 'Nuevos Leads', count: 24, color: 'bg-blue-500', pct: 100 },
                    { stage: 'En contacto', count: 15, color: 'bg-indigo-500', pct: 62 },
                    { stage: 'Negociación', count: 8, color: 'bg-purple-500', pct: 33 },
                    { stage: 'Cierre', count: 3, color: 'bg-green-500', pct: 12 },
                  ].map((stage, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600">{stage.stage}</span>
                        <span className="font-bold text-slate-800">{stage.count}</span>
                      </div>
                      <div className="bg-slate-100 rounded-full h-2">
                        <div className={`${stage.color} rounded-full h-2 transition-all`} style={{ width: `${stage.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg">
                <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-purple-600" />Contactos Recientes</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'Carlos Martínez', action: 'Interesado en propiedad', time: 'Hace 2h', status: 'hot' },
                    { name: 'Ana Rodríguez', action: 'Solicitud de contrato', time: 'Hace 4h', status: 'warm' },
                    { name: 'Tech Solutions SA', action: 'Consulta de servicios', time: 'Ayer', status: 'warm' },
                    { name: 'Inversiones Globe', action: 'Análisis de mercado', time: 'Ayer', status: 'cold' },
                  ].map((contact, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${contact.status === 'hot' ? 'bg-red-500' : contact.status === 'warm' ? 'bg-amber-500' : 'bg-blue-400'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 text-sm">{contact.name}</p>
                        <p className="text-xs text-slate-500">{contact.action}</p>
                      </div>
                      <span className="text-xs text-slate-400">{contact.time}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* API Tab */}
          <TabsContent value="api" className="space-y-6">
            <Card className="border-0 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-slate-900 to-indigo-900 p-6 text-white">
                <div className="flex items-center gap-3 mb-3">
                  <Code2 className="w-8 h-8 text-cyan-400" />
                  <div>
                    <h3 className="text-xl font-bold">API Access — Enterprise</h3>
                    <p className="text-slate-400 text-sm">Integra RealAIGroup directamente en tu sistema</p>
                  </div>
                </div>
                <div className="bg-black/40 rounded-xl p-4 font-mono text-sm text-green-400">
                  <p className="text-slate-400">// Tu API Key</p>
                  <p>Authorization: Bearer <span className="text-cyan-300">rag_ent_••••••••••••••••</span></p>
                  <p className="mt-2 text-slate-400">// Endpoint base</p>
                  <p>https://api.realaigroup.com/v1</p>
                </div>
              </div>
              <CardContent className="p-6 grid sm:grid-cols-2 gap-4">
                {[
                  { method: 'GET', path: '/listings', desc: 'Obtener todos los listados', color: 'bg-green-100 text-green-700' },
                  { method: 'POST', path: '/listings', desc: 'Crear nuevo listado', color: 'bg-blue-100 text-blue-700' },
                  { method: 'GET', path: '/market/analysis', desc: 'Análisis de mercado', color: 'bg-green-100 text-green-700' },
                  { method: 'POST', path: '/offers', desc: 'Enviar oferta', color: 'bg-blue-100 text-blue-700' },
                ].map((endpoint, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <Badge className={endpoint.color}>{endpoint.method}</Badge>
                    <div>
                      <p className="font-mono text-sm font-bold text-slate-800">{endpoint.path}</p>
                      <p className="text-xs text-slate-500">{endpoint.desc}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: 'Reporte Mensual de Mercado', desc: 'Análisis completo de tendencias y precios', icon: BarChart3, color: 'from-purple-500 to-indigo-600' },
                { title: 'Informe de Rentabilidad', desc: 'ROI de tus propiedades e inversiones', icon: TrendingUp, color: 'from-green-500 to-teal-600' },
                { title: 'Análisis Competitivo', desc: 'Comparativa con el mercado', icon: Globe, color: 'from-blue-500 to-cyan-600' },
                { title: 'Reporte de Leads', desc: 'Conversión y actividad de contactos', icon: Users, color: 'from-amber-500 to-orange-500' },
                { title: 'Informe de Contratos', desc: 'Estado de todos tus contratos', icon: FileText, color: 'from-rose-500 to-pink-600' },
                { title: 'Reporte de API', desc: 'Uso y estadísticas de integración', icon: Code2, color: 'from-slate-600 to-slate-800' },
              ].map((report, i) => (
                <Card key={i} className="border-0 shadow-md hover:shadow-xl transition-all cursor-pointer group overflow-hidden">
                  <div className={`bg-gradient-to-br ${report.color} p-5 text-white`}>
                    <report.icon className="w-8 h-8 mb-3 opacity-90" />
                    <h4 className="font-bold mb-1">{report.title}</h4>
                    <p className="text-sm text-white/80">{report.desc}</p>
                    <Button size="sm" className="mt-3 bg-white/20 hover:bg-white/30 text-white border-0 w-full">
                      Generar <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Platform Management Tab */}
          <TabsContent value="platform" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-lg">
                <CardHeader><CardTitle className="flex items-center gap-2"><Building2 className="w-5 h-5 text-amber-600" />Gestión de Propiedades</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { label: 'Publicaciones activas', value: activeListings.length, icon: Package, color: 'text-purple-600' },
                    { label: 'Total publicaciones', value: myListings.length, icon: Eye, color: 'text-blue-600' },
                    { label: 'Límite del plan', value: 'Ilimitado', icon: Zap, color: 'text-green-600' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-amber-50 rounded-xl">
                      <div className="flex items-center gap-2">
                        <item.icon className={`w-4 h-4 ${item.color}`} />
                        <span className="text-sm text-slate-600">{item.label}</span>
                      </div>
                      <span className="font-bold text-slate-900">{item.value}</span>
                    </div>
                  ))}
                  <Link to={createPageUrl('CreateListing')}>
                    <Button className="w-full mt-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-900 font-bold">
                      + Crear nueva publicación
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg">
                <CardHeader><CardTitle className="flex items-center gap-2"><Link2 className="w-5 h-5 text-indigo-600" />Integraciones CRM</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {[
                    { name: 'Salesforce', status: 'Disponible', color: 'bg-blue-100 text-blue-700' },
                    { name: 'HubSpot', status: 'Disponible', color: 'bg-orange-100 text-orange-700' },
                    { name: 'Zoho CRM', status: 'Disponible', color: 'bg-green-100 text-green-700' },
                    { name: 'Pipedrive', status: 'Disponible', color: 'bg-purple-100 text-purple-700' },
                  ].map((crm, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                      <span className="font-medium text-slate-800">{crm.name}</span>
                      <div className="flex items-center gap-2">
                        <Badge className={crm.color}>{crm.status}</Badge>
                        <Button size="sm" variant="outline" className="h-7 text-xs">Conectar</Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}