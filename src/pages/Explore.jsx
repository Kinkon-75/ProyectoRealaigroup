import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Map, List, Grid3X3, SlidersHorizontal, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ListingCard from '../components/listings/ListingCard';
import ListingFilters from '../components/listings/ListingFilters';
import ListingMap from '../components/map/ListingMap';
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useLanguage } from '../components/LanguageContext';

export default function ExplorePage() {
  const urlParams = new URLSearchParams(window.location.search);
  const { t } = useLanguage();

  const [viewMode, setViewMode] = useState('grid');
  const [hoveredListingId, setHoveredListingId] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);
  const [mapCenter] = useState([19.4326, -99.1332]);

  const [filters, setFilters] = useState({
    search: urlParams.get('search') || '',
    type: urlParams.get('type') || 'all',
    country: urlParams.get('country') || 'all',
    postalCode: urlParams.get('postalCode') || '',
    radius: parseInt(urlParams.get('radius')) || 10,
    categories: urlParams.get('categories') ? urlParams.get('categories').split(',') : [],
    priceMin: urlParams.get('priceMin') || '',
    priceMax: urlParams.get('priceMax') || '',
    sortBy: urlParams.get('sortBy') || 'recent'
  });

  const { data: listings = [], isLoading, error } = useQuery({
    queryKey: ['listings'],
    queryFn: () => base44.entities.Listing.list(),
  });

  const filteredListings = useMemo(() => {
    let result = [...listings];
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      result = result.filter(l =>
        l.title?.toLowerCase().includes(searchLower) ||
        l.description?.toLowerCase().includes(searchLower)
      );
    }
    if (filters.type !== 'all') result = result.filter(l => l.listing_type === filters.type);
    if (filters.country && filters.country !== 'all') result = result.filter(l => l.country === filters.country);
    if (filters.postalCode) result = result.filter(l => l.postal_code?.startsWith(filters.postalCode));
    if (filters.categories?.length > 0) result = result.filter(l => filters.categories.includes(l.category));
    if (filters.priceMin) result = result.filter(l => (l.price || l.price_min || 0) >= parseFloat(filters.priceMin));
    if (filters.priceMax) result = result.filter(l => (l.price || l.price_max || Infinity) <= parseFloat(filters.priceMax));
    switch (filters.sortBy) {
      case 'price_asc': result.sort((a, b) => (a.price || 0) - (b.price || 0)); break;
      case 'price_desc': result.sort((a, b) => (b.price || 0) - (a.price || 0)); break;
      case 'views': result.sort((a, b) => (b.views_count || 0) - (a.views_count || 0)); break;
      default: result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    }
    return result;
  }, [listings, filters]);

  const listingsWithCoords = filteredListings.filter(l => l.latitude && l.longitude);

  const handleFilterReset = () => {
    setFilters({ search: '', type: 'all', country: 'all', postalCode: '', radius: 10, categories: [], priceMin: '', priceMax: '', sortBy: 'recent' });
    window.history.pushState({}, '', window.location.pathname);
  };

  const offersCount = filteredListings.filter(l => l.listing_type === 'offer').length;
  const demandsCount = filteredListings.filter(l => l.listing_type === 'demand').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50">
      <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-blue-700 sticky top-0 z-10 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">{t.explore.title}</h1>
              <p className="text-sm text-indigo-200">
                {filteredListings.length} {t.explore.resultsFound}
                <span className="mx-2 text-white/40">•</span>
                <span className="text-cyan-300">{offersCount} {t.explore.offers}</span>
                <span className="mx-2 text-white/40">•</span>
                <span className="text-amber-300">{demandsCount} {t.explore.demands}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden border-white/30 text-white bg-white/10 hover:bg-white/20">
                    <SlidersHorizontal className="w-4 h-4 mr-2" />
                    {t.explore.filters}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-full sm:max-w-md p-0">
                  <div className="p-4 overflow-y-auto h-full">
                    <ListingFilters filters={filters} onChange={setFilters} onReset={handleFilterReset} />
                  </div>
                </SheetContent>
              </Sheet>
              <Tabs value={viewMode} onValueChange={setViewMode}>
                <TabsList className="bg-white/10 border border-white/20">
                  <TabsTrigger value="grid" className="px-3 data-[state=active]:bg-white data-[state=active]:text-indigo-700 text-white"><Grid3X3 className="w-4 h-4" /></TabsTrigger>
                  <TabsTrigger value="list" className="px-3 data-[state=active]:bg-white data-[state=active]:text-indigo-700 text-white"><List className="w-4 h-4" /></TabsTrigger>
                  <TabsTrigger value="map" className="px-3 data-[state=active]:bg-white data-[state=active]:text-indigo-700 text-white"><Map className="w-4 h-4" /></TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">
          <aside className="hidden lg:block w-72 flex-shrink-0">
            <ListingFilters filters={filters} onChange={setFilters} onReset={handleFilterReset} />
          </aside>
          <main className="flex-1 min-w-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <p className="text-slate-600">{t.explore.errorLoading}</p>
              </div>
            ) : filteredListings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <AlertCircle className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{t.explore.noResults}</h3>
                <p className="text-slate-500 mb-4">{t.explore.noResultsDesc}</p>
                <Button variant="outline" onClick={handleFilterReset}>{t.explore.clearFilters}</Button>
              </div>
            ) : viewMode === 'map' ? (
              <div className="space-y-4">
                <ListingMap listings={listingsWithCoords} center={mapCenter} zoom={12} height="600px"
                  showRadius={!!filters.postalCode} radiusKm={filters.radius}
                  selectedId={hoveredListingId} onMarkerClick={(listing) => setSelectedListing(listing)} />
                <div className="grid md:grid-cols-2 gap-4 mt-6">
                  {filteredListings.slice(0, 6).map((listing) => (
                    <ListingCard key={listing.id} listing={listing} onHover={setHoveredListingId} isHighlighted={hoveredListingId === listing.id} />
                  ))}
                </div>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div key={viewMode} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className={viewMode === 'grid' ? 'grid md:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-4'}>
                  {filteredListings.map((listing) => (
                    <ListingCard key={listing.id} listing={listing} onHover={setHoveredListingId} isHighlighted={hoveredListingId === listing.id} />
                  ))}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}