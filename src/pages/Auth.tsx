import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Eye, EyeOff, Loader2, TreeDeciduous } from 'lucide-react';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email address');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const { user, signIn, signUp, loading } = useAuth();
  const { isHindi } = useLanguage();
  
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [location, setLocation] = useState('');

  // Redirect if already logged in
  useEffect(() => {
    if (user && !loading) {
      navigate('/practice');
    }
  }, [user, loading, navigate]);

  const validateForm = (): boolean => {
    try {
      emailSchema.parse(email);
      passwordSchema.parse(password);
      if (!isLogin && !fullName.trim()) {
        toast.error(isHindi ? 'कृपया अपना नाम दर्ज करें' : 'Please enter your name');
        return false;
      }
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast.error(error.errors[0].message);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error(isHindi ? 'गलत ईमेल या पासवर्ड' : 'Invalid email or password');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success(isHindi ? 'स्वागत है!' : 'Welcome back!');
          navigate('/practice');
        }
      } else {
        const { error } = await signUp(email, password, fullName, phone, businessName, location);
        if (error) {
          if (error.message.includes('already registered')) {
            toast.error(isHindi ? 'यह ईमेल पहले से पंजीकृत है' : 'This email is already registered');
          } else {
            toast.error(error.message);
          }
        } else {
          toast.success(isHindi ? 'खाता बनाया गया!' : 'Account created successfully!');
          navigate('/practice');
        }
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-jagriti-blue flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -right-1/4 w-1/2 h-1/2 bg-jagriti-orange/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-jagriti-orange/5 rounded-full blur-3xl" />
      </div>
      
      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-jagriti-orange mb-4 shadow-lg">
            <TreeDeciduous className="h-8 w-8 text-white" />
          </div>
          <h1 className={cn(
            "text-3xl font-bold text-white",
            isHindi && "font-hindi"
          )}>
            {isHindi ? 'बरगद' : 'Bargad'}
          </h1>
          <p className={cn(
            "text-jagriti-orange mt-1",
            isHindi && "font-hindi"
          )}>
            {isHindi ? 'उद्यमी पिच अभ्यास मंच' : 'Entrepreneur Pitch Practice Platform'}
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <h2 className={cn(
            "text-2xl font-bold text-center mb-6",
            isHindi && "font-hindi"
          )}>
            {isLogin 
              ? (isHindi ? 'लॉग इन करें' : 'Sign In')
              : (isHindi ? 'खाता बनाएं' : 'Create Account')
            }
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <Label htmlFor="fullName" className={cn(isHindi && "font-hindi")}>
                    {isHindi ? 'पूरा नाम *' : 'Full Name *'}
                  </Label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isHindi ? 'अपना नाम दर्ज करें' : 'Enter your name'}
                    className="mt-1"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone" className={cn(isHindi && "font-hindi")}>
                    {isHindi ? 'फोन नंबर' : 'Phone Number'}
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={isHindi ? 'फोन नंबर दर्ज करें' : 'Enter phone number'}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="businessName" className={cn(isHindi && "font-hindi")}>
                    {isHindi ? 'व्यवसाय का नाम' : 'Business Name'}
                  </Label>
                  <Input
                    id="businessName"
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder={isHindi ? 'व्यवसाय का नाम दर्ज करें' : 'Enter business name'}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="location" className={cn(isHindi && "font-hindi")}>
                    {isHindi ? 'स्थान' : 'Location'}
                  </Label>
                  <Input
                    id="location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder={isHindi ? 'जिला/शहर' : 'District/City'}
                    className="mt-1"
                  />
                </div>
              </>
            )}

            <div>
              <Label htmlFor="email" className={cn(isHindi && "font-hindi")}>
                {isHindi ? 'ईमेल *' : 'Email *'}
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isHindi ? 'ईमेल दर्ज करें' : 'Enter your email'}
                className="mt-1"
                required
              />
            </div>

            <div>
              <Label htmlFor="password" className={cn(isHindi && "font-hindi")}>
                {isHindi ? 'पासवर्ड *' : 'Password *'}
              </Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isHindi ? 'पासवर्ड दर्ज करें' : 'Enter password'}
                  className="pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-jagriti-blue hover:bg-jagriti-blue-light text-white shadow-lg"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              <span className={cn(isHindi && "font-hindi")}>
                {isLogin 
                  ? (isHindi ? 'लॉग इन' : 'Sign In')
                  : (isHindi ? 'खाता बनाएं' : 'Create Account')
                }
              </span>
            </Button>
          </form>

          {/* Jagriti team note */}
          {!isLogin && (
            <p className={cn(
              "text-xs text-muted-foreground text-center mt-4",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? 'जागृति टीम के सदस्य @jagriti.org ईमेल से साइन अप करें'
                : 'Jagriti team members: Sign up with @jagriti.org email'
              }
            </p>
          )}

          {/* Toggle login/signup */}
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setIsLogin(!isLogin)}
              className={cn(
                "text-sm text-jagriti-blue hover:text-jagriti-blue-light hover:underline",
                isHindi && "font-hindi"
              )}
            >
              {isLogin 
                ? (isHindi ? 'नया खाता बनाएं' : "Don't have an account? Sign up")
                : (isHindi ? 'पहले से खाता है? लॉग इन करें' : 'Already have an account? Sign in')
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
