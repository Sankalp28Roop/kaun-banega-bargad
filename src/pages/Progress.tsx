import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/hooks/useAuth';
import { useVideoStorage } from '@/hooks/useVideoStorage';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  Trophy,
  Target,
  TrendingUp,
  Award,
  ArrowRight,
  Star,
  Zap,
  Flame,
  Play,
  Sparkles,
  CheckCircle2,
  Circle,
  Loader2,
  Video,
  Calendar,
  X,
} from 'lucide-react';


interface RecentSession {
  id: string;
  module_name: string;
  module_type: string;
  score: number | null;
  video_url: string | null;
  completed_at: string;
}

const ProgressPage: React.FC = () => {
  const { isHindi } = useLanguage();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { getVideoUrl } = useVideoStorage();

  const TOTAL_MODULES = 12;

  const [stats, setStats] = useState(() => ({
    completedModules: 0,
    overallScore: 0,
    improvement: 0,
    practiceHours: 0,
    currentStreak: 0,
  }));

  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState<string | null>(null);
  const [loadingVideo, setLoadingVideo] = useState(false);

  // Basic SEO (title/description/canonical) for this page
  useEffect(() => {
    const title = isHindi
      ? 'Pitch अभ्यास प्रगति | आपकी प्रगति'
      : 'Pitch Practice Progress | Your Progress';
    document.title = title.slice(0, 60);

    const description = isHindi
      ? 'अपने पिच अभ्यास की प्रगति, स्कोर और स्ट्रीक रियल-टाइम में देखें।'
      : 'Track your pitch practice progress, scores, and streak in real time.';

    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description.slice(0, 160));

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', window.location.href.split('#')[0]);
  }, [isHindi]);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [authLoading, user, navigate]);

  const fetchStats = useCallback(async () => {
    if (!user) return;

    const { data: sessions, error } = await supabase
      .from('practice_sessions')
      .select('module_id, score, completed_at')
      .eq('user_id', user.id)
      .eq('module_type', 'foundation')
      .order('completed_at', { ascending: true });

    if (error) {
      console.error('Error fetching progress stats:', error);
      toast.error(isHindi ? 'प्रगति लोड नहीं हो रही' : 'Unable to load progress');
      return;
    }

    const list = (sessions ?? []) as Array<
      Pick<Tables<'practice_sessions'>, 'module_id' | 'score' | 'completed_at'>
    >;

    const moduleBest: Record<string, number> = {};
    const scoredList = list
      .map((s) => ({ ...s, score: typeof s.score === 'number' ? s.score : 0 }))
      .filter((s) => s.score > 0);

    for (const s of scoredList) {
      moduleBest[s.module_id] = Math.max(moduleBest[s.module_id] ?? 0, s.score);
    }

    const bestScores = Object.values(moduleBest);
    const completedModules = bestScores.filter((s) => s >= 60).length;
    const overallScore = bestScores.length
      ? Math.round(bestScores.reduce((a, b) => a + b, 0) / bestScores.length)
      : 0;

    const sampleSize = 3;
    const first = scoredList.slice(0, sampleSize);
    const last = scoredList.slice(-sampleSize);
    const avg = (arr: typeof scoredList) =>
      arr.length ? arr.reduce((a, b) => a + b.score, 0) / arr.length : 0;
    const improvement = Math.max(0, Math.round(avg(last) - avg(first)));

    // Heuristic: ~15 minutes per session
    const practiceHours = Math.round(((list.length * 0.25) + Number.EPSILON) * 10) / 10;

    // Streak = consecutive days (local) with at least 1 session
    const dayKeys = new Set<number>();
    for (const s of list) {
      const d = new Date(s.completed_at);
      d.setHours(0, 0, 0, 0);
      dayKeys.add(d.getTime());
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let currentStreak = 0;
    let cursor = today.getTime();
    while (dayKeys.has(cursor)) {
      currentStreak += 1;
      cursor -= 24 * 60 * 60 * 1000;
    }

    setStats({
      completedModules: Math.min(completedModules, TOTAL_MODULES),
      overallScore,
      improvement,
      practiceHours,
      currentStreak,
    });
  }, [user, isHindi]);

  // Fetch recent sessions with videos
  const fetchRecentSessions = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('practice_sessions')
      .select('id, module_name, module_type, score, video_url, completed_at')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false })
      .limit(6);

    if (error) {
      console.error('Error fetching recent sessions:', error);
      return;
    }

    setRecentSessions(data || []);
  }, [user]);

  const handlePlayVideo = async (videoPath: string | null) => {
    if (!videoPath) {
      toast.error(isHindi ? 'वीडियो उपलब्ध नहीं है' : 'Video not available');
      return;
    }

    setLoadingVideo(true);
    const url = await getVideoUrl(videoPath);
    setLoadingVideo(false);

    if (url) {
      setSelectedVideoUrl(url);
    } else {
      toast.error(isHindi ? 'वीडियो लोड नहीं हो सका' : 'Could not load video');
    }
  };

  // Realtime: update whenever practice_sessions change
  useEffect(() => {
    if (!user) return;

    fetchStats();
    fetchRecentSessions();

    const channel = supabase
      .channel(`progress-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'practice_sessions',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchStats();
          fetchRecentSessions();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchStats, fetchRecentSessions]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const completedModules = stats.completedModules;
  const totalModules = TOTAL_MODULES;
  const overallScore = stats.overallScore;
  const improvement = stats.improvement;
  const practiceHours = stats.practiceHours;
  const currentStreak = stats.currentStreak;

  // Tree growth stages
  const growthStages = [
    { name: isHindi ? 'बीज' : 'Seed', icon: '🌱', modules: 3, unlocked: true },
    { name: isHindi ? 'अंकुर' : 'Sprout', icon: '🌿', modules: 6, unlocked: false },
    { name: isHindi ? 'पौधा' : 'Sapling', icon: '🌳', modules: 9, unlocked: false },
    { name: isHindi ? 'बरगद' : 'Bargad', icon: '🌴', modules: 12, unlocked: false },
  ];

  // Cluster performance
  const clusterData = [
    { 
      cluster: isHindi ? 'हुक और मान्यता' : 'Hook & Validation', 
      score: 75,
      icon: <Target className="h-5 w-5" />,
      status: 'completed'
    },
    { 
      cluster: isHindi ? 'निष्पादन' : 'Execution', 
      score: 68,
      icon: <Zap className="h-5 w-5" />,
      status: 'in-progress'
    },
    { 
      cluster: isHindi ? 'व्यवहार्यता' : 'Viability', 
      score: 55,
      icon: <TrendingUp className="h-5 w-5" />,
      status: 'locked'
    },
    { 
      cluster: isHindi ? 'समापन' : 'Closing', 
      score: 0,
      icon: <Trophy className="h-5 w-5" />,
      status: 'locked'
    },
  ];

  // Recent achievements
  const achievements = [
    { title: isHindi ? 'पहला वीडियो' : 'First Video', icon: '🎬', earned: true },
    { title: isHindi ? 'लगातार 5 दिन' : '5 Day Streak', icon: '🔥', earned: true },
    { title: isHindi ? 'समस्या विशेषज्ञ' : 'Problem Pro', icon: '🎯', earned: true },
    { title: isHindi ? 'बाजार गुरु' : 'Market Guru', icon: '📊', earned: false },
    { title: isHindi ? 'टीम लीडर' : 'Team Leader', icon: '👥', earned: false },
    { title: isHindi ? 'बरगद' : 'Bargad', icon: '🌳', earned: false },
  ];

  // AI mentor tip
  const mentorTip = {
    wah: isHindi ? 'आपकी समस्या प्रस्तुति में सुधार हो रहा है!' : 'Your problem presentation is improving!',
    soch: isHindi ? 'निवेशक TAM/SAM/SOM देखना चाहेंगे' : 'Investors will want to see TAM/SAM/SOM',
    riyaz: isHindi ? '"हमारा बाजार ₹5000 करोड़ है..."' : '"Our market is ₹5000Cr..."'
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          
          {/* Hero Stats Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <h1 className={cn(
                "text-3xl md:text-4xl font-bold text-foreground",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'आपकी प्रगति' : 'Your Progress'}
              </h1>
            </div>
            <div className="flex items-center gap-3 bg-saffron/10 px-5 py-3 rounded-2xl">
              <Flame className="h-6 w-6 text-saffron" />
              <div className="text-center">
                <span className="text-2xl font-bold text-saffron">{currentStreak}</span>
                <p className={cn("text-xs text-saffron/80", isHindi && "font-hindi")}>
                  {isHindi ? 'दिन स्ट्रीक' : 'day streak'}
                </p>
              </div>
            </div>
          </div>

          {/* Tree Growth Journey - Visual Path */}
          <div className="bg-card rounded-3xl p-6 md:p-8 shadow-elevated mb-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-bargad-leaf/5 rounded-full blur-3xl" />
            
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="h-5 w-5 text-gold" />
              <h2 className={cn("text-xl font-bold text-foreground", isHindi && "font-hindi")}>
                {isHindi ? 'बरगद बनने की यात्रा' : 'Journey to Bargad'}
              </h2>
            </div>

            {/* Visual Tree Path */}
            <div className="relative">
              {/* Connection Line */}
              <div className="absolute top-12 left-0 right-0 h-1 bg-muted">
                <div 
                  className="h-full bg-gradient-to-r from-bargad-leaf to-gold rounded-full transition-all duration-1000"
                  style={{ width: `${(completedModules / totalModules) * 100}%` }}
                />
              </div>

              {/* Growth Stages */}
              <div className="flex justify-between relative z-10">
                {growthStages.map((stage, index) => {
                  const isComplete = completedModules >= stage.modules;
                  const isCurrent = completedModules < stage.modules && (index === 0 || completedModules >= growthStages[index - 1].modules);
                  
                  return (
                    <div key={index} className="flex flex-col items-center">
                      <div className={cn(
                        "w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center text-4xl md:text-5xl mb-3 transition-all duration-500",
                        isComplete && "bg-bargad-leaf/20 ring-4 ring-bargad-leaf scale-110",
                        isCurrent && "bg-gold/20 ring-4 ring-gold animate-pulse",
                        !isComplete && !isCurrent && "bg-muted"
                      )}>
                        {stage.icon}
                      </div>
                      <span className={cn(
                        "text-sm font-semibold mb-1",
                        isComplete ? "text-bargad-leaf" : isCurrent ? "text-gold" : "text-muted-foreground",
                        isHindi && "font-hindi"
                      )}>
                        {stage.name}
                      </span>
                      <span className={cn(
                        "text-xs",
                        isComplete ? "text-bargad-leaf/70" : "text-muted-foreground"
                      )}>
                        {completedModules >= stage.modules ? '✓' : `${stage.modules} modules`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-4 gap-4 mt-8 pt-6 border-t border-border">
              <div className="text-center">
                <p className="text-3xl font-bold text-bargad-leaf">{completedModules}/{totalModules}</p>
                <p className={cn("text-xs text-muted-foreground mt-1", isHindi && "font-hindi")}>
                  {isHindi ? 'मॉड्यूल' : 'Modules'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-saffron">{overallScore}%</p>
                <p className={cn("text-xs text-muted-foreground mt-1", isHindi && "font-hindi")}>
                  {isHindi ? 'औसत स्कोर' : 'Avg Score'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-gold-dark">+{improvement}%</p>
                <p className={cn("text-xs text-muted-foreground mt-1", isHindi && "font-hindi")}>
                  {isHindi ? 'सुधार' : 'Improvement'}
                </p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-accent">{practiceHours}h</p>
                <p className={cn("text-xs text-muted-foreground mt-1", isHindi && "font-hindi")}>
                  {isHindi ? 'अभ्यास' : 'Practice'}
                </p>
              </div>
            </div>
          </div>

          {/* Skill Progress Bars Section */}
          <div className="bg-card rounded-3xl p-6 shadow-elevated mb-6">
            <h2 className={cn(
              "text-lg font-bold text-foreground mb-4 flex items-center gap-2",
              isHindi && "font-hindi"
            )}>
              <TrendingUp className="h-5 w-5 text-bargad-leaf" />
              {isHindi ? 'कौशल प्रगति' : 'Skill Progress'}
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-4">
                {[
                  { skill: isHindi ? 'समस्या वर्णन' : 'Problem Articulation', score: 82, target: 90 },
                  { skill: isHindi ? 'बाजार समझ' : 'Market Understanding', score: 65, target: 85 },
                  { skill: isHindi ? 'समाधान स्पष्टता' : 'Solution Clarity', score: 78, target: 90 },
                  { skill: isHindi ? 'टीम प्रस्तुति' : 'Team Presentation', score: 58, target: 80 },
                ].map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn("text-sm font-medium text-foreground", isHindi && "font-hindi")}>
                        {item.skill}
                      </span>
                      <span className="text-sm text-muted-foreground">{item.score}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden relative">
                      <div 
                        className="h-full bg-bargad-leaf rounded-full transition-all duration-700"
                        style={{ width: `${item.score}%` }}
                      />
                      <div 
                        className="absolute top-0 h-full w-0.5 bg-gold-dark"
                        style={{ left: `${item.target}%` }}
                        title={`Target: ${item.target}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Right Column */}
              <div className="space-y-4">
                {[
                  { skill: isHindi ? 'वित्तीय समझ' : 'Financial Literacy', score: 45, target: 75 },
                  { skill: isHindi ? 'प्रतिस्पर्धा विश्लेषण' : 'Competition Analysis', score: 52, target: 80 },
                  { skill: isHindi ? 'विकास योजना' : 'Growth Planning', score: 40, target: 70 },
                  { skill: isHindi ? 'पिच आत्मविश्वास' : 'Pitch Confidence', score: 70, target: 85 },
                ].map((item, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn("text-sm font-medium text-foreground", isHindi && "font-hindi")}>
                        {item.skill}
                      </span>
                      <span className="text-sm text-muted-foreground">{item.score}%</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden relative">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-700",
                          item.score >= 60 ? "bg-bargad-leaf" : item.score >= 40 ? "bg-gold" : "bg-saffron"
                        )}
                        style={{ width: `${item.score}%` }}
                      />
                      <div 
                        className="absolute top-0 h-full w-0.5 bg-gold-dark"
                        style={{ left: `${item.target}%` }}
                        title={`Target: ${item.target}%`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Two Column Layout */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            
            {/* Cluster Progress */}
            <div className="bg-card rounded-3xl p-6 shadow-elevated">
              <h2 className={cn(
                "text-lg font-bold text-foreground mb-4 flex items-center gap-2",
                isHindi && "font-hindi"
              )}>
                <Target className="h-5 w-5 text-bargad-leaf" />
                {isHindi ? 'क्लस्टर प्रगति' : 'Cluster Progress'}
              </h2>
              
              <div className="space-y-4">
                {clusterData.map((cluster, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className={cn(
                      "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0",
                      cluster.status === 'completed' && "bg-bargad-leaf text-primary-foreground",
                      cluster.status === 'in-progress' && "bg-gold/20 text-gold-dark",
                      cluster.status === 'locked' && "bg-muted text-muted-foreground"
                    )}>
                      {cluster.status === 'completed' ? <CheckCircle2 className="h-5 w-5" /> : cluster.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className={cn(
                          "text-sm font-medium",
                          cluster.status === 'locked' ? "text-muted-foreground" : "text-foreground",
                          isHindi && "font-hindi"
                        )}>
                          {cluster.cluster}
                        </span>
                        <span className={cn(
                          "text-sm font-bold",
                          cluster.status === 'completed' && "text-bargad-leaf",
                          cluster.status === 'in-progress' && "text-gold-dark",
                          cluster.status === 'locked' && "text-muted-foreground"
                        )}>
                          {cluster.status === 'locked' ? '—' : `${cluster.score}%`}
                        </span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full transition-all duration-700",
                            cluster.status === 'completed' && "bg-bargad-leaf",
                            cluster.status === 'in-progress' && "bg-gold",
                            cluster.status === 'locked' && "bg-muted"
                          )}
                          style={{ width: cluster.status === 'locked' ? '0%' : `${cluster.score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Mentor Card */}
            <div className="bg-gradient-to-br from-gold/10 to-saffron/5 rounded-3xl p-6 shadow-elevated border border-gold/20">
              <h2 className={cn(
                "text-lg font-bold text-foreground mb-4 flex items-center gap-2",
                isHindi && "font-hindi"
              )}>
                <Star className="h-5 w-5 text-gold" />
                {isHindi ? 'AI सलाहकार' : 'AI Mentor'}
              </h2>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 bg-bargad-leaf/10 rounded-xl">
                  <span className="text-xl">🎉</span>
                  <div>
                    <p className={cn("text-sm font-semibold text-bargad-leaf", isHindi && "font-hindi")}>
                      {isHindi ? 'वाह!' : 'Wah!'}
                    </p>
                    <p className={cn("text-sm text-foreground", isHindi && "font-hindi")}>
                      {mentorTip.wah}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 bg-saffron/10 rounded-xl">
                  <span className="text-xl">💡</span>
                  <div>
                    <p className={cn("text-sm font-semibold text-saffron", isHindi && "font-hindi")}>
                      {isHindi ? 'सोच:' : 'Soch:'}
                    </p>
                    <p className={cn("text-sm text-foreground", isHindi && "font-hindi")}>
                      {mentorTip.soch}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3 p-3 bg-accent/10 rounded-xl">
                  <span className="text-xl">🎯</span>
                  <div>
                    <p className={cn("text-sm font-semibold text-accent", isHindi && "font-hindi")}>
                      {isHindi ? 'रियाज़:' : 'Riyaz:'}
                    </p>
                    <p className={cn("text-sm text-foreground italic", isHindi && "font-hindi")}>
                      {mentorTip.riyaz}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Areas of Improvement */}
          <div className="bg-card rounded-3xl p-6 shadow-elevated mb-6">
            <h2 className={cn(
              "text-lg font-bold text-foreground mb-4 flex items-center gap-2",
              isHindi && "font-hindi"
            )}>
              <Sparkles className="h-5 w-5 text-saffron" />
              {isHindi ? 'सुधार के क्षेत्र' : 'Areas of Improvement'}
            </h2>
            
            <div className="grid md:grid-cols-3 gap-4">
              {[
                {
                  area: isHindi ? 'वित्तीय समझ' : 'Financial Literacy',
                  current: 45,
                  icon: '📊',
                  color: 'saffron',
                  steps: [
                    isHindi ? 'TAM/SAM/SOM सीखें' : 'Learn TAM/SAM/SOM concepts',
                    isHindi ? 'यूनिट इकोनॉमिक्स समझें' : 'Understand unit economics',
                    isHindi ? 'रेवेन्यू मॉडल बनाएं' : 'Build revenue model'
                  ]
                },
                {
                  area: isHindi ? 'विकास योजना' : 'Growth Planning',
                  current: 40,
                  icon: '🚀',
                  color: 'gold',
                  steps: [
                    isHindi ? '1 साल का रोडमैप बनाएं' : 'Create 1-year roadmap',
                    isHindi ? 'माइलस्टोन तय करें' : 'Define key milestones',
                    isHindi ? 'स्केलिंग रणनीति सोचें' : 'Plan scaling strategy'
                  ]
                },
                {
                  area: isHindi ? 'प्रतिस्पर्धा विश्लेषण' : 'Competition Analysis',
                  current: 52,
                  icon: '🎯',
                  color: 'bargad-leaf',
                  steps: [
                    isHindi ? '5 प्रतियोगियों की सूची बनाएं' : 'List 5 competitors',
                    isHindi ? 'USP स्पष्ट करें' : 'Clarify your USP',
                    isHindi ? 'तुलनात्मक मैट्रिक्स बनाएं' : 'Create comparison matrix'
                  ]
                }
              ].map((item, index) => (
                <div key={index} className="bg-muted/30 rounded-2xl p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl">{item.icon}</span>
                    <div className="flex-1">
                      <h3 className={cn("text-sm font-semibold text-foreground", isHindi && "font-hindi")}>
                        {item.area}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full",
                              item.color === 'saffron' && "bg-saffron",
                              item.color === 'gold' && "bg-gold",
                              item.color === 'bargad-leaf' && "bg-bargad-leaf"
                            )}
                            style={{ width: `${item.current}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">{item.current}%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {item.steps.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-start gap-2">
                        <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className={cn("text-xs text-muted-foreground", isHindi && "font-hindi")}>
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className={cn("w-full mt-3 text-xs", isHindi && "font-hindi")}
                  >
                    <Play className="h-3 w-3 mr-1" />
                    {isHindi ? 'अभ्यास शुरू करें' : 'Start Practice'}
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Sessions with Video Review */}
          {recentSessions.length > 0 && (
            <div className="bg-card rounded-3xl p-6 shadow-elevated mb-6">
              <h2 className={cn(
                "text-lg font-bold text-foreground mb-4 flex items-center gap-2",
                isHindi && "font-hindi"
              )}>
                <Video className="h-5 w-5 text-bargad-leaf" />
                {isHindi ? 'हाल के अभ्यास' : 'Recent Practice Sessions'}
              </h2>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {recentSessions.map((session) => (
                  <div 
                    key={session.id}
                    className="bg-muted/30 rounded-2xl p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className={cn(
                          "text-sm font-semibold text-foreground truncate",
                          isHindi && "font-hindi"
                        )}>
                          {session.module_name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                            {session.module_type === 'foundation' 
                              ? (isHindi ? 'नींव' : 'Foundation')
                              : (isHindi ? 'क्लब्ड' : 'Clubbed')
                            }
                          </span>
                          {session.score && (
                            <span className={cn(
                              "text-xs font-bold",
                              session.score >= 70 ? "text-bargad-leaf" : session.score >= 50 ? "text-gold" : "text-saffron"
                            )}>
                              {session.score}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {new Date(session.completed_at).toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                    
                    {session.video_url ? (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full gap-2"
                        onClick={() => handlePlayVideo(session.video_url)}
                        disabled={loadingVideo}
                      >
                        {loadingVideo ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Play className="h-4 w-4" />
                        )}
                        <span className={isHindi ? "font-hindi" : ""}>
                          {isHindi ? 'वीडियो देखें' : 'Watch Video'}
                        </span>
                      </Button>
                    ) : (
                      <div className="text-xs text-muted-foreground text-center py-2">
                        {isHindi ? 'वीडियो उपलब्ध नहीं' : 'No video available'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video Modal */}
          {selectedVideoUrl && (
            <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-card rounded-3xl shadow-elevated max-w-4xl w-full max-h-[90vh] overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-border">
                  <h3 className={cn("text-lg font-bold text-foreground", isHindi && "font-hindi")}>
                    {isHindi ? 'आपका अभ्यास वीडियो' : 'Your Practice Video'}
                  </h3>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => setSelectedVideoUrl(null)}
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
                <div className="p-4">
                  <video 
                    src={selectedVideoUrl} 
                    controls 
                    autoPlay
                    className="w-full rounded-xl max-h-[70vh]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Achievements */}
          <div className="bg-card rounded-3xl p-6 shadow-elevated mb-6">
            <h2 className={cn(
              "text-lg font-bold text-foreground mb-4 flex items-center gap-2",
              isHindi && "font-hindi"
            )}>
              <Trophy className="h-5 w-5 text-gold" />
              {isHindi ? 'उपलब्धियां' : 'Achievements'}
            </h2>
            
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {achievements.map((achievement, index) => (
                <div 
                  key={index} 
                  className={cn(
                    "flex flex-col items-center p-4 rounded-2xl transition-all",
                    achievement.earned 
                      ? "bg-gold/10 border-2 border-gold/30" 
                      : "bg-muted/30 opacity-50"
                  )}
                >
                  <span className="text-3xl mb-2">{achievement.icon}</span>
                  <span className={cn(
                    "text-xs font-medium text-center",
                    achievement.earned ? "text-foreground" : "text-muted-foreground",
                    isHindi && "font-hindi"
                  )}>
                    {achievement.title}
                  </span>
                  {achievement.earned && (
                    <Award className="h-4 w-4 text-gold mt-2" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="bg-gradient-bargad rounded-3xl p-6 md:p-8 shadow-elevated">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <h3 className={cn(
                  "text-xl md:text-2xl font-bold text-primary-foreground mb-2",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? 'अभ्यास जारी रखें!' : 'Keep Practicing!'}
                </h3>
                <p className={cn(
                  "text-primary-foreground/80",
                  isHindi && "font-hindi"
                )}>
                  {isHindi 
                    ? 'अगला क्लस्टर अनलॉक करने के लिए 2 और मॉड्यूल पूरे करें'
                    : 'Complete 2 more modules to unlock the next cluster'
                  }
                </p>
              </div>
              <Link to="/practice">
                <Button variant="hero" size="xl" className="gap-2 whitespace-nowrap">
                  <Play className="h-5 w-5" />
                  <span className={isHindi ? "font-hindi" : ""}>
                    {isHindi ? 'अभ्यास करें' : 'Practice Now'}
                  </span>
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProgressPage;
