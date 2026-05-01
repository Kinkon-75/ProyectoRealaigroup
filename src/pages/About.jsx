import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  MapPin, Globe, Users, TrendingUp, Shield, 
  Zap, Target, Award, ChevronRight, Building2 
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';

export default function AboutPage() {
  const stats = [
    { label: 'Usuarios activos', value: '50,000+', icon: Users },
    { label: 'Transacciones', value: '10,000+', icon: TrendingUp },
    { label: 'Países', value: '3', icon: Globe },
    { label: 'Satisfacción', value: '4.9/5', icon: Award },
  ];

  const values = [
    {
      icon: Shield,
      title: 'Seguridad',
      description: 'Protegemos tus datos y transacciones con los más altos estándares de seguridad.'
    },
    {
      icon: Zap,
      title: 'Innovación',
      description: 'Utilizamos IA y tecnología de punta para conectar oferta y demanda de manera inteligente.'
    },
    {
      icon: Target,
      title: 'Precisión',
      description: 'Geolocalización exacta para encontrar las oportunidades más relevantes cerca de ti.'
    },
    {
      icon: Users,
      title: 'Comunidad',
      description: 'Construimos una red confiable de usuarios verificados en tres países.'
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge className="mb-6 bg-white/10 border-white/20 text-white backdrop-blur-sm">
              <Building2 className="w-4 h-4 mr-2" />
              Sobre RealAIGroup
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold mb-6">
              Conectamos mercados con inteligencia artificial
            </h1>
            <p className="text-xl text-slate-300 mb-8">
              RealAIGroup es la plataforma líder de inteligencia de oferta y demanda geolocalizada 
              en El Salvador, España, Estados Unidos e Italia. Utilizamos tecnología de punta para conectar 
              oportunidades de negocio en tiempo real.
            </p>
            <div className="flex gap-4">
              <Link to={createPageUrl('CreateListing')}>
                <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100">
                  Comenzar ahora
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl('Pricing')}>
                <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10">
                  Ver planes
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="text-center border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                      <stat.icon className="w-6 h-6 text-slate-700" />
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</h3>
                    <p className="text-slate-600">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="mb-4 bg-slate-100 text-slate-700">
                Nuestra Misión
              </Badge>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">
                Democratizar el acceso a oportunidades de negocio
              </h2>
              <p className="text-lg text-slate-600 mb-4">
                Creemos que todos merecen tener acceso a las mejores oportunidades de negocio, 
                sin importar su ubicación. Por eso, hemos creado una plataforma que utiliza 
                inteligencia artificial para conectar oferta y demanda de manera eficiente.
              </p>
              <p className="text-lg text-slate-600">
                Nuestra tecnología de geolocalización y búsqueda inteligente permite a 
                usuarios y empresas encontrar exactamente lo que necesitan, cuando lo necesitan.
              </p>
            </div>
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1551434678-e076c223a692?w=800" 
                alt="Team working"
                className="rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-slate-100 text-slate-700">
              Nuestros Valores
            </Badge>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Lo que nos define
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Construimos nuestra plataforma sobre principios sólidos que guían cada decisión
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full border-0 shadow-sm hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mb-4">
                      <value.icon className="w-6 h-6 text-slate-700" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">
                      {value.title}
                    </h3>
                    <p className="text-slate-600 text-sm">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="mb-4 bg-slate-100 text-slate-700">
              Cobertura Global
            </Badge>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Presente en 3 mercados estratégicos
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { country: 'El Salvador', flag: '🇸🇻', users: '12,000+' },
              { country: 'España', flag: '🇪🇸', users: '28,000+' },
              { country: 'Estados Unidos', flag: '🇺🇸', users: '35,000+' },
              { country: 'Italia', flag: '🇮🇹', users: '8,000+' },
            ].map((location, index) => (
              <Card key={index} className="text-center border-0 shadow-lg">
                <CardContent className="p-8">
                  <div className="text-6xl mb-4">{location.flag}</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {location.country}
                  </h3>
                  <p className="text-slate-600">{location.users} usuarios activos</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-6">
            ¿Listo para formar parte de RealAIGroup?
          </h2>
          <p className="text-xl text-slate-300 mb-8">
            Únete a miles de usuarios que ya están conectando con oportunidades de negocio
          </p>
          <Link to={createPageUrl('CreateListing')}>
            <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100">
              Comenzar ahora gratis
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}