import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import KBBRoadmap from '@/components/KBBRoadmap';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  TreeDeciduous, 
  Heart, 
  Target, 
  Users, 
  Sparkles,
  ArrowRight,
  MapPin,
  Award,
  Rocket,
  HandHeart,
  TrendingUp,
  Lightbulb,
  HardDrive,
  Zap
} from 'lucide-react';
import heroBanyanTree from '@/assets/hero-banyan-tree.jpg';

const About: React.FC = () => {
  const { isHindi } = useLanguage();

  // Key cohort insights from Udyami data
  const cohortInsights = [
    {
      icon: <Users className="h-6 w-6" />,
      title: isHindi ? 'उद्यमी प्रोफाइल' : 'Entrepreneur Profile',
      description: isHindi 
        ? '69% उद्यमी 21-40 आयु वर्ग में, 89% पंजीकृत व्यवसाय।'
        : '69% founders aged 21-40, 89% formally registered businesses.',
    },
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: isHindi ? 'लाभप्रदता' : 'Profitability',
      description: isHindi 
        ? '57% उद्यमी लाभकारी, स्थानीय और जिला बाजारों पर ध्यान।'
        : '57% enterprises profitable, focused on local and district markets.',
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: isHindi ? 'प्रमुख क्षेत्र' : 'Key Sectors',
      description: isHindi 
        ? 'कृषि और हस्तशिल्प में केंद्रित, 59% स्थानीय बाजार।'
        : 'Concentrated in Agriculture and Handicrafts, 59% local market.',
    },
    {
      icon: <Lightbulb className="h-6 w-6" />,
      title: isHindi ? 'विकास का अवसर' : 'Growth Opportunity',
      description: isHindi 
        ? 'वित्तीय समझ और रणनीतिक सोच में सुधार की जरूरत।'
        : 'Improvement needed in Financial Understanding and Strategic Thinking.',
    },
  ];

  const values = [
    {
      icon: <Heart className="h-6 w-6" />,
      title: isHindi ? 'मानवीय दृष्टिकोण' : 'Humanistic Approach',
      description: isHindi 
        ? 'हर उद्यमी की कहानी अनूठी है। हम आपकी यात्रा को सम्मान देते हैं।'
        : 'Every entrepreneur\'s story is unique. We respect your journey.',
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: isHindi ? 'निवेशक-केंद्रित' : 'Investor-Focused',
      description: isHindi 
        ? 'निवेशकों की अपेक्षाओं को समझें और उनके अनुसार तैयार हों।'
        : 'Understand investor expectations and prepare accordingly.',
    },
    {
      icon: <HandHeart className="h-6 w-6" />,
      title: isHindi ? 'समुदाय का साथ' : 'Community Support',
      description: isHindi 
        ? 'अकेले नहीं हैं - साथी उद्यमियों और मेंटर्स का समर्थन पाएं।'
        : 'You\'re not alone - get support from fellow entrepreneurs and mentors.',
    },
    {
      icon: <Sparkles className="h-6 w-6" />,
      title: isHindi ? 'AI-सहायित सीखना' : 'AI-Assisted Learning',
      description: isHindi 
        ? 'व्यक्तिगत प्रतिक्रिया और सुधार सुझाव AI से पाएं।'
        : 'Get personalized feedback and improvement suggestions from AI.',
    },
    {
      icon: <HardDrive className="h-6 w-6" />,
      title: isHindi ? 'कुशल भंडारण' : 'Efficient Storage',
      description: isHindi 
        ? '2MB/वीडियो × 400/दिन = 800MB/दिन को कम करके 120-200MB/दिन किया गया।'
        : 'Reduced from 2MB/video × 400/day = 800MB/day to 120-200MB/day.',
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: isHindi ? 'तेज़ प्रसंस्करण' : 'Fast Processing',
      description: isHindi 
        ? 'AI विश्लेषण के लिए वीडियो को तेज़ी से संपीड़ित और प्रसंस्कृत किया जाता है।'
        : 'Videos are quickly compressed and processed for AI analysis.',
    },
  ];

  const stats = [
    { value: '81', label: isHindi ? 'उद्यमी' : 'Entrepreneurs', icon: <Users className="h-5 w-5" /> },
    { value: '7+', label: isHindi ? 'जिले' : 'Districts', icon: <MapPin className="h-5 w-5" /> },
    { value: '89%', label: isHindi ? 'पंजीकृत' : 'Registered', icon: <Award className="h-5 w-5" /> },
    { value: '57%', label: isHindi ? 'लाभकारी' : 'Profitable', icon: <Rocket className="h-5 w-5" /> },
  ];

  const impactQuotes = [
    {
      quote: isHindi 
        ? 'जड़ें जितनी गहरी, छाया उतनी विशाल। आज का बीज, कल का बरगद।'
        : 'The deeper the roots, the greater the shade. Today\'s seed, tomorrow\'s Bargad.',
      author: isHindi ? '— बरगद का संदेश' : '— The Bargad Message',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-hero bg-bargad-pattern">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Hero Section with Image */}
          <div className="relative rounded-3xl overflow-hidden mb-16">
            <img 
              src={heroBanyanTree}
              alt="Majestic Banyan tree symbolizing entrepreneurial growth"
              className="w-full h-80 md:h-96 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-bargad-leaf/20 backdrop-blur-sm mb-4">
                <TreeDeciduous className="h-8 w-8 text-bargad-leaf" />
              </div>
              <h1 className={cn(
                "text-4xl md:text-5xl font-bold text-foreground mb-2",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'कौन बनेगा बरगद' : 'Kaun Banega Bargad'}
              </h1>
              <p className={cn(
                "text-xl text-bargad-leaf font-semibold",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'अपना उद्यम, अपनी कहानी' : 'Your Enterprise, Your Story'}
              </p>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="bg-card rounded-3xl p-6 md:p-10 shadow-elevated mb-16 text-center">
            <p className={cn(
              "text-xl md:text-2xl text-foreground leading-relaxed mb-6",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? 'बरगद का पेड़ — गहरी जड़ें, विशाल छाया, और अनगिनत पीढ़ियों को आश्रय। जैसे बरगद अपनी जड़ों से मजबूत होता है, वैसे ही पूर्वांचल के उद्यमी अपने संघर्ष और समर्पण से।'
                : 'The Bargad tree — deep roots, vast shade, and shelter for countless generations. Just as the Bargad draws strength from its roots, so do the entrepreneurs of Purvanchal from their struggle and dedication.'
              }
            </p>
            <p className={cn(
              "text-lg text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? 'यह मंच आपको निवेशकों के सामने अपनी कहानी प्रभावी ढंग से पेश करने की ताकत देता है।'
                : 'This platform empowers you to effectively present your story to investors.'
              }
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
            {stats.map((stat, index) => (
              <div 
                key={index}
                className="bg-card rounded-2xl p-6 text-center shadow-soft card-hover"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-saffron/10 text-saffron mb-3">
                  {stat.icon}
                </div>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                <p className={cn(
                  "text-sm text-muted-foreground",
                  isHindi && "font-hindi"
                )}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Cohort Insights Section */}
          <div className="bg-gradient-to-br from-bargad-leaf/10 to-saffron/5 rounded-3xl p-6 md:p-10 shadow-elevated mb-16 border border-bargad-leaf/20">
            <div className="text-center mb-8">
              <h2 className={cn(
                "text-2xl md:text-3xl font-bold text-foreground mb-3",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'उद्यमी समूह की झलक' : 'Cohort Insights'}
              </h2>
              <p className={cn(
                "text-muted-foreground leading-relaxed max-w-2xl mx-auto",
                isHindi && "font-hindi"
              )}>
                {isHindi 
                  ? '7+ जिलों के 74 उद्यमियों के डेटा-आधारित विश्लेषण से प्राप्त अंतर्दृष्टि।'
                  : 'Data-driven insights from analysis of 74 enterprises across 7+ districts.'
                }
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {cohortInsights.map((insight, index) => (
                <div 
                  key={index}
                  className="bg-card/80 backdrop-blur-sm rounded-2xl p-5 flex gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-bargad-leaf/20 text-bargad-leaf flex items-center justify-center flex-shrink-0">
                    {insight.icon}
                  </div>
                  <div>
                    <h3 className={cn(
                      "text-base font-semibold text-foreground mb-1",
                      isHindi && "font-hindi"
                    )}>
                      {insight.title}
                    </h3>
                    <p className={cn(
                      "text-sm text-muted-foreground",
                      isHindi && "font-hindi"
                    )}>
                      {insight.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inspirational Quote */}
          <div className="bg-bargad-deep rounded-3xl p-8 mb-16 text-center">
            <TreeDeciduous className="h-12 w-12 text-bargad-light/50 mx-auto mb-4" />
            <p className={cn(
              "text-xl md:text-2xl text-bargad-light/90 italic mb-4",
              isHindi && "font-hindi"
            )}>
              "{impactQuotes[0].quote}"
            </p>
            <p className={cn(
              "text-bargad-light/60",
              isHindi && "font-hindi"
            )}>
              {impactQuotes[0].author}
            </p>
          </div>

          {/* Values */}
          <div className="mb-16">
            <h2 className={cn(
              "text-3xl font-bold text-center text-foreground mb-10",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'हमारे मूल्य' : 'Our Values'}
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {values.map((value, index) => (
                <div 
                  key={index}
                  className="module-card flex gap-4"
                >
                  <div className="w-14 h-14 rounded-2xl bg-gradient-bargad text-primary-foreground flex items-center justify-center flex-shrink-0">
                    {value.icon}
                  </div>
                  <div>
                    <h3 className={cn(
                      "text-lg font-semibold text-foreground mb-2",
                      isHindi && "font-hindi"
                    )}>
                      {value.title}
                    </h3>
                    <p className={cn(
                      "text-sm text-muted-foreground",
                      isHindi && "font-hindi"
                    )}>
                      {value.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* KBB Program Roadmap */}
          <div className="mb-16">
            <h2 className={cn(
              "text-3xl font-bold text-center text-foreground mb-10",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'KBB यात्रा के चरण' : 'Stages of the KBB Journey'}
            </h2>
            <KBBRoadmap />
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-bargad rounded-3xl p-8 md:p-12 text-center text-primary-foreground shadow-elevated relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-foreground/5 rounded-full blur-3xl" />
            <div className="relative z-10">
              <TreeDeciduous className="h-16 w-16 mx-auto mb-6 opacity-90" />
              <h2 className={cn(
                "text-3xl font-bold mb-4",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'क्या आप तैयार हैं?' : 'Are You Ready?'}
              </h2>
              <p className={cn(
                "text-lg opacity-90 mb-8 max-w-2xl mx-auto",
                isHindi && "font-hindi"
              )}>
                {isHindi 
                  ? 'अपने व्यवसाय को निवेश-योग्य बनाने की यात्रा आज शुरू करें। बरगद की तरह मजबूत बनें।'
                  : 'Start your journey to make your business investment-ready today. Become strong like the Bargad.'
                }
              </p>
              <Button asChild variant="secondary" size="xl">
                <Link to="/practice" className={cn("gap-2", isHindi && "font-hindi")}>
                  {isHindi ? 'अभ्यास शुरू करें' : 'Start Practice'}
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <TreeDeciduous className="h-6 w-6 text-bargad-leaf" />
              <span className={cn(
                "font-semibold text-foreground",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'कौन बनेगा बरगद' : 'Kaun Banega Bargad'}
              </span>
            </div>
            <p className={cn(
              "text-sm text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? '© 2024 जागृति एंटरप्राइज की पहल'
                : '© 2024 A Jagriti Enterprise Initiative'
              }
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;