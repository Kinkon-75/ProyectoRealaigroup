import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { 
  Filter, Search, MapPin, DollarSign, 
  Calendar, Tag, X, ChevronDown, ChevronUp,
  RotateCcw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const categories = [
  { value: 'real_estate', label: 'Inmobiliario', icon: '🏠' },
  { value: 'services', label: 'Servicios', icon: '🔧' },
  { value: 'products', label: 'Productos', icon: '📦' },
  { value: 'employment', label: 'Empleo', icon: '💼' },
  { value: 'rentals', label: 'Rentas', icon: '🔑' },
  { value: 'other', label: 'Otro', icon: '📋' }
];

export default function ListingFilters({ filters, onChange, onReset }) {
  const [isExpanded, setIsExpanded] = useState(true);
  
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  const handleCategoryToggle = (category) => {
    const current = filters.categories || [];
    const updated = current.includes(category)
      ? current.filter(c => c !== category)
      : [...current, category];
    handleChange('categories', updated);
  };

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'categories') return value?.length > 0;
    if (key === 'priceRange') return value?.[0] > 0 || value?.[1] < 10000000;
    return value && value !== 'all';
  }).length;

  return (
    <Card className="sticky top-4 shadow-lg border-0 bg-white/95 backdrop-blur-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-teal-600" />
            <CardTitle className="text-lg">Filtros</CardTitle>
            {activeFiltersCount > 0 && (
              <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100">
                {activeFiltersCount} activos
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onReset}
                className="text-slate-500 hover:text-slate-700"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Limpiar
              </Button>
            )}
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CardContent className="space-y-6">
              {/* Search */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Buscar</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Buscar por título..."
                    value={filters.search || ''}
                    onChange={(e) => handleChange('search', e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Type */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Tipo</Label>
                <div className="grid grid-cols-3 gap-2">
                  {['all', 'offer', 'demand'].map((type) => (
                    <Button
                      key={type}
                      variant={filters.type === type ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => handleChange('type', type)}
                      className={filters.type === type ? 'bg-slate-900 hover:bg-slate-800' : ''}
                    >
                      {type === 'all' ? 'Todos' : type === 'offer' ? 'Ofertas' : 'Demandas'}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Country */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  País
                </Label>
                <Select
                  value={filters.country || 'all'}
                  onValueChange={(value) => handleChange('country', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Todos los países" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">🌍 Todos los países</SelectItem>
                    <SelectItem value="El Salvador">🇸🇻 El Salvador</SelectItem>
                    <SelectItem value="España">🇪🇸 España</SelectItem>
                    <SelectItem value="Italia">🇮🇹 Italia</SelectItem>
                    <SelectItem value="Estados Unidos">🇺🇸 Estados Unidos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Postal Code */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  Código Postal
                </Label>
                <Input
                  placeholder="Ej: 06600"
                  value={filters.postalCode || ''}
                  onChange={(e) => handleChange('postalCode', e.target.value)}
                />
              </div>

              {/* Radius */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  Radio de búsqueda: {filters.radius || 10} km
                </Label>
                <Slider
                  value={[filters.radius || 10]}
                  onValueChange={(value) => handleChange('radius', value[0])}
                  max={50}
                  min={1}
                  step={1}
                  className="py-2"
                />
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  <Tag className="w-4 h-4 inline mr-1" />
                  Categorías
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map((category) => (
                    <div
                      key={category.value}
                      className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-all ${
                        (filters.categories || []).includes(category.value)
                          ? 'border-teal-500 bg-teal-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                      onClick={() => handleCategoryToggle(category.value)}
                    >
                      <Checkbox
                        checked={(filters.categories || []).includes(category.value)}
                        className="pointer-events-none"
                      />
                      <span className="text-sm">
                        {category.icon} {category.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">
                  <DollarSign className="w-4 h-4 inline mr-1" />
                  Rango de precio
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    placeholder="Mínimo"
                    value={filters.priceMin || ''}
                    onChange={(e) => handleChange('priceMin', e.target.value)}
                  />
                  <Input
                    type="number"
                    placeholder="Máximo"
                    value={filters.priceMax || ''}
                    onChange={(e) => handleChange('priceMax', e.target.value)}
                  />
                </div>
              </div>

              {/* Sort */}
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-700">Ordenar por</Label>
                <Select
                  value={filters.sortBy || 'recent'}
                  onValueChange={(value) => handleChange('sortBy', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Ordenar por" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Más recientes</SelectItem>
                    <SelectItem value="price_asc">Precio: menor a mayor</SelectItem>
                    <SelectItem value="price_desc">Precio: mayor a menor</SelectItem>
                    <SelectItem value="views">Más vistos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}