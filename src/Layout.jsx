import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  Menu, Home, Search, Plus, LayoutDashboard, 
  CreditCard, User, LogOut, Settings, Languages, Map
} from 'lucide-react';
import { LanguageProvider, useLanguage } from './components/LanguageContext';

function LayoutInner({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, toggleLang, t } = useLanguage();

  const navItems = [
    { name: t.nav.home, path: 'Home', icon: Home },
    { name: t.nav.explore, path: 'Explore', icon: Search },
    { name: t.nav.intelligence, path: 'MarketIntelligence', icon: Settings },
    { name: lang === 'es' ? 'Mapa' : 'Map', path: 'MapExplore', icon: Map },
    { name: t.nav.publish, path: 'CreateListing', icon: Plus },
    { name: t.nav.plans, path: 'Pricing', icon: CreditCard },
  ];

  useEffect(() => {
    const loadUser = async () => {
      try {
        const isAuth = await base44.auth.isAuthenticated();
        if (isAuth) {
          const userData = await base44.auth.me();
          setUser(userData);
        }
      } catch (e) {}
    };
    loadUser();
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => base44.auth.logout();
  const isTransparentHeader = currentPageName === 'Home' && !isScrolled;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isTransparentHeader 
          ? 'bg-transparent' 
          : 'bg-white/95 backdrop-blur-md border-b shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-2">
              <img
                src="https://media.base44.com/images/public/696d5ce5873715e73e8dc984/035dbcc63_ChatGPTImage29Jan202607_01_11.png"
                alt="RealAIGroup"
                className="w-20 h-20 rounded-2xl object-cover flex-shrink-0 bg-white p-0.5 shadow-md"
              />
              <div className="flex flex-col">
                <span className={`text-3xl font-bold leading-tight ${isTransparentHeader ? 'text-white' : 'text-slate-900'}`}>
                  Real<span className="text-yellow-400">AI</span>Group
                </span>
                <span className={`text-xs font-medium ${isTransparentHeader ? 'text-white/70' : 'text-slate-500'}`}>
                  CEO: M. Sandoval
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={createPageUrl(item.path)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    currentPageName === item.path
                      ? isTransparentHeader
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-100 text-slate-900'
                      : isTransparentHeader
                        ? 'text-white/80 hover:text-white hover:bg-white/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {item.name}
                </Link>
              ))}
            </nav>

            {/* Right side */}
            <div className="flex items-center gap-2">
              {/* Language Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleLang}
                className={`flex items-center gap-1.5 font-semibold text-sm px-3 ${
                  isTransparentHeader 
                    ? 'text-white/80 hover:text-white hover:bg-white/10' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Languages className="w-4 h-4" />
                {lang === 'es' ? 'EN' : 'ES'}
              </Button>

              {user && (
                <>
                  <Link to={createPageUrl('Dashboard')} className="hidden sm:block">
                    <Button 
                      variant={isTransparentHeader ? 'outline' : 'default'}
                      size="sm"
                      className={isTransparentHeader ? 'bg-slate-900/80 border-0 text-white hover:bg-slate-900' : 'bg-slate-800 hover:bg-slate-900 text-white'}
                    >
                      <LayoutDashboard className="w-4 h-4 mr-2" />
                      {t.nav.dashboard}
                    </Button>
                  </Link>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full">
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-slate-200 text-slate-700 text-sm">
                            {user.full_name?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <div className="px-3 py-2">
                        <p className="font-medium text-slate-900">{user.full_name}</p>
                        <p className="text-sm text-slate-500">{user.email}</p>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl('Profile')} className="cursor-pointer">
                          <User className="w-4 h-4 mr-2" />
                          {t.userMenu.profile}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl('Dashboard')} className="cursor-pointer">
                          <LayoutDashboard className="w-4 h-4 mr-2" />
                          {t.userMenu.dashboard}
                        </Link>
                      </DropdownMenuItem>
                      {user?.role === 'admin' && (
                        <DropdownMenuItem asChild>
                          <Link to={createPageUrl('AdminPanel')} className="cursor-pointer bg-purple-50">
                            <CreditCard className="w-4 h-4 mr-2 text-purple-600" />
                            <span className="text-purple-600 font-medium">{t.userMenu.adminPanel}</span>
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem asChild>
                        <Link to={createPageUrl('Pricing')} className="cursor-pointer">
                          <CreditCard className="w-4 h-4 mr-2" />
                          {t.userMenu.membership}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                        <LogOut className="w-4 h-4 mr-2" />
                        {t.userMenu.logout}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              )}

              {/* Mobile menu button */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className={`md:hidden ${isTransparentHeader ? 'text-white' : ''}`}
                  >
                    <Menu className="w-5 h-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80">
                  <div className="flex flex-col h-full">
                    <div className="mb-8 flex items-center gap-2">
                      <img src="https://media.base44.com/images/public/696d5ce5873715e73e8dc984/035dbcc63_ChatGPTImage29Jan202607_01_11.png" alt="RealAIGroup" className="w-24 h-24 rounded-2xl object-cover flex-shrink-0 bg-white p-1 shadow-md" />
                      <div className="flex flex-col">
                        <span className="text-3xl font-bold text-slate-900">Real<span className="text-yellow-400">AI</span>Group</span>
                        <span className="text-xs text-slate-500">CEO: M. Sandoval</span>
                      </div>
                    </div>
                    
                    <nav className="flex flex-col gap-1">
                      {navItems.map((item) => (
                        <Link
                          key={item.path}
                          to={createPageUrl(item.path)}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                            currentPageName === item.path
                              ? 'bg-slate-100 text-slate-900'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <item.icon className="w-5 h-5" />
                          {item.name}
                        </Link>
                      ))}
                      {user && (
                        <Link
                          to={createPageUrl('Dashboard')}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                            currentPageName === 'Dashboard'
                              ? 'bg-slate-100 text-slate-900'
                              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                          }`}
                        >
                          <LayoutDashboard className="w-5 h-5" />
                          {t.nav.dashboard}
                        </Link>
                      )}
                    </nav>

                    {/* Language toggle mobile */}
                    <div className="mt-4 px-4">
                      <Button variant="outline" className="w-full" onClick={toggleLang}>
                        <Languages className="w-4 h-4 mr-2" />
                        {lang === 'es' ? 'Switch to English' : 'Cambiar a Español'}
                      </Button>
                    </div>
                    
                    <div className="mt-auto pt-6 border-t">
                      {user && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-3 px-4">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-slate-200 text-slate-700">
                                {user.full_name?.[0] || 'U'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-slate-900">{user.full_name}</p>
                              <p className="text-sm text-slate-500">{user.email}</p>
                            </div>
                          </div>
                          <Button 
                            variant="outline" 
                            className="w-full text-slate-600 hover:bg-slate-50"
                            onClick={handleLogout}
                          >
                            <LogOut className="w-4 h-4 mr-2" />
                            {t.userMenu.logout}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className={`flex-1 ${currentPageName === 'Home' ? '' : 'pt-16'}`}>
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <img src="https://media.base44.com/images/public/696d5ce5873715e73e8dc984/035dbcc63_ChatGPTImage29Jan202607_01_11.png" alt="RealAIGroup" className="w-24 h-24 rounded-2xl object-cover flex-shrink-0 bg-white p-1 shadow-md" />
                <div className="flex flex-col">
                    <span className="text-3xl font-bold text-white">Real<span className="text-yellow-400">AI</span>Group</span>
                    <span className="text-xs text-slate-400">CEO: M. Sandoval</span>
                  </div>
              </div>
              <p className="text-slate-400 text-sm">{t.footer.tagline}</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">{t.footer.platform}</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link to={createPageUrl('Explore')} className="hover:text-white transition-colors">{t.footer.explore}</Link></li>
                <li><Link to={createPageUrl('CreateListing')} className="hover:text-white transition-colors">{t.footer.publish}</Link></li>
                <li><Link to={createPageUrl('Pricing')} className="hover:text-white transition-colors">{t.footer.plans}</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">{t.footer.categories}</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.realEstate}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.services}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.products}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.employment}</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">{t.footer.legal}</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.terms}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.privacy}</a></li>
                <li><a href="#" className="hover:text-white transition-colors">{t.footer.cookies}</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-800 mt-10 pt-8 text-center text-sm text-slate-400">
            <p>© {new Date().getFullYear()} RealAIGroup. {t.footer.rights}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function Layout({ children, currentPageName }) {
  return (
    <LanguageProvider>
      <LayoutInner currentPageName={currentPageName}>{children}</LayoutInner>
    </LanguageProvider>
  );
}