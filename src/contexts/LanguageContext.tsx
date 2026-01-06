import React, { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'hi' | 'en';

interface Translations {
  [key: string]: {
    hi: string;
    en: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.home': { hi: 'होम', en: 'Home' },
  'nav.practice': { hi: 'अभ्यास', en: 'Practice' },
  'nav.progress': { hi: 'प्रगति', en: 'Progress' },
  'nav.about': { hi: 'परिचय', en: 'About' },

  // Hero Section
  'hero.title': { hi: 'कौन बनेगा बरगद', en: 'Kaun Banega Bargad' },
  'hero.subtitle': { hi: 'अपना उद्यम, अपनी कहानी', en: 'Your Enterprise, Your Story' },
  'hero.description': { hi: 'पूर्वांचल के उद्यमियों को निवेशकों से जोड़ने का एक अनूठा मंच', en: 'A unique platform connecting Purvanchal entrepreneurs with investors' },
  'hero.cta': { hi: 'अपना सफर शुरू करें', en: 'Start Your Journey' },
  'hero.learnMore': { hi: 'और जानें', en: 'Learn More' },

  // About Section
  'about.title': { hi: 'बरगद की तरह मजबूत बनें', en: 'Become Strong Like the Bargad' },
  'about.description': { hi: 'बरगद का पेड़ जितना गहरा जड़ जमाता है, उतना ही ऊंचा उठता है। हमारा कार्यक्रम आपके व्यवसाय को मजबूत नींव और निवेशकों के सामने पिच करने की ताकत देता है।', en: 'The Bargad tree rises as high as its roots run deep. Our program gives your business a strong foundation and the power to pitch to investors.' },

  // Phases
  'phase.beejaropan': { hi: 'बीजारोपण', en: 'Beejaropan (Sowing)' },
  'phase.beejaropan.desc': { hi: 'अपने व्यवसाय की कहानी तैयार करें', en: 'Prepare your business story' },
  'phase.sinchan': { hi: 'सिंचन', en: 'Sinchan (Nurturing)' },
  'phase.sinchan.desc': { hi: 'कार्यशालाओं से सीखें', en: 'Learn from workshops' },
  'phase.bargadDrishti': { hi: 'बरगद दृष्टि', en: 'Bargad Drishti (AI Assessment)' },
  'phase.bargadDrishti.desc': { hi: 'AI से व्यक्तिगत प्रतिक्रिया पाएं', en: 'Get personalized AI feedback' },
  'phase.riyaz': { hi: 'रियाज़', en: 'Riyaz (Practice)' },
  'phase.riyaz.desc': { hi: 'मॉक पिचिंग अभ्यास', en: 'Mock pitching practice' },
  'phase.kbb': { hi: 'KBB मुख्य कार्यक्रम', en: 'KBB Main Event' },
  'phase.kbb.desc': { hi: 'निवेशकों के सामने पिच', en: 'Pitch to investors' },

  // Practice Modules
  'module.title': { hi: 'पिच डेक अभ्यास', en: 'Pitch Deck Practice' },
  'module.progress': { hi: 'स्लाइड', en: 'Slide' },
  'module.of': { hi: 'में से', en: 'of' },
  'module.startRecording': { hi: 'रिकॉर्डिंग शुरू करें', en: 'Start Recording' },
  'module.stopRecording': { hi: 'रिकॉर्डिंग बंद करें', en: 'Stop Recording' },
  'module.preview': { hi: 'पूर्वावलोकन', en: 'Preview' },
  'module.reRecord': { hi: 'फिर से रिकॉर्ड करें', en: 'Re-record' },
  'module.submit': { hi: 'जमा करें', en: 'Submit' },
  'module.next': { hi: 'अगला सवाल', en: 'Next Question' },
  'module.tryAgain': { hi: 'फिर से कोशिश करें', en: 'Try Again' },
  'module.attempt': { hi: 'प्रयास', en: 'Attempt' },
  'module.tip': { hi: 'सुझाव', en: 'Tip' },

  // Modules content
  'slide.1.title': { hi: 'कंपनी परिचय', en: 'Company Introduction' },
  'slide.1.question': { hi: 'अपनी कंपनी का नाम और टैगलाइन बताएं', en: 'Tell us your company name and tagline' },
  'slide.1.tip': { hi: 'एक वाक्य में बताएं कि आप क्या करते हैं', en: 'Explain what you do in one sentence' },

  'slide.2.title': { hi: 'समस्या', en: 'Problem' },
  'slide.2.question': { hi: 'आप किस समस्या को हल कर रहे हैं?', en: 'What problem are you solving?' },
  'slide.2.tip': { hi: 'ग्राहक की तकलीफ को स्पष्ट करें', en: 'Clearly articulate the customer pain point' },

  'slide.3.title': { hi: 'समाधान', en: 'Solution' },
  'slide.3.question': { hi: 'आपका उत्पाद/सेवा इस समस्या को कैसे हल करता है?', en: 'How does your product/service solve this problem?' },
  'slide.3.tip': { hi: 'सरल भाषा में समझाएं', en: 'Explain in simple terms' },

  'slide.4.title': { hi: 'मूल्य प्रस्ताव', en: 'Value Proposition' },
  'slide.4.question': { hi: 'आपको अनूठा क्या बनाता है?', en: 'What makes you unique?' },
  'slide.4.tip': { hi: 'प्रतिस्पर्धियों से अलग कैसे हैं', en: 'How you differ from competitors' },

  'slide.5.title': { hi: 'बाजार का आकार', en: 'Market Size' },
  'slide.5.question': { hi: 'आपका बाजार कितना बड़ा है?', en: 'How big is your market?' },
  'slide.5.tip': { hi: 'TAM, SAM, SOM समझाएं', en: 'Explain TAM, SAM, SOM' },

  'slide.6.title': { hi: 'उत्पाद डेमो', en: 'Product Demo' },
  'slide.6.question': { hi: 'आपका उत्पाद कैसे काम करता है?', en: 'How does your product work?' },
  'slide.6.tip': { hi: 'कदम-दर-कदम दिखाएं', en: 'Show step by step' },

  'slide.7.title': { hi: 'ट्रैक्शन', en: 'Traction' },
  'slide.7.question': { hi: 'अब तक की सफलता के आंकड़े क्या हैं?', en: 'What are your success metrics so far?' },
  'slide.7.tip': { hi: 'ग्राहक, राजस्व, वृद्धि दर', en: 'Customers, revenue, growth rate' },

  'slide.8.title': { hi: 'व्यापार मॉडल', en: 'Business Model' },
  'slide.8.question': { hi: 'आप पैसे कैसे कमाते हैं?', en: 'How do you make money?' },
  'slide.8.tip': { hi: 'राजस्व स्रोत स्पष्ट करें', en: 'Clarify revenue sources' },

  'slide.9.title': { hi: 'वित्तीय', en: 'Financials' },
  'slide.9.question': { hi: 'आपके वित्तीय अनुमान क्या हैं?', en: 'What are your financial projections?' },
  'slide.9.tip': { hi: 'अगले 3-5 साल की योजना', en: 'Plan for next 3-5 years' },

  'slide.10.title': { hi: 'टीम', en: 'Team' },
  'slide.10.question': { hi: 'आपकी टीम कौन है और क्यों सही है?', en: 'Who is your team and why are they right?' },
  'slide.10.tip': { hi: 'अनुभव और विशेषज्ञता', en: 'Experience and expertise' },

  'slide.11.title': { hi: 'जोखिम और प्रतिस्पर्धा', en: 'Risks & Competition' },
  'slide.11.question': { hi: 'आपके प्रतिस्पर्धी कौन हैं और जोखिम क्या हैं?', en: 'Who are your competitors and what are the risks?' },
  'slide.11.tip': { hi: 'ईमानदारी से बताएं', en: 'Be honest' },

  'slide.12.title': { hi: 'निवेश मांग', en: 'The Ask' },
  'slide.12.question': { hi: 'आपको कितने निवेश की जरूरत है और किसलिए?', en: 'How much investment do you need and for what?' },
  'slide.12.tip': { hi: 'स्पष्ट उपयोग योजना', en: 'Clear use of funds' },

  // Feedback
  'feedback.title': { hi: 'आपकी प्रतिक्रिया', en: 'Your Feedback' },
  'feedback.score': { hi: 'कुल अंक', en: 'Total Score' },
  'feedback.clarity': { hi: 'स्पष्टता', en: 'Clarity' },
  'feedback.confidence': { hi: 'आत्मविश्वास', en: 'Confidence' },
  'feedback.preparation': { hi: 'तैयारी', en: 'Preparation' },
  'feedback.strengths': { hi: 'आपकी ताकत', en: 'Your Strengths' },
  'feedback.improvements': { hi: 'सुधार के क्षेत्र', en: 'Areas for Improvement' },
  'feedback.investorTip': { hi: 'निवेशक दृष्टिकोण', en: 'Investor Perspective' },
  'feedback.motivation': { hi: 'बहुत अच्छे! आप सही दिशा में जा रहे हैं।', en: 'Excellent! You are moving in the right direction.' },

  // Dashboard
  'dashboard.title': { hi: 'आपकी प्रगति', en: 'Your Progress' },
  'dashboard.journey': { hi: 'आपकी यात्रा', en: 'Your Journey' },
  'dashboard.completed': { hi: 'पूर्ण', en: 'Completed' },
  'dashboard.inProgress': { hi: 'जारी', en: 'In Progress' },
  'dashboard.upcoming': { hi: 'आने वाला', en: 'Upcoming' },
  'dashboard.strengths': { hi: 'आपकी ताकतें', en: 'Your Strengths' },
  'dashboard.growth': { hi: 'विकास क्षेत्र', en: 'Growth Areas' },
  'dashboard.badges': { hi: 'उपलब्धियां', en: 'Achievements' },
  'dashboard.downloadReport': { hi: 'उद्यम कुंडली डाउनलोड करें', en: 'Download Udyam Kundali' },

  // Common
  'common.loading': { hi: 'लोड हो रहा है...', en: 'Loading...' },
  'common.error': { hi: 'कुछ गलत हुआ', en: 'Something went wrong' },
  'common.success': { hi: 'सफल!', en: 'Success!' },
  'common.continue': { hi: 'जारी रखें', en: 'Continue' },
  'common.back': { hi: 'वापस', en: 'Back' },
  'common.minutes': { hi: 'मिनट', en: 'minutes' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isHindi: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('hi');

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return translation[language];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isHindi: language === 'hi' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
