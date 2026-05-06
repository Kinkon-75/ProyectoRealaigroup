import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Briefcase, ShoppingBag, Users, Check, ArrowRight, Crown, Percent, DollarSign, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';
import { useLanguage } from '../components/LanguageContext';

export default function PricingPage() {
  const { t } = useLanguage();
  const p = t.pricing;

  const commissionCategories = [
    {
      id: 'real_estate',
      icon: Building2,
      title: p.realEstate?.title || 'Inmobiliario',
      subtitle: p.realEstate?.subtitle || 'Venta y Renta de Propiedades',
      description: p.realEstate?.description || 'Propiedades residenciales, comerciales, terrenos y proyectos de lujo',
      commissionRange: '3% - 7%',
      luxuryNote: p.realEstate?.luxuryNote || 'Propiedades de lujo: hasta 10%',
      ivaNote: p.realEstate?.ivaNote || '+ IVA aplicable sobre la comisión',
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-50 to-cyan-50',
      features: [
        p.realEstate?.feature1 || 'Casas y departamentos',
        p.realEstate?.feature2 || 'Locales comerciales',
        p.realEstate?.feature3 || 'Terrenos y lotes',
        p.realEstate?.feature4 || 'Propiedades de lujo',
      ]
    },
    {
      id: 'services',
      icon: Briefcase,
      title: p.services?.title || 'Servicios',
      subtitle: p.services?.subtitle || 'Servicios Profesionales',
      description: p.services?.description || 'Todo tipo de servicios profesionales y especializados',
      commissionRange: '1% - 3%',
      luxuryNote: null,
      ivaNote: p.services?.ivaNote || '+ IVA aplicable sobre la comisión',
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-50 to-pink-50',
      features: [
        p.services?.feature1 || 'Servicios profesionales',
        p.services?.feature2 || 'Asesorías y consultorías',
        p.services?.feature3 || 'Servicios técnicos',
        p.services?.feature4 || 'Servicios especializados',
      ]
    },
    {
      id: 'products',
      icon: ShoppingBag,
      title: p.products?.title || 'Productos',
      subtitle: p.products?.subtitle || 'Venta de Productos',
      description: p.products?.description || 'Productos de todo tipo para particulares y empresas',
      commissionRange: '1% - 3%',
      luxuryNote: null,
      ivaNote: p.products?.ivaNote || '+ IVA aplicable sobre la comisión',
      gradient: 'from-orange-500 to-amber-500',
      bgGradient: 'from-orange-50 to-amber-50',
      features: [
        p.products?.feature1 || 'Productos nuevos y usados',
        p.products?.feature2 || 'Vehículos y maquinaria',
        p.products?.feature3 || 'Electrónicos y tecnología',
        p.products?.feature4 || 'Muebles y decoración',
      ]
    },
    {
      id: 'employment',
      icon: Users,
      title: p.employment?.title || 'Empleo',
      subtitle: p.employment?.subtitle || 'Ofertas de Trabajo',
      description: p.employment?.description || 'Conexión entre empleadores y candidatos',
      commissionRange: '1% - 3%',
      luxuryNote: null,
      ivaNote: p.employment?.ivaNote || '+ IVA aplicable sobre la comisión',
      gradient: 'from-teal-500 to-green-500',
      bgGradient: 'from-teal-50 to-green-50',
      features: [
        p.employment?.feature1 || 'Ofertas de empleo',
        p.employment?.feature2 || 'Búsqueda de talento',
        p.employment?.feature3 || 'Trabajos freelance',
        p.employment?.feature4 || 'Oportunidades de negocio',
      ]
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 bg-teal-500/20 text-teal-300 border-teal-500/30 px-4 py-1.5">
            <Crown className="w-4 h-4 mr-2" />
            {p.commissionBadge || 'Modelo de Comisiones Transparente'}
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">{p.commissionTitle || 'Gana con cada transacción exitosa'}</h1>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-10">
            {p.commissionDesc || 'RealAiGroup cobra una comisión por cada venta o renta exitosa. El porcentaje se muestra en cada anuncio y puede mejorarse.'}
          </p>
        </div>
      </div>

      {/* Membership Card */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="bg-gradient-to-r from-teal-600 to-cyan-600 border-0 shadow-2xl text-white overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
            <CardContent className="p-8 md:p-12 relative">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <Badge className="bg-white/20 text-white border-white/30 text-lg px-4 py-1">
                      {p.membershipPrice || '$1 USD / mes'}
                    </Badge>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold mb-3">{p.membershipTitle || 'Membresía de Plataforma'}</h2>
                  <p className="text-lg text-white/90 max-w-xl">
                    {p.membershipDesc || 'Por solo $1 USD al mes, obtén acceso completo para publicar tus anuncios en RealAiGroup y conecta con miles de clientes en El Salvador, España, USA e Italia.'}
                  </p>
                </div>
                <div className="flex flex-col gap-4">
                  <Link to={createPageUrl('CreateListing')}>
                    <Button size="lg" className="bg-white text-teal-700 hover:bg-slate-100 font-semibold px-10 h-14 text-lg shadow-xl whitespace-nowrap">
                      {p.startPublishing || 'Comenzar a Publicar'}
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                  <p className="text-sm text-white/70 text-center">{p.membershipNote || 'Sin compromisos, cancela cuando quieras'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Commission Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">{p.commissionByCategory || 'Comisiones por Categoría'}</h2>
          <p className="text-slate-300 max-w-2xl mx-auto">
            {p.commissionByCategoryDesc || 'Cada anuncio muestra el porcentaje de comisión aplicable. Puedes mejorar tu oferta de ganancia para destacar tu publicación.'}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {commissionCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="h-full border-0 shadow-xl bg-white overflow-hidden group hover:shadow-2xl transition-all duration-300">
                <CardHeader className={`bg-gradient-to-r ${category.bgGradient} pb-6`}>
                  <div className="flex items-start justify-between">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${category.gradient} flex items-center justify-center shadow-lg`}>
                      <category.icon className="w-7 h-7 text-white" />
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        <Percent className="w-5 h-5 text-slate-600" />
                        <span className={`text-3xl font-bold bg-gradient-to-r ${category.gradient} bg-clip-text text-transparent`}>
                          {category.commissionRange}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500">{p.commissionLabel || 'Comisión sobre venta/renta'}</p>
                    </div>
                  </div>
                  <CardTitle className="text-2xl mt-4 text-slate-900">{category.title}</CardTitle>
                  <CardDescription className="text-slate-700 font-medium">{category.subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-slate-600 mb-6">{category.description}</p>
                  
                  <ul className="space-y-3 mb-6">
                    {category.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-full bg-gradient-to-r ${category.gradient} flex items-center justify-center flex-shrink-0`}>
                          <Check className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-2 pt-4 border-t border-slate-100">
                    {category.luxuryNote && (
                      <div className="flex items-center gap-2 text-sm">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span className="text-slate-600">{category.luxuryNote}</span>
                      </div>
                    )}
                    <p className="text-xs text-slate-400">{category.ivaNote}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* How it Works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <Card className="border-0 shadow-xl bg-white/10 backdrop-blur-sm">
          <CardContent className="p-8 md:p-12">
            <h2 className="text-2xl font-bold text-white text-center mb-10">{p.howItWorks || '¿Cómo funciona?'}</h2>
            <div className="grid md:grid-cols-4 gap-8">
              {[
                {
                  step: '1',
                  title: p.step1Title || 'Paga tu membresía',
                  desc: p.step1Desc || 'Solo $1 USD al mes para acceder a la plataforma'
                },
                {
                  step: '2',
                  title: p.step2Title || 'Publica tu anuncio',
                  desc: p.step2Desc || 'Crea tu publicación con todos los detalles'
                },
                {
                  step: '3',
                  title: p.step3Title || 'Define tu comisión',
                  desc: p.step3Desc || 'Elige el porcentaje dentro del rango permitido'
                },
                {
                  step: '4',
                  title: p.step4Title || 'Cierra la venta',
                  desc: p.step4Desc || 'Paga la comisión solo al completar la transacción'
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <div className="w-12 h-12 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                    {item.step}
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                  <p className="text-slate-300 text-sm">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* FAQ Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="text-2xl font-bold text-white text-center mb-10">{p.faq}</h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            { 
              q: p.faqQ1 || '¿Cuándo se paga la comisión?', 
              a: p.faqA1 || 'La comisión se paga únicamente cuando se completa exitosamente una venta o renta. No hay cargos por publicar.' 
            },
            { 
              q: p.faqQ2 || '¿Puedo mejorar mi oferta de comisión?', 
              a: p.faqA2 || 'Sí, puedes ofrecer un porcentaje mayor dentro del rango permitido para destacar tu anuncio y atraer más atención.' 
            },
            { 
              q: p.faqQ3 || '¿La membresía incluye publicaciones ilimitadas?', 
              a: p.faqA3 || 'Sí, con tu membresía de $1 USD/mes puedes publicar tantos anuncios como desees en todas las categorías.' 
            },
            { 
              q: p.faqQ4 || '¿Cómo se calcula el IVA?', 
              a: p.faqA4 || 'El IVA se aplica sobre el monto de la comisión, según las leyes fiscales del país donde se realice la transacción.' 
            },
          ].map((item, i) => (
            <Card key={i} className="border-0 shadow-sm bg-white/10 backdrop-blur-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-white mb-2">{item.q}</h3>
                <p className="text-slate-300 text-sm">{item.a}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 text-center">
        <h2 className="text-3xl font-bold text-white mb-4">{p.ctaTitle || '¿Listo para comenzar?'}</h2>
        <p className="text-slate-300 mb-8 max-w-xl mx-auto">
          {p.ctaDesc || 'Únete a miles de anunciantes que ya están conectando con clientes en 4 países.'}
        </p>
        <Link to={createPageUrl('CreateListing')}>
          <Button size="lg" className="bg-gradient-to-r from-teal-500 to-cyan-500 text-white hover:from-teal-600 hover:to-cyan-600 font-semibold px-12 h-14 text-lg shadow-2xl">
            {p.createFirstListing || 'Crear mi primer anuncio'}
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
