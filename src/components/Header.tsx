import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import LanguageToggle from './LanguageToggle';
import { cn } from '@/lib/utils';
import { Menu, X, TreeDeciduous, LogOut, Shield } from 'lucide-react';
import { Button } from './ui/button';

const Header: React.FC = () => {
  const { t, isHindi } = useLanguage();
  const { user, role, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { path: '/', label: t('nav.home') },
    { path: '/practice', label: t('nav.practice') },
    { path: '/progress', label: t('nav.progress') },
    { path: '/about', label: t('nav.about') },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-jagriti-blue/95 backdrop-blur-md border-b border-jagriti-blue-light/30">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-18">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <TreeDeciduous className="h-8 w-8 text-jagriti-orange transition-transform duration-300 group-hover:scale-110" />
              <div className="absolute -inset-1 bg-jagriti-orange/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <div className="flex flex-col">
              <span className={cn(
                "text-lg font-bold text-white leading-tight",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'कौन बनेगा बरगद' : 'KBB'}
              </span>
              {!isHindi && (
                <span className="text-xs text-jagriti-orange/80">Kaun Banega Bargad</span>
              )}
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "relative py-2 text-sm font-medium transition-colors duration-300",
                  isHindi && "font-hindi",
                  location.pathname === link.path
                    ? "text-jagriti-orange"
                    : "text-white/70 hover:text-white"
                )}
              >
                {link.label}
                {location.pathname === link.path && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-jagriti-orange rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {role === 'admin' && (
              <Link to="/admin">
                <Button variant="ghost" size="sm" className="gap-1 text-white/80 hover:text-white hover:bg-white/10">
                  <Shield className="h-4 w-4" />
                  <span className="hidden sm:inline">{isHindi ? 'डैशबोर्ड' : 'Dashboard'}</span>
                </Button>
              </Link>
            )}
            
            {user ? (
              <Button variant="ghost" size="sm" onClick={() => signOut()} className="text-white/80 hover:text-white hover:bg-white/10">
                <LogOut className="h-4 w-4" />
              </Button>
            ) : (
              <Link to="/auth">
                <Button size="sm" className="bg-jagriti-orange hover:bg-jagriti-orange-dark text-white border-0">
                  {isHindi ? 'लॉगिन' : 'Login'}
                </Button>
              </Link>
            )}
            
            <LanguageToggle />
            
            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t border-jagriti-blue-light/30 animate-fade-in">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "px-4 py-3 rounded-lg text-base font-medium transition-colors duration-300",
                    isHindi && "font-hindi",
                    location.pathname === link.path
                      ? "bg-jagriti-orange/20 text-jagriti-orange"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
