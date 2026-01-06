import React, { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useAIFeedback, FeedbackData } from '@/hooks/useAIFeedback';
import { useDailyAttemptLimit } from '@/hooks/useDailyAttemptLimit';
import { useVideoStorage } from '@/hooks/useVideoStorage';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import VideoRecorder from './VideoRecorder';
import FeedbackDisplay from './FeedbackDisplay';
import DailyLimitBanner from './DailyLimitBanner';
import { ArrowLeft, Lock, CheckCircle, PlayCircle, Target, Briefcase, Heart, Handshake, Zap, Loader2 } from 'lucide-react';

interface Cluster {
  id: number;
  titleHi: string;
  titleEn: string;
  subtitleHi: string;
  subtitleEn: string;
  promptHi: string;
  promptEn: string;
  topics: string[];
  topicsHi: string[];
  icon: React.ReactNode;
  color: string;
  bgColor: string;
}

const clusters: Cluster[] = [
  {
    id: 0,
    titleHi: 'एलिवेटर पिच',
    titleEn: 'Elevator Pitch',
    subtitleHi: '45 सेकंड में अपनी कहानी',
    subtitleEn: 'Your Story in 45 Seconds',
    promptHi: 'कल्पना कीजिए आप लिफ्ट में किसी निवेशक से मिलते हैं। 45 सेकंड में अपना बिजनेस समझाइए - समस्या, समाधान, और क्यों आप।',
    promptEn: 'Imagine meeting an investor in an elevator. Explain your business in 45 seconds - the problem, solution, and why you.',
    topics: ['Hook', 'Problem', 'Solution', 'Why You'],
    topicsHi: ['हुक', 'समस्या', 'समाधान', 'क्यों आप'],
    icon: <Zap className="h-6 w-6" />,
    color: 'text-saffron',
    bgColor: 'bg-saffron/10',
  },
  {
    id: 1,
    titleHi: 'हुक और वैलिडेशन',
    titleEn: 'The Hook & Validation',
    subtitleHi: '"सिर" जांच',
    subtitleEn: 'The "Head" Check',
    promptHi: 'हमें उस समस्या की कहानी बताइए जो आपने पाई, आप इसे दूसरों से अलग कैसे हल कर रहे हैं, और यह अवसर वास्तव में कितना बड़ा है।',
    promptEn: 'Tell us the story of the problem you found, how you are solving it differently than others, and how big this opportunity really is.',
    topics: ['Problem', 'Solution', 'Value Prop', 'Market Size'],
    topicsHi: ['समस्या', 'समाधान', 'मूल्य प्रस्ताव', 'बाजार आकार'],
    icon: <Target className="h-6 w-6" />,
    color: 'text-bargad-leaf',
    bgColor: 'bg-bargad-leaf/10',
  },
  {
    id: 2,
    titleHi: 'निष्पादन',
    titleEn: 'The Execution',
    subtitleHi: '"हाथ" जांच',
    subtitleEn: 'The "Hands" Check',
    promptHi: 'हमें अपना उत्पाद दिखाइए। साबित कीजिए कि लोग इसके लिए भुगतान कर रहे हैं, और बताइए कि आपका राजस्व मॉडल कैसे काम करता है।',
    promptEn: 'Show us your product in action. Prove that people are paying for it, and explain exactly how your revenue model works.',
    topics: ['Product Demo', 'Business Model', 'Traction'],
    topicsHi: ['उत्पाद डेमो', 'व्यापार मॉडल', 'ट्रैक्शन'],
    icon: <Briefcase className="h-6 w-6" />,
    color: 'text-earth-brown',
    bgColor: 'bg-earth-brown/10',
  },
  {
    id: 3,
    titleHi: 'व्यवहार्यता',
    titleEn: 'The Viability',
    subtitleHi: '"दिल" जांच',
    subtitleEn: 'The "Heart" Check',
    promptHi: 'अगले 3 साल के लिए अपने वित्तीय आंकड़े बताइए। इन आंकड़ों को चलाने वाली टीम कौन है, और हम आप पर क्यों भरोसा करें?',
    promptEn: 'Walk us through your financial numbers for the next 3 years. Who is the team driving these numbers, and why should we trust you?',
    topics: ['Financials', 'Team'],
    topicsHi: ['वित्तीय', 'टीम'],
    icon: <Heart className="h-6 w-6" />,
    color: 'text-destructive',
    bgColor: 'bg-destructive/10',
  },
  {
    id: 4,
    titleHi: 'समापन',
    titleEn: 'The Closing',
    subtitleHi: '"सौदा" जांच',
    subtitleEn: 'The "Deal" Check',
    promptHi: 'आपको सबसे बड़े जोखिम क्या दिखते हैं? अंत में, आपकी मांग क्या है, और आप उस पूंजी का उपयोग कैसे करेंगे?',
    promptEn: 'What are the biggest risks you see? Finally, what is your Ask, and how will you use that capital to grow?',
    topics: ['Risks & Competition', 'The Ask'],
    topicsHi: ['जोखिम और प्रतिस्पर्धा', 'निवेश मांग'],
    icon: <Handshake className="h-6 w-6" />,
    color: 'text-gold-dark',
    bgColor: 'bg-gold/10',
  },
];

interface ClusterProgress {
  clusterId: number;
  status: 'locked' | 'available' | 'completed';
  score?: number;
}

interface ClubbedPracticeProps {
  isUnlocked: boolean;
  onBack: () => void;
}

type ViewState = 'list' | 'prompt' | 'recording' | 'feedback';

const ClubbedPractice: React.FC<ClubbedPracticeProps> = ({ isUnlocked, onBack }) => {
  const { isHindi } = useLanguage();
  const { user } = useAuth();
  
  // First cluster always available, rest unlock progressively after completion
  const [clusterProgress, setClusterProgress] = useState<ClusterProgress[]>(
    clusters.map((cluster, index) => ({
      clusterId: cluster.id,
      status: index === 0 ? 'available' : 'locked',
      score: undefined,
    }))
  );

  const [currentCluster, setCurrentCluster] = useState<number | null>(null);
  const [viewState, setViewState] = useState<ViewState>('list');
  const [feedback, setFeedback] = useState<FeedbackData | null>(null);
  const [currentAttempt, setCurrentAttempt] = useState(1);
  
  const { analyzePitch, isAnalyzing } = useAIFeedback();
  const { remainingAttempts, dailyLimit, hasReachedLimit, recordAttempt } = useDailyAttemptLimit();
  const { uploadVideo, isUploading } = useVideoStorage();
  const { toast } = useToast();

  const handleClusterClick = (clusterId: number) => {
    const progress = clusterProgress.find(p => p.clusterId === clusterId);
    if (progress?.status === 'locked') return;
    setCurrentCluster(clusterId);
    setViewState('prompt');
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
    
    const currentClusterData = clusters.find(c => c.id === currentCluster);
    if (!currentClusterData) return;

    const moduleName = isHindi ? currentClusterData.titleHi : currentClusterData.titleEn;

    // Upload video to storage
    let videoUrl: string | undefined;
    if (user) {
      const uploadResult = await uploadVideo(
        videoBlob,
        user.id,
        `cluster_${currentCluster}`,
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
      moduleType: 'clubbed',
      clusterTopics: isHindi ? currentClusterData.topicsHi : currentClusterData.topics,
      language: isHindi ? 'hi' : 'en',
    });

    const finalScore = aiFeedback?.overallScore || 72;
    const finalFeedback = aiFeedback || {
      overallScore: 72,
      clarity: 7,
      confidence: 7,
      preparation: 7,
      strengths: isHindi 
        ? ['आपने सभी पहलुओं को छुआ', 'प्रस्तुति अच्छी थी']
        : ['You touched on all aspects', 'Good presentation'],
      improvements: isHindi
        ? ['आंकड़े जोड़ें', 'प्रतिस्पर्धा विश्लेषण मजबूत करें']
        : ['Add specific numbers', 'Strengthen competitive analysis'],
      investorTip: isHindi
        ? 'निवेशक ठोस आंकड़े चाहते हैं।'
        : 'Investors want concrete numbers.',
      wah: isHindi ? 'अच्छी शुरुआत!' : 'Good start!',
      soch: isHindi ? 'बाजार के बारे में और बताएं' : 'Tell us more about market',
      riyaz: isHindi ? 'TAM का अभ्यास करें' : 'Practice your TAM pitch',
    };

    setFeedback(finalFeedback);
    setCurrentAttempt(prev => prev + 1);

    // Update cluster progress
    setClusterProgress(prev => prev.map((cp, index) => {
      if (cp.clusterId === currentCluster) {
        return { ...cp, status: 'completed', score: finalScore };
      }
      // Unlock next cluster
      if (index > 0 && prev[index - 1].clusterId === currentCluster) {
        return { ...cp, status: 'available' };
      }
      return cp;
    }));

    // Save session to database
    if (user) {
      try {
        const { error } = await supabase.from('practice_sessions').insert({
          user_id: user.id,
          module_type: 'clubbed',
          module_id: `cluster_${currentCluster}`,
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

  const handleNext = () => {
    const currentIndex = clusters.findIndex(c => c.id === currentCluster);
    if (currentIndex < clusters.length - 1) {
      setCurrentCluster(clusters[currentIndex + 1].id);
      setViewState('prompt');
      setFeedback(null);
    } else {
      setViewState('list');
      setCurrentCluster(null);
      setFeedback(null);
    }
  };

  const handleBack = () => {
    if (viewState === 'list') {
      onBack();
    } else {
      setViewState('list');
      setCurrentCluster(null);
      setFeedback(null);
    }
  };

  const currentClusterData = clusters.find(c => c.id === currentCluster);
  const completedClusters = clusterProgress.filter(cp => cp.status === 'completed').length;

  // Level 2 is always accessible now - removed the lock check

  return (
    <div className="space-y-6">
      <Button variant="ghost" onClick={handleBack} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        <span className={isHindi ? "font-hindi" : ""}>
          {isHindi ? 'वापस' : 'Back'}
        </span>
      </Button>

      {viewState === 'list' && (
        <>
          {/* Daily Limit Banner */}
          <DailyLimitBanner 
            remainingAttempts={remainingAttempts}
            dailyLimit={dailyLimit}
            hasReachedLimit={hasReachedLimit}
          />
          <div className="bg-card rounded-3xl p-6 shadow-elevated border-2 border-gold/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gold flex items-center justify-center">
                <Handshake className="h-6 w-6 text-foreground" />
              </div>
              <div>
                <h1 className={cn("text-2xl font-bold text-foreground", isHindi && "font-hindi")}>
                  {isHindi ? 'रियाज़ - क्लब्ड प्रैक्टिस' : 'Riyaz - Clubbed Practice'}
                </h1>
                <p className={cn("text-muted-foreground", isHindi && "font-hindi")}>
                  {isHindi 
                    ? 'बरगद मंथन जैसी निवेशक पिचिंग सिमुलेशन'
                    : 'Investor pitching simulation like Bargad Manthan'
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-gold to-bargad-leaf transition-all duration-700"
                  style={{ width: `${(completedClusters / 5) * 100}%` }}
                />
              </div>
              <span className="text-sm font-medium text-foreground">{completedClusters}/5</span>
            </div>
          </div>

          <div className="grid gap-4">
            {clusters.map((cluster) => {
              const progress = clusterProgress.find(cp => cp.clusterId === cluster.id);
              const isLocked = progress?.status === 'locked';
              const isCompleted = progress?.status === 'completed';

              return (
                <button
                  key={cluster.id}
                  onClick={() => handleClusterClick(cluster.id)}
                  disabled={isLocked}
                  className={cn(
                    "w-full text-left p-6 rounded-2xl border-2 transition-all duration-300",
                    isLocked && "opacity-50 cursor-not-allowed bg-muted border-border",
                    isCompleted && "bg-bargad-leaf/5 border-bargad-leaf/30",
                    !isLocked && !isCompleted && "bg-card border-gold/30 hover:border-gold hover:shadow-lg cursor-pointer"
                  )}
                >
                  <div className="flex items-start gap-4">
                    <div className={cn(
                      "w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0",
                      isCompleted ? "bg-bargad-leaf text-primary-foreground" : cluster.bgColor,
                      isLocked && "bg-muted"
                    )}>
                      {isLocked ? <Lock className="h-6 w-6" /> : isCompleted ? <CheckCircle className="h-6 w-6" /> : cluster.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-muted-foreground">
                          {isHindi ? `क्लस्टर ${cluster.id}` : `Cluster ${cluster.id}`}
                        </span>
                        {isCompleted && progress?.score && (
                          <span className="px-2 py-0.5 rounded-full bg-bargad-leaf/20 text-bargad-leaf text-xs font-medium">
                            {progress.score}%
                          </span>
                        )}
                      </div>
                      <h3 className={cn("text-lg font-bold text-foreground mb-1", isHindi && "font-hindi")}>
                        {isHindi ? cluster.titleHi : cluster.titleEn}
                      </h3>
                      <p className={cn("text-sm font-medium mb-2", cluster.color, isHindi && "font-hindi")}>
                        {isHindi ? cluster.subtitleHi : cluster.subtitleEn}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(isHindi ? cluster.topicsHi : cluster.topics).map((topic, i) => (
                          <span 
                            key={i} 
                            className="px-2 py-1 rounded-lg bg-muted text-xs text-muted-foreground"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                    {!isLocked && !isCompleted && (
                      <PlayCircle className="h-8 w-8 text-gold flex-shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      {viewState === 'prompt' && currentClusterData && (
        <div className="bg-card rounded-3xl p-6 md:p-8 shadow-elevated animate-fade-in">
          <div className="flex items-center gap-4 mb-6">
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center", currentClusterData.bgColor)}>
              {currentClusterData.icon}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                {isHindi ? `क्लस्टर ${currentClusterData.id}` : `Cluster ${currentClusterData.id}`}
              </p>
              <h2 className={cn("text-xl font-bold text-foreground", isHindi && "font-hindi")}>
                {isHindi ? currentClusterData.titleHi : currentClusterData.titleEn}
              </h2>
            </div>
          </div>

          <div className="bg-gold/10 rounded-2xl p-6 mb-6 border border-gold/20">
            <p className="text-sm font-medium text-gold-dark mb-2">
              {isHindi ? 'निवेशक का सवाल:' : 'Investor Prompt:'}
            </p>
            <p className={cn("text-lg text-foreground leading-relaxed", isHindi && "font-hindi")}>
              "{isHindi ? currentClusterData.promptHi : currentClusterData.promptEn}"
            </p>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            <span className="text-sm text-muted-foreground mr-2">
              {isHindi ? 'विषय:' : 'Topics:'}
            </span>
            {(isHindi ? currentClusterData.topicsHi : currentClusterData.topics).map((topic, i) => (
              <span 
                key={i} 
                className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium"
              >
                {topic}
              </span>
            ))}
          </div>

          <p className={cn("text-sm text-muted-foreground mb-6", isHindi && "font-hindi")}>
            {currentClusterData.id === 0 
              ? (isHindi ? '45 सेकंड का वीडियो रिकॉर्ड करें (3-4 बार अभ्यास करें)' : 'Record a 45-second video (practice 3-4 times)')
              : (isHindi ? '3-4 मिनट का वीडियो रिकॉर्ड करें' : 'Record a 3-4 minute video response')
            }
          </p>

          {hasReachedLimit ? (
            <DailyLimitBanner 
              remainingAttempts={remainingAttempts}
              dailyLimit={dailyLimit}
              hasReachedLimit={hasReachedLimit}
            />
          ) : (
            <Button onClick={handleStartRecording} variant="hero" size="xl" className="w-full gap-2">
              <PlayCircle className="h-5 w-5" />
              <span className={isHindi ? "font-hindi" : ""}>
                {isHindi ? 'रिकॉर्डिंग शुरू करें' : 'Start Recording'}
              </span>
            </Button>
          )}
        </div>
      )}

      {viewState === 'recording' && currentClusterData && (
        <div className="bg-card rounded-3xl p-6 md:p-8 shadow-elevated animate-fade-in">
          <div className="flex items-center gap-3 mb-6">
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", currentClusterData.bgColor)}>
              {currentClusterData.icon}
            </div>
            <div>
              <h2 className={cn("text-xl font-semibold text-foreground", isHindi && "font-hindi")}>
                {isHindi ? currentClusterData.titleHi : currentClusterData.titleEn}
              </h2>
              <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                {isHindi ? currentClusterData.subtitleHi : currentClusterData.subtitleEn}
              </p>
            </div>
          </div>

          <VideoRecorder
            onSubmit={handleVideoSubmit}
            maxDuration={currentClusterData.id === 0 ? 45 : 240}
            attempt={1}
            maxAttempts={currentClusterData.id === 0 ? 4 : 2}
          />
        </div>
      )}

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
          <div className="animate-fade-in">
            <FeedbackDisplay
              feedback={feedback}
              onTryAgain={() => setViewState('recording')}
              onNext={handleNext}
              canTryAgain={true}
              isLastModule={currentCluster === 4}
            />
          <div className="mt-6 bg-card rounded-2xl p-6 shadow-soft border border-gold/20">
            <h3 className={cn("text-lg font-bold text-foreground mb-4", isHindi && "font-hindi")}>
              {isHindi ? 'निवेशक की प्रतिक्रिया' : 'Investor Feedback'}
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎉</span>
                <div>
                  <p className={cn("font-semibold text-bargad-leaf", isHindi && "font-hindi")}>
                    {isHindi ? "वाह!" : "Wah!"}
                  </p>
                  <p className={cn("text-sm text-foreground", isHindi && "font-hindi")}>
                    {feedback.wah}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🤔</span>
                <div>
                  <p className={cn("font-semibold text-earth-brown", isHindi && "font-hindi")}>
                    {isHindi ? "सोच:" : "Soch:"}
                  </p>
                  <p className={cn("text-sm text-foreground", isHindi && "font-hindi")}>
                    {feedback.soch}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <p className={cn("font-semibold text-gold-dark", isHindi && "font-hindi")}>
                    {isHindi ? "रियाज़:" : "Riyaz:"}
                  </p>
                  <p className={cn("text-sm text-foreground italic", isHindi && "font-hindi")}>
                    {feedback.riyaz}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        ) : null
      )}
    </div>
  );
};

export default ClubbedPractice;