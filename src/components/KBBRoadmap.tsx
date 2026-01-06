import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { 
  Sprout, 
  Volume2, 
  Droplets, 
  Eye, 
  Dumbbell, 
  FileText,
  Trophy,
  Tv,
  CheckCircle,
  Clock,
  Zap
} from 'lucide-react';

interface RoadmapPhase {
  id: string;
  titleHi: string;
  titleEn: string;
  dateHi: string;
  dateEn: string;
  descHi: string;
  descEn: string;
  vibeHi: string;
  vibeEn: string;
  outcomeHi: string;
  outcomeEn: string;
  icon: React.ReactNode;
  status: 'completed' | 'active' | 'upcoming' | 'highlight';
  iconBg: string;
}

const roadmapPhases: RoadmapPhase[] = [
  {
    id: 'beejaropan',
    titleHi: 'बीजारोपण',
    titleEn: 'Beejaropan (Sowing the Seed)',
    dateHi: '8-13 दिसंबर, 2025',
    dateEn: 'Dec 8-13, 2025',
    descHi: 'हम सिर्फ फॉर्म नहीं मांग रहे; हम भविष्य के बरगदों के बीज बो रहे हैं।',
    descEn: 'We aren\'t just asking for forms; we are planting the seeds of future Bargads.',
    vibeHi: 'बीज बोना',
    vibeEn: 'Sowing the Seed',
    outcomeHi: 'सभी इच्छुक उद्यमियों से आवेदन प्राप्त',
    outcomeEn: 'Applications received from all interested udyamis',
    icon: <Sprout className="h-5 w-5" />,
    status: 'completed',
    iconBg: 'bg-bargad-leaf',
  },
  {
    id: 'shankhnaad',
    titleHi: 'शंखनाद',
    titleEn: 'Shankhnaad (The Kickoff)',
    dateHi: '8-10 दिसंबर, 2025',
    dateEn: 'Dec 8-10, 2025',
    descHi: 'यह मीटिंग नहीं है; यह वह शुभ ध्वनि है जो नेटवर्क कार्यालयों में क्रांति की शुरुआत करती है।',
    descEn: 'This isn\'t a meeting; it\'s the auspicious sound that declares the beginning of a revolution across network offices.',
    vibeHi: 'क्रांति की शुरुआत',
    vibeEn: 'Beginning of a Movement',
    outcomeHi: 'अवसर, प्रक्रिया, समयसीमा का परिचय',
    outcomeEn: 'Introduction to opportunity, process, timelines',
    icon: <Volume2 className="h-5 w-5" />,
    status: 'completed',
    iconBg: 'bg-bargad-leaf',
  },
  {
    id: 'sinchan',
    titleHi: 'सिंचन',
    titleEn: 'Sinchan (Nurturing)',
    dateHi: 'दिसंबर - जनवरी शुरू',
    dateEn: 'Dec - Early Jan',
    descHi: 'हम सिर्फ "प्रशिक्षण" नहीं देते; हम पौधों को "सींचते" हैं ताकि वे मजबूत जड़ें विकसित करें।',
    descEn: 'We don\'t just "train"; we "nurture" the saplings so they can grow strong roots.',
    vibeHi: 'पौधे को पानी देना',
    vibeEn: 'Watering the Sapling',
    outcomeHi: 'पिच डेक, स्टोरीटेलिंग, मार्केटिंग, प्रोजेक्शन पर क्षमता निर्माण',
    outcomeEn: 'Capacity building on pitch deck, storytelling, marketing, projections',
    icon: <Droplets className="h-5 w-5" />,
    status: 'active',
    iconBg: 'bg-bargad-leaf',
  },
  {
    id: 'bargadDrishti',
    titleHi: 'बरगद दृष्टि',
    titleEn: 'Bargad Drishti (The Bargad Vision)',
    dateHi: 'जनवरी शुरू',
    dateEn: 'Early Jan',
    descHi: 'जैसे बरगद सब कुछ देखता है, AI टूल व्यवसाय के स्वास्थ्य का गहरा, निष्पक्ष दृश्य देता है।',
    descEn: 'Like the tree that sees everything, the AI tool offers a deep, unbiased, panoramic view of business health.',
    vibeHi: 'AI दृष्टि',
    vibeEn: 'AI Vision',
    outcomeHi: 'उद्यमियों के लिए सुधार का फीडबैक लूप',
    outcomeEn: 'Feedback loop for entrepreneurs for improvements',
    icon: <Eye className="h-5 w-5" />,
    status: 'active',
    iconBg: 'bg-bargad-leaf',
  },
  {
    id: 'riyaz',
    titleHi: 'रियाज़',
    titleEn: 'Riyaz (Disciplined Practice)',
    dateHi: 'जनवरी दूसरा-तीसरा सप्ताह',
    dateEn: '2nd-3rd Week Jan',
    descHi: 'भारतीय शास्त्रीय संगीत से प्रेरित। मुख्य कॉन्सर्ट से पहले, कलाकार को रियाज़ करना होता है।',
    descEn: 'Borrowed from Indian classical music. Before the main concert, the artist must do their Riyaz to achieve perfection.',
    vibeHi: 'अनुशासित अभ्यास',
    vibeEn: 'Disciplined Practice',
    outcomeHi: 'NW स्तर पर जागृति टीम द्वारा मूल्यांकन और फीडबैक',
    outcomeEn: 'Evaluation and feedback by Jagriti team panel at NW level',
    icon: <Dumbbell className="h-5 w-5" />,
    status: 'upcoming',
    iconBg: 'bg-muted',
  },
  {
    id: 'udyamKundali',
    titleHi: 'उद्यम कुंडली',
    titleEn: 'Udyam Kundali (Enterprise Horoscope)',
    dateHi: 'जनवरी दूसरा-तीसरा सप्ताह',
    dateEn: '2nd-3rd Week Jan',
    descHi: 'यह सिर्फ स्कोर नहीं; यह व्यवसाय के अतीत, वर्तमान और भविष्य की संभावनाओं का विस्तृत मानचित्र है।',
    descEn: 'This isn\'t just a score; it\'s a detailed map of business\'s past, present strengths, and future potential.',
    vibeHi: 'उद्यम राशिफल',
    vibeEn: 'Enterprise Chart',
    outcomeHi: 'ताकत और सुधार के क्षेत्रों को दर्शाने वाला स्कोरकार्ड',
    outcomeEn: 'Scorecard highlighting strengths and areas of improvement',
    icon: <FileText className="h-5 w-5" />,
    status: 'upcoming',
    iconBg: 'bg-muted',
  },
  {
    id: 'bargadManthan',
    titleHi: 'बरगद मंथन',
    titleEn: 'BARGAD MANTHAN (The Great Churning)',
    dateHi: '23-24 जनवरी, 2026',
    dateEn: 'January 23-24, 2026',
    descHi: 'यह अंतिम इवेंट की स्क्रीनिंग राउंड है। एक कठोर पिचिंग राउंड।',
    descEn: 'The screening round for the final event. One rigorous pitching round.',
    vibeHi: '🔥 स्क्रीनिंग राउंड',
    vibeEn: '🔥 SCREENING ROUND',
    outcomeHi: 'सबसे तैयार उद्यमियों का चयन',
    outcomeEn: 'Selection of most prepared entrepreneurs',
    icon: <Trophy className="h-5 w-5" />,
    status: 'highlight',
    iconBg: 'bg-gold',
  },
  {
    id: 'kbbMain',
    titleHi: 'कौन बनेगा बरगद (मुख्य इवेंट)',
    titleEn: 'Kaun Banega Bargad (Main Event)',
    dateHi: 'मार्च अंत 2026',
    dateEn: 'March End 2026',
    descHi: 'स्थानीय हीरो से राष्ट्रीय ब्रांड। प्रोफेशनल सिनेमेटोग्राफी के साथ मध्य भारत के इनोवेशन को दिखाएं।',
    descEn: 'From Local Hero to National Brand. Professional cinematography to showcase Middle India\'s innovation.',
    vibeHi: '📺 राष्ट्रीय टीवी प्रसारण',
    vibeEn: '📺 National TV Broadcast',
    outcomeHi: 'शार्क टैंक स्टाइल प्रसारण, राष्ट्रीय स्तर पर ब्रांड निर्माण',
    outcomeEn: 'Shark Tank style broadcast, national brand visibility',
    icon: <Tv className="h-5 w-5" />,
    status: 'upcoming',
    iconBg: 'bg-muted',
  },
];

interface KBBRoadmapProps {
  className?: string;
}

const KBBRoadmap: React.FC<KBBRoadmapProps> = ({ className }) => {
  const { isHindi } = useLanguage();

  const getStatusIcon = (status: RoadmapPhase['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-bargad-leaf" />;
      case 'active':
        return <Zap className="h-4 w-4 text-bargad-leaf" />;
      default:
        return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusLabel = (status: RoadmapPhase['status']) => {
    if (status === 'completed') return isHindi ? 'पूर्ण' : 'Completed';
    if (status === 'active') return isHindi ? 'सक्रिय' : 'Active';
    if (status === 'highlight') return isHindi ? 'मुख्य मील का पत्थर' : 'Key Milestone';
    return isHindi ? 'आगामी' : 'Upcoming';
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border hidden md:block" />
        
        <div className="space-y-4">
          {roadmapPhases.map((phase, index) => (
            <div
              key={phase.id}
              className={cn(
                "relative flex gap-4 p-4 rounded-2xl transition-all duration-300",
                phase.status === 'highlight' && "bg-gradient-to-r from-gold/20 via-gold/10 to-transparent border-2 border-gold shadow-lg",
                phase.status === 'active' && "bg-bargad-leaf/10 border-2 border-bargad-leaf/40 shadow-md",
                phase.status === 'completed' && "bg-bargad-leaf/5 border border-bargad-leaf/20",
                phase.status === 'upcoming' && "opacity-70 hover:opacity-100"
              )}
            >
              {/* Highlight pulse for Bargad Manthan */}
              {phase.status === 'highlight' && (
                <div className="absolute inset-0 rounded-2xl bg-gold/10 animate-pulse" />
              )}
              
              {/* Icon */}
              <div className="relative z-10 flex-shrink-0">
                <div
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                    phase.status === 'highlight' 
                      ? "bg-gold text-foreground shadow-lg ring-4 ring-gold/30" 
                      : phase.status === 'active'
                        ? "bg-bargad-leaf text-primary-foreground ring-4 ring-bargad-leaf/30"
                        : phase.status === 'completed'
                          ? "bg-bargad-leaf text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                  )}
                >
                  {phase.icon}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 relative z-10">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className={cn(
                    "font-bold text-foreground",
                    phase.status === 'highlight' && "text-xl text-gold-dark",
                    isHindi && "font-hindi"
                  )}>
                    {isHindi ? phase.titleHi : phase.titleEn}
                  </h3>
                  <span className={cn(
                    "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                    phase.status === 'completed' && "bg-bargad-leaf/20 text-bargad-leaf",
                    phase.status === 'active' && "bg-bargad-leaf/30 text-bargad-leaf font-semibold",
                    phase.status === 'highlight' && "bg-gold text-foreground font-bold",
                    phase.status === 'upcoming' && "bg-muted text-muted-foreground"
                  )}>
                    {getStatusIcon(phase.status)}
                    {getStatusLabel(phase.status)}
                  </span>
                </div>
                
                {/* Date */}
                <p className={cn(
                  "text-sm font-semibold mb-2",
                  phase.status === 'highlight' ? "text-gold-dark" : "text-earth-brown",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? phase.dateHi : phase.dateEn}
                </p>
                
                {/* Vibe tag */}
                <span className={cn(
                  "inline-block px-2 py-1 rounded-lg text-xs font-medium mb-2",
                  phase.status === 'highlight' 
                    ? "bg-gold/30 text-foreground" 
                    : "bg-muted/50 text-muted-foreground"
                )}>
                  {isHindi ? phase.vibeHi : phase.vibeEn}
                </span>
                
                {/* Description */}
                <p className={cn(
                  "text-sm text-muted-foreground mb-2",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? phase.descHi : phase.descEn}
                </p>
                
                {/* Outcome */}
                <div className={cn(
                  "flex items-start gap-2 text-xs",
                  phase.status === 'highlight' ? "text-gold-dark font-medium" : "text-foreground/70"
                )}>
                  <span className="mt-0.5">→</span>
                  <span className={isHindi ? "font-hindi" : ""}>
                    {isHindi ? phase.outcomeHi : phase.outcomeEn}
                  </span>
                </div>

                {/* Special CTA for Bargad Manthan */}
                {phase.status === 'highlight' && (
                  <div className="mt-3 p-3 bg-gold/20 rounded-lg border border-gold/30">
                    <p className={cn(
                      "text-sm font-bold text-gold-dark",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi 
                        ? "🎯 केवल सबसे तैयार और होनहार उद्यमी ही इस स्टेज तक पहुंचेंगे!" 
                        : "🎯 Only the most prepared and promising Udyamis will make it to this stage!"}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KBBRoadmap;