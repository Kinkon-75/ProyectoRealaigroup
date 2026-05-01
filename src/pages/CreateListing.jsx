import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight, Upload, MapPin, DollarSign, Tag, CheckCircle2, Loader2, Building2, Briefcase, ShoppingBag, Home, AlertCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from 'sonner';
import { useLanguage } from '../components/LanguageContext';
import LocationPickerMap from '@/components/map/LocationPickerMap';

const categoryIcons = { real_estate: Building2, services: Briefcase, products: ShoppingBag, employment: Briefcase, rentals: Home, other: Tag };

export default function CreateListingPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState({});
  const { t } = useLanguage();
  const cl = t.createListing;

  const [formData, setFormData] = useState({
    listing_type: '', category: '', title: '', description: '',
    postal_code: '', city: '', state: '', country: '', latitude: null, longitude: null,
    price: '', price_type: 'fixed', price_min: '', price_max: '',
    currency: 'USD', images: [], tags: [], status: 'active',
    owner_name: '', owner_phone: '', owner_email: ''
  });

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const { data: membership } = useQuery({
    queryKey: ['currentMembership', user?.email],
    queryFn: async () => { const m = await base44.entities.Membership.filter({ user_email: user.email, status: 'active' }); return m[0]; },
    enabled: !!user?.email,
  });

  useEffect(() => {
    if (user && !formData.owner_email) {
      setFormData(prev => ({ ...prev, owner_name: user.full_name || '', owner_email: user.email || '' }));
    }
  }, [user]);

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Listing.create(data),
    onSuccess: (data) => { window.location.href = createPageUrl(`ListingDetail?id=${data.id}`); },
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: null }));
  };

  const validateStep = () => {
    const newErrors = {};
    switch (currentStep) {
      case 1: if (!formData.listing_type) newErrors.listing_type = cl.selectType; break;
      case 2: if (!formData.category) newErrors.category = cl.selectCategory; break;
      case 3:
        if (!formData.title) newErrors.title = cl.titleRequired;
        if (formData.title && formData.title.length < 5) newErrors.title = cl.titleMin;
        if (!formData.owner_name) newErrors.owner_name = cl.nameRequired;
        if (!formData.owner_phone) newErrors.owner_phone = cl.phoneRequired;
        if (!formData.owner_email) newErrors.owner_email = cl.emailRequired;
        break;
      case 4:
        if (!formData.postal_code) newErrors.postal_code = cl.postalRequired;
        if (!formData.country) newErrors.country = cl.countryRequired;
        break;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => { if (validateStep()) setCurrentStep(prev => Math.min(prev + 1, 6)); };
  const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleSubmit = async () => {
    if (!membership || membership.status !== 'active') {
      toast.error(cl.needsMembership);
      window.location.href = createPageUrl('Pricing');
      return;
    }
    createMutation.mutate({
      ...formData,
      price: formData.price ? parseFloat(formData.price) : null,
      price_min: formData.price_min ? parseFloat(formData.price_min) : null,
      price_max: formData.price_max ? parseFloat(formData.price_max) : null,
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (formData.images && formData.images.length >= 10) { toast.error(cl.maxImages); return; }
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      handleChange('images', [...(formData.images || []), file_url]);
      toast.success(cl.imageUploaded);
    } catch (error) { toast.error(cl.imageError); }
  };

  const categories = Object.entries(cl.categories).map(([value, { label, desc }]) => ({
    value, label, desc, icon: categoryIcons[value] || Tag
  }));

  const steps = cl.steps.map((title, i) => ({ id: i + 1, title, description: cl.stepsDesc[i] }));

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{cl.step1Title}</h2>
              <p className="text-slate-500">{cl.step1Desc}</p>
            </div>
            <RadioGroup value={formData.listing_type} onValueChange={(v) => handleChange('listing_type', v)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Label htmlFor="offer" className={`flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-all ${formData.listing_type === 'offer' ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <RadioGroupItem value="offer" id="offer" className="sr-only" />
                <div className="w-16 h-16 rounded-2xl bg-teal-500 flex items-center justify-center mb-4"><ArrowRight className="w-8 h-8 text-white" /></div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{cl.offer}</h3>
                <p className="text-slate-500">{cl.offerDesc}</p>
              </Label>
              <Label htmlFor="demand" className={`flex flex-col p-6 rounded-2xl border-2 cursor-pointer transition-all ${formData.listing_type === 'demand' ? 'border-amber-500 bg-amber-50' : 'border-slate-200 hover:border-slate-300'}`}>
                <RadioGroupItem value="demand" id="demand" className="sr-only" />
                <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center mb-4"><ArrowLeft className="w-8 h-8 text-white" /></div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{cl.demand}</h3>
                <p className="text-slate-500">{cl.demandDesc}</p>
              </Label>
            </RadioGroup>
            {errors.listing_type && <Alert variant="destructive"><AlertCircle className="w-4 h-4" /><AlertDescription>{errors.listing_type}</AlertDescription></Alert>}
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{cl.step2Title}</h2>
              <p className="text-slate-500">{cl.step2Desc}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div key={category.value} onClick={() => handleChange('category', category.value)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${formData.category === category.value ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-slate-300'}`}>
                  <category.icon className={`w-8 h-8 mb-3 ${formData.category === category.value ? 'text-teal-600' : 'text-slate-400'}`} />
                  <h3 className="font-semibold text-slate-900">{category.label}</h3>
                  <p className="text-sm text-slate-500">{category.desc}</p>
                </div>
              ))}
            </div>
            {errors.category && <Alert variant="destructive"><AlertCircle className="w-4 h-4" /><AlertDescription>{errors.category}</AlertDescription></Alert>}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{cl.step3Title}</h2>
              <p className="text-slate-500">{cl.step3Desc}</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{cl.titleLabel}</Label>
                <Input value={formData.title} onChange={(e) => handleChange('title', e.target.value)} placeholder={cl.titlePlaceholder} className={errors.title ? 'border-red-500' : ''} />
                {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
              </div>
              <div className="space-y-2">
                <Label>{cl.descLabel}</Label>
                <Textarea value={formData.description} onChange={(e) => handleChange('description', e.target.value)} placeholder={cl.descPlaceholder} rows={5} />
              </div>
              <div className="border-t pt-4 mt-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">{cl.contactData}</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>{cl.nameLabel}</Label>
                    <Input value={formData.owner_name} onChange={(e) => handleChange('owner_name', e.target.value)} placeholder={cl.namePlaceholder} className={errors.owner_name ? 'border-red-500' : ''} />
                    {errors.owner_name && <p className="text-sm text-red-500">{errors.owner_name}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>{cl.phoneLabel}</Label>
                    <Input value={formData.owner_phone} onChange={(e) => handleChange('owner_phone', e.target.value)} placeholder={cl.phonePlaceholder} className={errors.owner_phone ? 'border-red-500' : ''} />
                    {errors.owner_phone && <p className="text-sm text-red-500">{errors.owner_phone}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>{cl.emailLabel}</Label>
                    <Input type="email" value={formData.owner_email} onChange={(e) => handleChange('owner_email', e.target.value)} placeholder={cl.emailPlaceholder} className={errors.owner_email ? 'border-red-500' : ''} />
                    {errors.owner_email && <p className="text-sm text-red-500">{errors.owner_email}</p>}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <Label>{cl.images}</Label>
                <div className="grid grid-cols-3 gap-4">
                  {formData.images?.map((url, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden">
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      <button onClick={() => handleChange('images', formData.images.filter((_, i) => i !== index))} className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {(!formData.images || formData.images.length < 10) && (
                    <label className="aspect-square rounded-lg border-2 border-dashed border-slate-300 hover:border-teal-500 cursor-pointer flex flex-col items-center justify-center transition-colors">
                      <Upload className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="text-sm text-slate-500">{cl.uploadImage}</span>
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </label>
                  )}
                </div>
                <p className="text-xs text-slate-500">{formData.images?.length || 0} {cl.imagesCount}</p>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{cl.step4Title}</h2>
              <p className="text-slate-500">{cl.step4Desc}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label><MapPin className="w-4 h-4 inline mr-1" />{cl.postalCode}</Label>
                <Input value={formData.postal_code} onChange={(e) => handleChange('postal_code', e.target.value)} placeholder="06600" className={errors.postal_code ? 'border-red-500' : ''} />
                {errors.postal_code && <p className="text-sm text-red-500">{errors.postal_code}</p>}
              </div>
              <div className="space-y-2">
                <Label>{cl.city}</Label>
                <Input value={formData.city} onChange={(e) => handleChange('city', e.target.value)} placeholder={cl.cityPlaceholder} />
              </div>
              <div className="space-y-2">
                <Label>{cl.country}</Label>
                <Select value={formData.country} onValueChange={(v) => handleChange('country', v)}>
                  <SelectTrigger><SelectValue placeholder={cl.selectCountry} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="El Salvador">🇸🇻 El Salvador</SelectItem>
                    <SelectItem value="España">🇪🇸 España</SelectItem>
                    <SelectItem value="Estados Unidos">🇺🇸 Estados Unidos</SelectItem>
                    <SelectItem value="Italia">🇮🇹 Italia</SelectItem>
                  </SelectContent>
                </Select>
                {errors.country && <p className="text-sm text-red-500">{errors.country}</p>}
              </div>
              <div className="space-y-2">
                <Label>{cl.state}</Label>
                <Input value={formData.state} onChange={(e) => handleChange('state', e.target.value)} placeholder="Ex: California" />
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-100">
              <LocationPickerMap 
                addressData={{
                  city: formData.city,
                  state: formData.state,
                  postal_code: formData.postal_code,
                  country: formData.country
                }}
                onLocationChange={(coords) => {
                  handleChange('latitude', coords[0]);
                  handleChange('longitude', coords[1]);
                }}
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{cl.step5Title}</h2>
              <p className="text-slate-500">{cl.step5Desc}</p>
            </div>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>{cl.priceType}</Label>
                <RadioGroup value={formData.price_type} onValueChange={(v) => handleChange('price_type', v)} className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {[{ value: 'fixed', label: cl.fixed }, { value: 'negotiable', label: cl.negotiable }, { value: 'range', label: cl.range }, { value: 'on_request', label: cl.onRequest }].map((option) => (
                    <Label key={option.value} className={`flex items-center justify-center p-3 rounded-lg border cursor-pointer transition-all ${formData.price_type === option.value ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <RadioGroupItem value={option.value} className="sr-only" />{option.label}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
              {formData.price_type !== 'on_request' && (
                formData.price_type === 'range' ? (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{cl.priceMin}</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input type="number" value={formData.price_min} onChange={(e) => handleChange('price_min', e.target.value)} placeholder="0" className="pl-9" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>{cl.priceMax}</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <Input type="number" value={formData.price_max} onChange={(e) => handleChange('price_max', e.target.value)} placeholder="0" className="pl-9" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label>{cl.price}</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input type="number" value={formData.price} onChange={(e) => handleChange('price', e.target.value)} placeholder="0" className="pl-9" />
                    </div>
                  </div>
                )
              )}
              <div className="space-y-2">
                <Label>{cl.currency}</Label>
                <Select value={formData.currency} onValueChange={(v) => handleChange('currency', v)}>
                  <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD $</SelectItem>
                    <SelectItem value="EUR">EUR €</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{cl.step6Title}</h2>
              <p className="text-slate-500">{cl.step6Desc}</p>
            </div>
            {(!membership || membership.status !== 'active') && (
              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  {cl.membershipAlert} <Link to={createPageUrl('Pricing')} className="underline font-semibold">{cl.viewPlans}</Link>
                </AlertDescription>
              </Alert>
            )}
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <Badge className={formData.listing_type === 'offer' ? 'bg-teal-500' : 'bg-amber-500'}>
                    {formData.listing_type === 'offer' ? cl.offer : cl.demand}
                  </Badge>
                  <Badge variant="outline">{categories.find(c => c.value === formData.category)?.label}</Badge>
                </div>
                <h3 className="text-xl font-bold text-slate-900">{formData.title}</h3>
                {formData.description && <p className="text-slate-600">{formData.description}</p>}
                <div className="flex items-center text-slate-500">
                  <MapPin className="w-4 h-4 mr-2" />
                  CP: {formData.postal_code}{formData.city && ` • ${formData.city}`}{formData.state && `, ${formData.state}`}
                </div>
                {formData.price_type !== 'on_request' && (
                  <div className="flex items-center text-lg font-bold text-slate-900">
                    <DollarSign className="w-5 h-5 mr-1" />
                    {formData.price_type === 'range' ? `${formData.price_min?.toLocaleString()} - ${formData.price_max?.toLocaleString()}` : formData.price?.toLocaleString()} {formData.currency}
                    {formData.price_type === 'negotiable' && <Badge variant="outline" className="ml-2">{cl.negotiable}</Badge>}
                  </div>
                )}
                {formData.images?.length > 0 && (
                  <div className="flex gap-2">
                    {formData.images.map((url, index) => <img key={index} src={url} alt="" className="w-16 h-16 rounded-lg object-cover" />)}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${currentStep > step.id ? 'bg-teal-500 text-white' : currentStep === step.id ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {currentStep > step.id ? <CheckCircle2 className="w-5 h-5" /> : step.id}
                  </div>
                  <span className={`text-xs mt-2 hidden sm:block ${currentStep >= step.id ? 'text-slate-900' : 'text-slate-400'}`}>{step.title}</span>
                </div>
                {index < steps.length - 1 && <div className={`flex-1 h-1 mx-2 rounded ${currentStep > step.id ? 'bg-teal-500' : 'bg-slate-200'}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>

        <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm">
          <CardContent className="p-8">
            <AnimatePresence mode="wait">
              <motion.div key={currentStep} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>
          </CardContent>
        </Card>

        <div className="flex justify-between mt-6 [&_button[variant='outline']]:bg-white/10 [&_button[variant='outline']]:text-white [&_button[variant='outline']]:border-white/30">
          <Button variant="outline" onClick={handleBack} disabled={currentStep === 1} className="bg-white/10 text-white border-white/30 hover:bg-white/20">
            <ArrowLeft className="w-4 h-4 mr-2" />{cl.previous}
          </Button>
          {currentStep < 6 ? (
            <Button onClick={handleNext} className="bg-slate-900 hover:bg-slate-800">
              {cl.next}<ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="bg-teal-600 hover:bg-teal-700" disabled={createMutation.isPending}>
              {createMutation.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{cl.publishing}</> : <><CheckCircle2 className="w-4 h-4 mr-2" />{cl.publish}</>}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}