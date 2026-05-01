import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Check, X, Zap, Building2, Briefcase, Crown, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { createPageUrl } from '@/utils';
import { toast } from 'sonner';
import { useLanguage } from '../components/LanguageContext';

const planIcons = { basic: Zap, professional: Briefcase, enterprise: Building2 };
const planIds = ['basic', 'professional', 'enterprise'];
const monthlyPrice = { basic: { USD: 19, EUR: 18 }, professional: { USD: 49, EUR: 46 }, enterprise: { USD: 149, EUR: 140 } };
const yearlyPrice = { basic: { USD: 190, EUR: 180 }, professional: { USD: 490, EUR: 460 }, enterprise: { USD: 1490, EUR: 1400 } };

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(true);
  const [currency, setCurrency] = useState('USD');
  const { t } = useLanguage();
  const p = t.pricing;

  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const { data: currentMembership } = useQuery({
    queryKey: ['currentMembership', user?.email],
    queryFn: async () => { const m = await base44.entities.Membership.filter({ user_email: user.email }); return m[0]; },
    enabled: !!user?.email,
  });

  const createMembershipMutation = useMutation({
    mutationFn: (planData) => base44.entities.Membership.create(planData),
    onSuccess: () => { toast.success(p.success); window.location.href = createPageUrl('Dashboard'); },
  });

  const handleSelectPlan = (planId) => {
    if (!user) { base44.auth.redirectToLogin(createPageUrl('Pricing')); return; }
    const price = isAnnual ? yearlyPrice[planId][currency] : monthlyPrice[planId][currency];
    const expiresAt = new Date();
    if (isAnnual) expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    else expiresAt.setMonth(expiresAt.getMonth() + 1);
    createMembershipMutation.mutate({
      user_email: user.email, plan: planId,
      billing_cycle: isAnnual ? 'annual' : 'monthly', status: 'active',
      starts_at: new Date().toISOString().split('T')[0],
      expires_at: expiresAt.toISOString().split('T')[0],
      price_paid: price, currency, auto_renew: true
    });
  };

  const freeMonthsBadge = { basic: p.freeMonth, professional: p.freeMonths2, enterprise: p.freeMonths3 };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge className="mb-6 bg-teal-500/20 text-teal-300 border-teal-500/30 px-4 py-1.5">
            <Crown className="w-4 h-4 mr-2" />{p.badge}
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">{p.title}</h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-10">{p.desc}</p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <div className="flex items-center gap-4">
              <span className={!isAnnual ? 'text-white font-medium' : 'text-slate-400'}>{p.monthly}</span>
              <Switch checked={isAnnual} onCheckedChange={setIsAnnual} className="data-[state=checked]:bg-slate-600" />
              <span className={isAnnual ? 'text-white font-medium' : 'text-slate-400'}>{p.annual}</span>
              {isAnnual && <Badge className="bg-green-500 text-white">{p.save}</Badge>}
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-lg p-1">
              <Button size="sm" variant="ghost" onClick={() => setCurrency('USD')}
                className={currency === 'USD' ? 'bg-white text-slate-900' : 'text-white hover:bg-white/10'}>USD $</Button>
              <Button size="sm" variant="ghost" onClick={() => setCurrency('EUR')}
                className={currency === 'EUR' ? 'bg-white text-slate-900' : 'text-white hover:bg-white/10'}>EUR €</Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-20">
        <div className="grid md:grid-cols-3 gap-6 [&_.bg-slate-50]:bg-slate-800/60 [&_.border-slate-200]:border-slate-600 [&_.text-slate-500]:text-slate-300 [&_.text-slate-900]:text-white">
          {planIds.map((planId, index) => {
            const Icon = planIcons[planId];
            const price = isAnnual ? yearlyPrice[planId][currency] : monthlyPrice[planId][currency];
            const currencySymbol = currency === 'USD' ? '$' : '€';
            const isCurrentPlan = currentMembership?.plan === planId;
            const isPopular = planId === 'professional';
            const features = p.features[planId];
            const planInfo = p.plans[planId];

            return (
              <motion.div key={planId} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}>
                <Card className={`relative overflow-hidden border-2 h-full ${isPopular ? 'border-slate-700 shadow-xl' : 'border-slate-200 shadow-lg'}`}>
                  {isPopular && (
                    <div className="absolute top-0 right-0 bg-slate-700 text-white text-xs font-semibold px-3 py-1 rounded-bl-lg">
                      {p.mostPopular}
                    </div>
                  )}
                  <CardHeader className="bg-slate-50 pb-6">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6" />
                    </div>
                    <CardTitle className="text-2xl">{planInfo.name}</CardTitle>
                    <CardDescription className="text-slate-900 font-medium">{planInfo.desc}</CardDescription>
                    <div className="mt-4">
                      <span className="text-4xl font-bold text-slate-900">{currencySymbol}{price.toLocaleString()}</span>
                      <span className="text-slate-500">/{isAnnual ? p.perYear : p.perMonth}</span>
                      {isAnnual && (
                        <>
                          <p className="text-sm text-slate-500 mt-1">{currencySymbol}{Math.round(price / 12).toLocaleString()} {currency}/{p.perMonthShort}</p>
                          <Badge className="mt-2 bg-green-500 text-white">{freeMonthsBadge[planId]}</Badge>
                        </>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <ul className="space-y-3 mb-8">
                      {features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-3">
                          {feature.included ? <Check className="w-5 h-5 text-green-500 flex-shrink-0" /> : <X className="w-5 h-5 text-slate-300 flex-shrink-0" />}
                          <span className={feature.included ? 'text-slate-700' : 'text-slate-400'}>{feature.text}</span>
                        </li>
                      ))}
                    </ul>
                    <Button className="w-full bg-slate-800 hover:bg-slate-900" onClick={() => handleSelectPlan(planId)}
                      disabled={isCurrentPlan || createMembershipMutation.isPending}>
                      {createMembershipMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        : isCurrentPlan ? p.currentPlan : <>{p.choose} {planInfo.name}<ArrowRight className="w-4 h-4 ml-2" /></>}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-20">
          <h2 className="text-2xl font-bold text-white text-center mb-10">{p.faq}</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {[{ q: p.q1, a: p.a1 }, { q: p.q2, a: p.a2 }, { q: p.q3, a: p.a3 }, { q: p.q4, a: p.a4 }].map((item, i) => (
              <Card key={i} className="border-0 shadow-sm bg-white/10 backdrop-blur-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-white mb-2">{item.q}</h3>
                  <p className="text-slate-300 text-sm">{item.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}