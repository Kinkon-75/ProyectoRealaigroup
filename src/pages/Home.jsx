import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, MapPin, TrendingUp, ArrowRight, Plus,
  Building2, Briefcase, ShoppingBag, Home,
  Zap, Shield, Globe, ChevronRight,
  Star, Target, Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import ListingCard from '../components/listings/ListingCard';
import ListingMap from '../components/map/ListingMap';
import { useLanguage } from '../components/LanguageContext';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchPostalCode, setSearchPostalCode] = useState('');
  const [searchType, setSearchType] = useState('offer');
  const [searchCategory, setSearchCategory] = useState('all');
  const { t } = useLanguage();

  const { data: featuredListings = [], isLoading } = useQuery({
    queryKey: ['featuredListings'],
    queryFn: async () => {
      const all = await base44.entities.Listing.list();
      return all.slice(0, 6);
    },
  });

  const { data: stats } = useQuery({
    queryKey: ['homeStats'],
    queryFn: async () => {
      const listings = await base44.entities.Listing.list();
      const offers = listings.filter(l => l.listing_type === 'offer');
      const demands = listings.filter(l => l.listing_type === 'demand');
      return { total: listings.length, offers: offers.length, demands: demands.length };
    },
  });

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('search', searchQuery);
    if (searchPostalCode) params.set('postalCode', searchPostalCode);
    if (searchType) params.set('listingType', searchType);
    if (searchCategory && searchCategory !== 'all') params.set('categories', searchCategory);
    window.location.href = createPageUrl(`Explore?${params.toString()}`);
  };

  const searchCategories = [
    { id: 'all', label: t.home.allCategories || 'Todos', icon: Search },
    { id: 'real_estate', label: t.home.realEstate, icon: Building2 },
    { id: 'services', label: t.home.services, icon: Briefcase },
    { id: 'products', label: t.home.products, icon: ShoppingBag },
    { id: 'employment', label: t.home.employment || 'Empleo', icon: Users },
  ];

  const categories = [
    { id: 'real_estate', label: t.home.realEstate, icon: Building2, image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=600&q=80' },
    { id: 'services', label: t.home.services, icon: Briefcase, image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=600&q=80' },
    { id: 'products', label: t.home.products, icon: ShoppingBag, image: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=600&q=80' },
    { id: 'rentals', label: t.home.rentals, icon: Home, image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80' },
  ];

  const features = [
    { icon: Zap, title: t.home.smartSearch, description: t.home.smartSearchDesc },
    { icon: Shield, title: t.home.secureTransactions, description: t.home.secureTransactionsDesc },
    { icon: Globe, title: t.home.international, description: t.home.internationalDesc },
    { icon: Globe, title: t.home.network, description: t.home.networkDesc },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920')] bg-cover bg-center opacity-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-transparent" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <Badge className="mb-6 bg-gradient-to-r from-cyan-500 to-blue-500 text-white border-0 px-4 py-1.5 backdrop-blur-sm shadow-lg">
              <TrendingUp className="w-4 h-4 mr-2" />
              {t.home.badge}
            </Badge>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {t.home.heroTitle}
              <span className="block bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                {t.home.heroSubtitle}
              </span>
            </h1>
            
            <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10">
              {t.home.heroDesc}
            </p>

            {/* Search Box */}
            <div className="max-w-4xl mx-auto">
              <Card className="p-4 shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
                {/* Search Type Tabs */}
                <div className="flex justify-center mb-4">
                  <Tabs value={searchType} onValueChange={setSearchType} className="w-auto">
                    <TabsList className="bg-slate-100 p-1">
                      <TabsTrigger 
                        value="offer" 
                        className="px-6 data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                      >
                        {t.home.searchOffers || 'Buscar Ofertas'}
                      </TabsTrigger>
                      <TabsTrigger 
                        value="demand" 
                        className="px-6 data-[state=active]:bg-purple-600 data-[state=active]:text-white"
                      >
                        {t.home.searchDemands || 'Buscar Demandas'}
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {/* Category Pills */}
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                  {searchCategories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSearchCategory(cat.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        searchCategory === cat.id
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      <cat.icon className="w-4 h-4" />
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Search Inputs */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      placeholder={t.home.searchPlaceholder}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-12 border-0 bg-slate-50 text-lg"
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                  <div className="relative sm:w-48">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input
                      placeholder={t.home.postalCode}
                      value={searchPostalCode}
                      onChange={(e) => setSearchPostalCode(e.target.value)}
                      className="pl-10 h-12 border-0 bg-slate-50"
                      onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                    />
                  </div>
                  <Button 
                    onClick={handleSearch}
                    className={`h-12 px-8 font-semibold shadow-lg ${
                      searchType === 'offer'
                        ? 'bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700'
                        : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                    } text-white`}
                  >
                    {t.home.search}
                    <Search className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </Card>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-8 mt-12">
              <div className="text-center">
                <p className="text-3xl font-bold text-white">{stats?.offers || 0}</p>
                <p className="text-slate-400">{t.home.activeOffers}</p>
              </div>
              <div className="w-px h-16 bg-slate-700 hidden sm:block" />
              <div className="text-center">
                <p className="text-3xl font-bold text-white">{stats?.demands || 0}</p>
                <p className="text-slate-400">{t.home.activeDemands}</p>
              </div>
              <div className="w-px h-16 bg-slate-700 hidden sm:block" />
              <div className="text-center">
                <p className="text-3xl font-bold text-white">32</p>
                <p className="text-slate-400">{t.home.statesCovered}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">{t.home.exploreByCategory}</h2>
            <p className="text-slate-500">{t.home.exploreCategoryDesc}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {categories.map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -6, scale: 1.02 }}
              >
                <Link to={createPageUrl(`Explore?categories=${category.id}`)}>
                  <div className="group cursor-pointer rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all h-48 relative">
                    <img src={category.image} alt={category.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col items-center justify-end pb-5">
                      <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                        <category.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-bold text-white text-lg drop-shadow-lg">{category.label}</h3>
                      <p className="text-white/70 text-xs mt-1">Ver publicaciones →</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">{t.home.mapTitle}</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">{t.home.mapDesc}</p>
          </div>

          {featuredListings.filter(l => l.latitude && l.longitude).length > 0 ? (
            <div className="rounded-2xl overflow-hidden shadow-2xl">
              <ListingMap
                listings={featuredListings.filter(l => l.latitude && l.longitude)}
                center={[19.4326, -99.1332]}
                zoom={2}
                height="600px"
              />
            </div>
          ) : (
            <Card className="p-12 text-center">
              <MapPin className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">{t.home.mapEmpty}</p>
            </Card>
          )}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2">{t.home.recentListings}</h2>
              <p className="text-slate-500">{t.home.recentDesc}</p>
            </div>
            <Link to={createPageUrl('Explore')}>
              <Button variant="outline" className="hidden sm:flex">
                {t.home.viewAll}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="h-80 animate-pulse bg-slate-200" />
              ))}
            </div>
          ) : featuredListings.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
              {/* CTA card al final */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Link to={createPageUrl('CreateListing')}>
                  <Card className="h-full border-2 border-dashed border-teal-400 bg-gradient-to-br from-teal-50 to-slate-50 hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-center items-center text-center p-8 min-h-[280px]">
                    <div className="w-16 h-16 rounded-full bg-teal-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Plus className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 mb-2">¡Anuncia aquí tu propiedad o servicio!</h3>
                    <p className="text-slate-500 text-sm mb-4">Solo $1 USD/mes de membresía</p>
                    <span className="inline-flex items-center gap-2 bg-teal-600 text-white px-5 py-2 rounded-full font-semibold text-sm group-hover:bg-teal-700 transition-colors">
                      Publicar ahora <ArrowRight className="w-4 h-4" />
                    </span>
                  </Card>
                </Link>
              </motion.div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                  <Link to={createPageUrl('CreateListing')}>
                    <Card className="border-2 border-dashed border-teal-400 bg-gradient-to-br from-teal-50 to-slate-50 hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-center items-center text-center p-8 min-h-[280px]">
                      <div className="w-16 h-16 rounded-full bg-teal-500 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Plus className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 mb-2">¡Anuncia aquí tu propiedad o servicio!</h3>
                      <p className="text-slate-500 text-sm mb-4">Solo $1 USD/mes de membresía</p>
                      <span className="inline-flex items-center gap-2 bg-teal-600 text-white px-5 py-2 rounded-full font-semibold text-sm group-hover:bg-teal-700 transition-colors">
                        Publicar ahora <ArrowRight className="w-4 h-4" />
                      </span>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <Link to={createPageUrl('Explore')}>
              <Button variant="outline">
                {t.home.viewAllListings}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">{t.home.whyUs}</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">{t.home.whyUsDesc}</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="p-6 h-full border-0 shadow-sm hover:shadow-lg transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-teal-100 flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-teal-600" />
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-sm text-slate-500">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-16 bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 text-center max-w-2xl mx-auto">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <Star className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-1">4.9/5</h3>
              <p className="text-slate-500 mb-3">{t.home.rating}</p>
              <a
                href="https://g.page/r/review"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-4 py-2 rounded-full transition-colors"
              >
                <Star className="w-4 h-4" />
                {t.home.leaveReview}
              </a>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <Target className="w-8 h-8 text-slate-700" />
              </div>
              <h3 className="text-3xl font-bold text-slate-900 mb-2">4 {t.home.countries.includes('países') ? 'países' : 'countries'}</h3>
              <p className="text-slate-500">{t.home.coverage}</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"></div>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0 px-4 py-2 shadow-lg">
            <Zap className="w-4 h-4 mr-2" />
            {t.home.ctaBadge}
          </Badge>
          
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">{t.home.ctaTitle}</h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">{t.home.ctaDesc}</p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={createPageUrl('CreateListing')}>
              <Button size="lg" className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-600 hover:to-blue-600 font-semibold px-10 h-14 text-lg shadow-2xl">
                {t.home.connect}
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to={createPageUrl('Explore')}>
              <Button size="lg" className="bg-purple-500 hover:bg-purple-600 border-0 text-white font-semibold px-10 h-14 text-lg shadow-xl">
                {t.home.exploreOpportunities}
              </Button>
            </Link>
          </div>
          
          <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-slate-300">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>{t.home.secure}</span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              <span>{t.home.countries}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h3 className="text-2xl font-bold mb-4">{t.home.comingSoon}</h3>
          <p className="text-lg text-slate-300 mb-6 max-w-2xl mx-auto">{t.home.comingSoonDesc}</p>
          
          <div className="mt-10 space-y-6">
            <h4 className="text-xl font-semibold text-teal-400">{t.home.intlServices}</h4>
            <p className="text-slate-300 max-w-3xl mx-auto">{t.home.intlServicesDesc}</p>
            <p className="text-lg font-medium text-white">{t.home.globalReach}</p>
            <p className="text-slate-400 max-w-2xl mx-auto">{t.home.buildingValue}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
