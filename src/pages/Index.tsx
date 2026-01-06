import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import ManthanCountdown from '@/components/ManthanCountdown';
import KBBRoadmap from '@/components/KBBRoadmap';
import { cn } from '@/lib/utils';
import { ArrowRight, Users, Target, TrendingUp, Sparkles, Heart, Rocket } from 'lucide-react';
import heroBanyanTree from '@/assets/hero-banyan-tree.jpg';
import entrepreneurWoman from '@/assets/entrepreneur-woman.jpg';

const Index: React.FC = () => {
  const { t, isHindi } = useLanguage();

  const stats = [
    { value: '81', label: isHindi ? 'उद्यमी' : 'Entrepreneurs' },
    { value: '89%', label: isHindi ? 'पंजीकृत' : 'Registered' },
    { value: '7+', label: isHindi ? 'जिले' : 'Districts' },
  ];

  const inspirationalQuotes = [
    {
      quote: isHindi 
        ? 'जड़ें जितनी गहरी, छाया उतनी विशाल।'
        : 'The deeper the roots, the greater the shade.',
      context: isHindi ? '— बरगद का संदेश' : '— The Bargad Message',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-hero bg-bargad-pattern">
      <Header />
      
      {/* Hero Section with Full Image */}
      <section className="relative pt-20 md:pt-24 pb-16 md:pb-24 min-h-[90vh] flex items-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img 
            src={heroBanyanTree} 
            alt="Majestic Banyan tree in rural India" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-saffron/20 text-saffron mb-6 animate-fade-in backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-saffron animate-pulse" />
              <span className={cn("text-sm font-medium", isHindi && "font-hindi")}>
                {isHindi ? 'पूर्वांचल के उद्यमियों के लिए' : 'For Purvanchal Entrepreneurs'}
              </span>
            </div>
            
            <h1 className={cn(
              "text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-4 animate-fade-in-up",
              isHindi && "font-hindi"
            )}
            style={{ animationDelay: '0.1s' }}
            >
              {t('hero.title')}
            </h1>
            
            <p className={cn(
              "text-2xl md:text-3xl text-bargad-leaf font-semibold mb-4 animate-fade-in-up",
              isHindi && "font-hindi"
            )}
            style={{ animationDelay: '0.2s' }}
            >
              {t('hero.subtitle')}
            </p>
            
            <p className={cn(
              "text-lg text-muted-foreground mb-6 animate-fade-in-up",
              isHindi && "font-hindi"
            )}
            style={{ animationDelay: '0.3s' }}
            >
              {t('hero.description')}
            </p>

            {/* Inspirational Quote */}
            <div 
              className="bg-card/80 backdrop-blur-sm rounded-2xl p-4 mb-8 border border-saffron/20 animate-fade-in-up"
              style={{ animationDelay: '0.35s' }}
            >
              <p className={cn(
                "text-lg italic text-foreground",
                isHindi && "font-hindi"
              )}>
                "{inspirationalQuotes[0].quote}"
              </p>
              <p className={cn(
                "text-sm text-saffron mt-2",
                isHindi && "font-hindi"
              )}>
                {inspirationalQuotes[0].context}
              </p>
            </div>
            
            <div 
              className="flex flex-col sm:flex-row gap-4 animate-fade-in-up"
              style={{ animationDelay: '0.4s' }}
            >
              <Button asChild variant="hero" size="xl">
                <Link to="/practice" className={cn("gap-2", isHindi && "font-hindi")}>
                  {t('hero.cta')}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="heroOutline" size="xl">
                <Link to="/about" className={isHindi ? "font-hindi" : ""}>
                  {t('hero.learnMore')}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Manthan Countdown Section */}
      <section className="py-8 md:py-12 bg-bargad-deep/5">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto">
            <ManthanCountdown />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-primary/5">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-8 md:gap-16">
            {stats.map((stat, index) => (
              <div 
                key={index} 
                className="text-center animate-fade-in-up"
                style={{ animationDelay: `${0.1 * index}s` }}
              >
                <p className="text-3xl md:text-4xl font-bold text-gradient-bargad">
                  {stat.value}
                </p>
                <p className={cn(
                  "text-sm text-muted-foreground mt-1",
                  isHindi && "font-hindi"
                )}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Motivation Section - Why You Can Do This */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className={cn(
              "text-3xl md:text-4xl font-bold text-foreground mb-4",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'आप भी बन सकते हैं बरगद' : 'You Can Become a Bargad Too'}
            </h2>
            <p className={cn(
              "text-lg text-muted-foreground max-w-2xl mx-auto",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? 'हर बड़ा पेड़ एक छोटे बीज से शुरू होता है। आपकी यात्रा भी आज से शुरू होती है।'
                : 'Every mighty tree begins as a small seed. Your journey begins today.'
              }
            </p>
          </div>

          {/* Entrepreneur Image */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="relative rounded-3xl overflow-hidden shadow-elevated group">
              <img 
                src={entrepreneurWoman} 
                alt="Woman entrepreneur in her workshop" 
                className="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <p className={cn(
                  "text-lg font-semibold text-foreground",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? 'सुनीता जैसी हजारों उद्यमी' : 'Thousands of entrepreneurs like Sunita'}
                </p>
                <p className={cn(
                  "text-sm text-muted-foreground",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? 'अपने हुनर से बना रही हैं पहचान' : 'Building identity through their craft'}
                </p>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Heart className="h-6 w-6" />,
                title: isHindi ? 'आपकी कहानी, आपकी ताकत' : 'Your Story, Your Strength',
                description: isHindi 
                  ? 'हर संघर्ष एक सबक है, हर अनुभव एक मूल्य।'
                  : 'Every struggle is a lesson, every experience has value.',
              },
              {
                icon: <Sparkles className="h-6 w-6" />,
                title: isHindi ? 'AI आपका साथी' : 'AI as Your Partner',
                description: isHindi 
                  ? 'प्रोत्साहन और सुधार - दोनों के साथ आगे बढ़ें।'
                  : 'Move forward with both encouragement and improvement.',
              },
              {
                icon: <Rocket className="h-6 w-6" />,
                title: isHindi ? 'राष्ट्रीय मंच' : 'National Platform',
                description: isHindi 
                  ? 'TV पर अपने व्यवसाय को दिखाने का मौका।'
                  : 'Opportunity to showcase your business on national TV.',
              },
            ].map((feature, index) => (
              <div 
                key={index}
                className="module-card card-hover text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-bargad text-primary-foreground flex items-center justify-center mx-auto mb-4">
                  {feature.icon}
                </div>
                <h3 className={cn(
                  "text-lg font-semibold text-foreground mb-2",
                  isHindi && "font-hindi"
                )}>
                  {feature.title}
                </h3>
                <p className={cn(
                  "text-sm text-muted-foreground",
                  isHindi && "font-hindi"
                )}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KBB Program Roadmap - Full Timeline */}
      <section className="py-16 md:py-24 bg-card/50">
        <div className="container mx-auto px-4">
          <KBBRoadmap />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="bg-gradient-bargad rounded-3xl p-8 md:p-12 text-center text-primary-foreground shadow-elevated relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-saffron/10 rounded-full blur-2xl" />
            
            <div className="relative z-10">
              <h2 className={cn(
                "text-3xl md:text-4xl font-bold mb-4",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'सपने देखना बंद न करें' : "Don't Stop Dreaming"}
              </h2>
              <p className={cn(
                "text-xl opacity-90 mb-4 font-semibold",
                isHindi && "font-hindi"
              )}>
                {isHindi 
                  ? 'आज का बीज, कल का बरगद'
                  : "Today's seed, tomorrow's Bargad"
                }
              </p>
              <p className={cn(
                "text-lg opacity-80 mb-8 max-w-2xl mx-auto",
                isHindi && "font-hindi"
              )}>
                {isHindi 
                  ? 'हजारों उद्यमियों ने यहाँ से शुरुआत की। अब आपकी बारी है।'
                  : 'Thousands of entrepreneurs started here. Now it\'s your turn.'
                }
              </p>
              <Button asChild variant="secondary" size="xl">
                <Link to="/practice" className={cn("gap-2", isHindi && "font-hindi")}>
                  {isHindi ? 'अभी शुरू करें' : 'Start Now'}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className={cn(
              "text-sm text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? '© 2024 कौन बनेगा बरगद - जागृति की पहल'
                : '© 2024 Kaun Banega Bargad - A Jagriti Initiative'
              }
            </p>
            <div className="flex items-center gap-6">
              <Link 
                to="/about" 
                className={cn(
                  "text-sm text-muted-foreground hover:text-foreground transition-colors",
                  isHindi && "font-hindi"
                )}
              >
                {t('nav.about')}
              </Link>
              <a 
                href="mailto:support@kbb.org" 
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                {isHindi ? 'संपर्क करें' : 'Contact'}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
