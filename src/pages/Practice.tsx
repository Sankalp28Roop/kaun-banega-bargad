import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useAIFeedback, FeedbackData } from '@/hooks/useAIFeedback';
import { useDailyAttemptLimit } from '@/hooks/useDailyAttemptLimit';
import { useVideoStorage } from '@/hooks/useVideoStorage';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import ModuleCard from '@/components/ModuleCard';
import VideoInput from '@/components/VideoInput';
import FeedbackDisplay from '@/components/FeedbackDisplay';
import BargadTree from '@/components/BargadTree';
import ClubbedPractice from '@/components/ClubbedPractice';
import DailyLimitBanner from '@/components/DailyLimitBanner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowLeft, Info, Lightbulb, Lock, Unlock, Layers, BookOpen, Shield, Loader2 } from 'lucide-react';

interface ModuleProgress {
  moduleNumber: number;
  status: 'completed' | 'current' | 'locked';
  score?: number;
  attempts: number;
}

type ViewState = 'levelSelect' | 'list' | 'question' | 'recording' | 'feedback' | 'clubbed';

const Practice: React.FC = () => {
  const navigate = useNavigate();
  const { t, isHindi } = useLanguage();
  const { user, role, loading } = useAuth();

  // Initialize all modules as locked except first one
  const [modules, setModules] = useState<ModuleProgress[]>(
    Array.from({ length: 12 }, (_, i) => ({
      moduleNumber: i + 1,
      status: i === 0 ? 'current' : 'locked',
      score: undefined,
      attempts: 0,
    })) as ModuleProgress[]
  );

  const [currentModule, setCurrentModule] = useState<number | null>(null);
  const [viewState, setViewState] = useState<ViewState>('levelSelect');
  const [currentAttempt, setCurrentAttempt] = useState(1);
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  
  const { analyzePitch, isAnalyzing } = useAIFeedback();
  const { remainingAttempts, dailyLimit, hasReachedLimit, recordAttempt, refreshCount } = useDailyAttemptLimit();
  const { uploadVideo, isUploading } = useVideoStorage();
  const { toast } = useToast();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  // Fetch user's actual progress from database
  useEffect(() => {
    const fetchProgress = async () => {
      if (!user) return;

      try {
        const { data: sessions, error } = await supabase
          .from('practice_sessions')
          .select('module_id, score, attempt_number')
          .eq('user_id', user.id)
          .eq('module_type', 'foundation')
          .order('completed_at', { ascending: false });

        if (error) {
          console.error('Error fetching progress:', error);
          return;
        }

        if (sessions && sessions.length > 0) {
          // Group sessions by module to get best score and attempts
          const moduleProgress: Record<string, { bestScore: number; attempts: number }> = {};

          sessions.forEach((session) => {
            const moduleNum = session.module_id;
            if (!moduleProgress[moduleNum]) {
              moduleProgress[moduleNum] = { bestScore: 0, attempts: 0 };
            }
            moduleProgress[moduleNum].bestScore = Math.max(
              moduleProgress[moduleNum].bestScore,
              session.score || 0
            );
            moduleProgress[moduleNum].attempts = Math.max(
              moduleProgress[moduleNum].attempts,
              session.attempt_number || 1
            );
          });

          // Find highest completed module
          const completedModules = Object.keys(moduleProgress)
            .map(Number)
            .filter((num) => moduleProgress[num].bestScore >= 60)
            .sort((a, b) => b - a);

          const highestCompleted = completedModules[0] || 0;

          // Update modules state based on actual progress
          setModules((prev) =>
            prev.map((m, i) => {
              const moduleNum = (i + 1).toString();
              const progress = moduleProgress[moduleNum];

              if (progress && progress.bestScore >= 60) {
                return {
                  ...m,
                  status: 'completed',
                  score: progress.bestScore,
                  attempts: progress.attempts,
                };
              } else if (i === highestCompleted) {
                return {
                  ...m,
                  status: 'current',
                  score: progress?.bestScore,
                  attempts: progress?.attempts || 0,
                };
              } else if (i < highestCompleted) {
                return {
                  ...m,
                  status: 'completed',
                  score: progress?.bestScore || 70,
                  attempts: progress?.attempts || 1,
                };
              } else {
                return {
                  ...m,
                  status: 'locked',
                };
              }
            })
          );
        }
      } catch (err) {
        console.error('Error fetching progress:', err);
      }
    };

    fetchProgress();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const maxAttempts = 4;
  const completedModules = modules.filter(m => m.status === 'completed').length;
  const overallProgress = (completedModules / 12) * 100;
  // Both levels are always unlocked
  const isLevel2Unlocked = true;

  const handleModuleClick = (moduleNumber: number) => {
    setCurrentModule(moduleNumber);
    setViewState('question');
    setCurrentAttempt(modules[moduleNumber - 1].attempts + 1);
  };

  const handleStartRecording = () => {
    if (hasReachedLimit) return;
    setViewState('recording');
  };

  const handleVideoSubmit = async (videoBlob: Blob) => {
    // Check limit before processing
    const canProceed = await recordAttempt();
    if (!canProceed) {
      toast({
        title: isHindi ? 'दैनिक सीमा पूरी हो गई' : 'Daily limit reached',
        description: isHindi
          ? 'आज के लिए AI फीडबैक प्रयास पूरे हो गए हैं। कल फिर प्रयास करें।'
          : 'You have reached today\'s AI feedback limit. Please try again tomorrow.',
        variant: 'destructive',
      });
      return;
    }
    
    setViewState('feedback');
    
    // Get the module name for context
    const moduleName = t(`slide.${currentModule}.title`);
    
    // Upload video to storage
    let videoUrl: string | undefined;
    if (user) {
      const uploadResult = await uploadVideo(
        videoBlob,
        user.id,
        currentModule!.toString(),
        currentAttempt
      );
      if (uploadResult.success && uploadResult.url) {
        videoUrl = uploadResult.url;
        console.log('Video saved to storage:', videoUrl);
      } else {
        toast({
          title: isHindi ? 'वीडियो अपलोड विफल' : 'Video Upload Failed',
          description: uploadResult.error || (isHindi ? 'कृपया पुनः प्रयास करें' : 'Please try again'),
          variant: 'destructive',
        });
      }
    }

    // Call AI for feedback
    const aiFeedback = await analyzePitch(videoBlob, {
      moduleName,
      moduleType: 'foundation',
      language: isHindi ? 'hi' : 'en',
    });

    const finalScore = aiFeedback?.overallScore || 70;
    const finalFeedback = aiFeedback || {
      overallScore: 70,
      clarity: 7,
      confidence: 7,
      preparation: 7,
      strengths: isHindi 
        ? ['आपने प्रयास किया', 'विषय को छुआ']
        : ['You made an attempt', 'Touched on the topic'],
      improvements: isHindi
        ? ['और विस्तार दें', 'आंकड़े जोड़ें']
        : ['Provide more detail', 'Add numbers'],
      investorTip: isHindi
        ? 'निवेशक ठोस आंकड़े चाहते हैं।'
        : 'Investors want concrete numbers.',
    };

    setFeedback(finalFeedback);

    // Update module progress in state
    setModules(prev => prev.map((m, i) => {
      if (i === currentModule! - 1) {
        return {
          ...m,
          score: Math.max(m.score || 0, finalScore),
          attempts: m.attempts + 1,
        };
      }
      return m;
    }));

    // Save session to database
    if (user) {
      try {
        const { error } = await supabase.from('practice_sessions').insert({
          user_id: user.id,
          module_type: 'foundation',
          module_id: currentModule!.toString(),
          module_name: moduleName,
          score: finalScore,
          attempt_number: currentAttempt,
          video_url: videoUrl || null,
          feedback: JSON.parse(JSON.stringify(finalFeedback)),
        });

        if (error) {
          console.error('Failed to save session:', error);
          toast({
            title: isHindi ? 'सत्र सहेजने में विफल' : 'Save failed',
            description: error.message,
            variant: 'destructive',
          });
        } else {
          toast({
            title: isHindi ? 'वीडियो सहेजा गया' : 'Video Saved',
            description: isHindi 
              ? 'आप अपनी प्रगति में वीडियो देख सकते हैं' 
              : 'You can review your video in Progress',
          });
        }
      } catch (err) {
        console.error('Error saving session:', err);
      }
    }
  };

  const handleTryAgain = () => {
    if (currentAttempt < maxAttempts) {
      setCurrentAttempt(prev => prev + 1);
      setViewState('recording');
      setFeedback(null);
    }
  };

  const handleNext = () => {
    if (currentModule === 12) {
      window.location.href = '/progress';
      return;
    }

    // Mark current as completed and unlock next
    setModules(prev => prev.map((m, i) => {
      if (i === currentModule! - 1) {
        return { ...m, status: 'completed' };
      }
      if (i === currentModule!) {
        return { ...m, status: 'current' };
      }
      return m;
    }));

    setCurrentModule(null);
    setViewState('list');
    setFeedback(null);
    setCurrentAttempt(1);
  };

  const handleBack = () => {
    if (viewState === 'question' || viewState === 'list') {
      setCurrentModule(null);
      setViewState('levelSelect');
    } else if (viewState === 'recording') {
      setViewState('question');
    } else if (viewState === 'feedback') {
      setViewState('list');
      setCurrentModule(null);
      setFeedback(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero bg-bargad-pattern">
      <Header />
      
      <main className="pt-20 md:pt-24 pb-20 md:pb-16">
        <div className="container mx-auto px-3 md:px-4 max-w-4xl">
          {/* Level Selection View */}
          {viewState === 'levelSelect' && (
            <div className="space-y-4 md:space-y-8 animate-fade-in">
              <div className="text-center mb-4 md:mb-8">
                <h1 className={cn(
                  "text-2xl md:text-4xl font-bold text-foreground mb-2",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? 'अभ्यास केंद्र' : 'Practice Center'}
                </h1>
                <p className={cn(
                  "text-sm md:text-base text-muted-foreground",
                  isHindi && "font-hindi"
                )}>
                  {isHindi 
                    ? 'अपना स्तर चुनें और अभ्यास शुरू करें'
                    : 'Choose your level and start practicing'
                  }
                </p>
              </div>

              {/* Level 1: Foundation */}
              <button
                onClick={() => setViewState('list')}
                className="w-full bg-card rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-elevated border-2 border-bargad-leaf/20 hover:border-bargad-leaf transition-all duration-300 text-left group"
              >
                <div className="flex items-start gap-4 md:gap-6">
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-bargad-leaf flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                    <BookOpen className="h-6 w-6 md:h-8 md:w-8 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 md:mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-bargad-leaf/20 text-bargad-leaf text-xs font-medium">
                        Level 1
                      </span>
                      <span className={cn(
                        "text-xs md:text-sm text-muted-foreground",
                        isHindi && "font-hindi"
                      )}>
                        {completedModules}/12 {isHindi ? 'पूर्ण' : 'completed'}
                      </span>
                    </div>
                    <h2 className={cn(
                      "text-lg md:text-2xl font-bold text-foreground mb-1 md:mb-2",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi ? 'फाउंडेशन प्रैक्टिस' : 'Foundation Practice'}
                    </h2>
                    <p className={cn(
                      "text-xs md:text-base text-muted-foreground mb-3 md:mb-4 line-clamp-2",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi 
                        ? '12 पिच डेक मॉड्यूल पर व्यक्तिगत अभ्यास। प्रत्येक विषय पर AI फीडबैक प्राप्त करें।'
                        : '12 individual pitch deck modules. Get AI feedback on each topic separately.'
                      }
                    </p>
                    <div className="h-2 md:h-3 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-bargad-leaf to-bargad-light transition-all duration-700"
                        style={{ width: `${overallProgress}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>

              {/* Level 2: Riyaz/Clubbed - Always unlocked */}
              <button
                onClick={() => setViewState('clubbed')}
                className="w-full bg-card rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-elevated border-2 text-left group transition-all duration-300 border-gold/30 hover:border-gold hover:shadow-glow"
              >
                <div className="flex items-start gap-4 md:gap-6">
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform bg-gold group-hover:scale-110">
                    <Layers className="h-6 w-6 md:h-8 md:w-8 text-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 md:mb-2">
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gold/20 text-gold-dark">
                        Level 2
                      </span>
                    </div>
                    <h2 className={cn(
                      "text-lg md:text-2xl font-bold text-foreground mb-1 md:mb-2",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi ? 'रियाज़ - क्लब्ड प्रैक्टिस' : 'Riyaz - Clubbed Practice'}
                    </h2>
                    <p className={cn(
                      "text-xs md:text-base text-muted-foreground mb-3 md:mb-4 line-clamp-2",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi 
                        ? '4 रणनीतिक क्लस्टर में विषयों को मिलाकर अभ्यास। बरगद मंथन जैसी निवेशक पिचिंग सिमुलेशन।'
                        : '4 strategic clusters combining topics. Investor pitching simulation like Bargad Manthan.'
                      }
                    </p>
                    <div className="flex flex-wrap gap-1.5 md:gap-2">
                      <span className="px-2 md:px-3 py-0.5 md:py-1 rounded-full bg-gold/10 text-gold-dark text-xs md:text-sm">
                        {isHindi ? 'हुक और वैलिडेशन' : 'Hook & Validation'}
                      </span>
                      <span className="px-2 md:px-3 py-0.5 md:py-1 rounded-full bg-earth-brown/10 text-earth-brown text-xs md:text-sm">
                        {isHindi ? 'निष्पादन' : 'Execution'}
                      </span>
                      <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-destructive/10 text-destructive text-sm">
                        {isHindi ? 'व्यवहार्यता' : 'Viability'}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Clubbed Practice View */}
          {viewState === 'clubbed' && (
            <ClubbedPractice 
              isUnlocked={isLevel2Unlocked}
              onBack={() => setViewState('levelSelect')}
            />
          )}

          {/* Header with back button */}
          {(viewState === 'list' || viewState === 'question' || viewState === 'recording' || viewState === 'feedback') && (
            <Button
              variant="ghost"
              onClick={handleBack}
              className="mb-6 gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className={isHindi ? "font-hindi" : ""}>
                {t('common.back')}
              </span>
            </Button>
          )}

          {/* Module List View */}
          {viewState === 'list' && (
            <div className="space-y-4 md:space-y-8 animate-fade-in">
              {/* Daily Limit Banner */}
              <DailyLimitBanner 
                remainingAttempts={remainingAttempts}
                dailyLimit={dailyLimit}
                hasReachedLimit={hasReachedLimit}
              />
              
              {/* Progress header */}
              <div className="bg-card rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-elevated">
                <div className="flex flex-col items-center gap-4 md:gap-6">
                  <BargadTree progress={overallProgress} size="md" />
                  <div className="flex-1 text-center">
                    <div className="flex items-center gap-2 justify-center mb-1 md:mb-2">
                      <span className="px-2 py-0.5 rounded-full bg-bargad-leaf/20 text-bargad-leaf text-xs font-medium">
                        Level 1
                      </span>
                    </div>
                    <h1 className={cn(
                      "text-xl md:text-3xl font-bold text-foreground mb-1 md:mb-2",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi ? 'फाउंडेशन प्रैक्टिस' : 'Foundation Practice'}
                    </h1>
                    <p className={cn(
                      "text-xs md:text-base text-muted-foreground mb-3 md:mb-4",
                      isHindi && "font-hindi"
                    )}>
                      {isHindi 
                        ? '12 पिच डेक मॉड्यूल पर व्यक्तिगत अभ्यास'
                        : 'Individual practice on 12 pitch deck modules'
                      }
                    </p>
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="flex-1 h-2 md:h-3 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-bargad-leaf to-gold transition-all duration-700"
                          style={{ width: `${overallProgress}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-foreground">
                        {completedModules}/12
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Module grid - single column on mobile */}
              <div className="grid gap-3 md:gap-4 grid-cols-1 md:grid-cols-2">
                {modules.map((module) => (
                  <ModuleCard
                    key={module.moduleNumber}
                    moduleNumber={module.moduleNumber}
                    status={module.status}
                    score={module.score}
                    onClick={() => module.status !== 'locked' && handleModuleClick(module.moduleNumber)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Question View */}
          {viewState === 'question' && currentModule && (
            <div className="space-y-4 md:space-y-6 animate-fade-in">
              <div className="bg-card rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-elevated">
                {/* Module indicator */}
                <div className="flex items-center gap-3 mb-4 md:mb-6">
                  <span className="inline-flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-gold text-foreground font-bold text-sm md:text-base">
                    {currentModule}
                  </span>
                  <div>
                    <p className="text-xs md:text-sm text-muted-foreground">
                      {t('module.progress')} {currentModule} {t('module.of')} 12
                    </p>
                    <h2 className={cn(
                      "text-lg md:text-xl font-semibold text-foreground",
                      isHindi && "font-hindi"
                    )}>
                      {t(`slide.${currentModule}.title`)}
                    </h2>
                  </div>
                </div>

                {/* Question */}
                <div className="bg-muted/50 rounded-xl md:rounded-2xl p-4 md:p-6 mb-4 md:mb-6">
                  <div className="flex items-start gap-3">
                    <Info className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className={cn(
                        "text-base md:text-lg font-medium text-foreground mb-1 md:mb-2",
                        isHindi && "font-hindi"
                      )}>
                        {t(`slide.${currentModule}.question`)}
                      </p>
                      <p className={cn(
                        "text-xs md:text-sm text-muted-foreground",
                        isHindi && "font-hindi"
                      )}>
                        {isHindi ? '1-2 मिनट का वीडियो जवाब दें' : 'Record a 1-2 minute video response'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tip */}
                <div className="bg-gold/10 rounded-2xl p-4 flex items-start gap-3 border border-gold/20">
                  <Lightbulb className="h-5 w-5 text-gold-dark mt-0.5 flex-shrink-0" />
                  <div>
                    <p className={cn(
                      "text-sm font-medium text-foreground mb-1",
                      isHindi && "font-hindi"
                    )}>
                      {t('module.tip')}
                    </p>
                    <p className={cn(
                      "text-sm text-muted-foreground",
                      isHindi && "font-hindi"
                    )}>
                      {t(`slide.${currentModule}.tip`)}
                    </p>
                  </div>
                </div>

                {hasReachedLimit ? (
                  <div className="mt-6">
                    <DailyLimitBanner 
                      remainingAttempts={remainingAttempts}
                      dailyLimit={dailyLimit}
                      hasReachedLimit={hasReachedLimit}
                    />
                  </div>
                ) : (
                  <Button
                    onClick={handleStartRecording}
                    variant="hero"
                    size="xl"
                    className="w-full mt-6 gap-2"
                  >
                    <span className={isHindi ? "font-hindi" : ""}>
                      {t('module.startRecording')}
                    </span>
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Recording View */}
          {viewState === 'recording' && currentModule && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-card rounded-3xl p-6 md:p-8 shadow-elevated">
                <div className="flex items-center gap-3 mb-6">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gold text-foreground font-bold">
                    {currentModule}
                  </span>
                  <div>
                    <h2 className={cn(
                      "text-xl font-semibold text-foreground",
                      isHindi && "font-hindi"
                    )}>
                      {t(`slide.${currentModule}.title`)}
                    </h2>
                    <p className={cn(
                      "text-sm text-muted-foreground",
                      isHindi && "font-hindi"
                    )}>
                      {t(`slide.${currentModule}.question`)}
                    </p>
                  </div>
                </div>

                <VideoInput
                  onSubmit={handleVideoSubmit}
                  maxDuration={120}
                  attempt={currentAttempt}
                  maxAttempts={maxAttempts}
                />
              </div>
            </div>
          )}

          {/* Feedback View */}
          {viewState === 'feedback' && (
            (isUploading || isAnalyzing) ? (
              <div className="bg-card rounded-3xl p-8 shadow-elevated flex flex-col items-center justify-center min-h-[300px]">
                <Loader2 className="h-12 w-12 animate-spin text-gold mb-4" />
                <p className={cn("text-lg text-foreground", isHindi && "font-hindi")}>
                  {isUploading
                    ? (isHindi ? 'वीडियो अपलोड हो रहा है...' : 'Uploading your video...')
                    : (isHindi ? 'AI आपकी पिच का विश्लेषण कर रहा है...' : 'AI is analyzing your pitch...')}
                </p>
                <p className={cn("text-sm text-muted-foreground mt-2", isHindi && "font-hindi")}>
                  {isHindi ? 'कृपया प्रतीक्षा करें' : 'Please wait'}
                </p>
              </div>
            ) : feedback ? (
              <FeedbackDisplay
                feedback={feedback}
                onTryAgain={handleTryAgain}
                onNext={handleNext}
                canTryAgain={currentAttempt < maxAttempts}
                isLastModule={currentModule === 12}
              />
            ) : null
          )}
        </div>
      </main>
    </div>
  );
};

export default Practice;