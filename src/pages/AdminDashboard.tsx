import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { 
  Users, 
  TrendingUp, 
  Video, 
  Search, 
  ChevronDown,
  ChevronUp,
  Award,
  Clock,
  Play,
  Loader2,
  ArrowLeft,
  Download
} from 'lucide-react';

interface UdyamiProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  business_name: string | null;
  location: string | null;
  created_at: string;
}

interface PracticeSession {
  id: string;
  user_id: string;
  module_type: string;
  module_id: string;
  module_name: string;
  score: number | null;
  attempt_number: number | null;
  video_url: string | null;
  completed_at: string;
}

interface UdyamiWithProgress extends UdyamiProfile {
  sessions: PracticeSession[];
  totalSessions: number;
  averageScore: number;
  lastActive: string | null;
}

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();
  const { isHindi } = useLanguage();
  
  const [udyamis, setUdyamis] = useState<UdyamiWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedUdyami, setExpandedUdyami] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [isVerifiedAdmin, setIsVerifiedAdmin] = useState<boolean | null>(null);

  // Server-side admin verification
  useEffect(() => {
    const verifyAdminStatus = async () => {
      if (!user) {
        setIsVerifiedAdmin(false);
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('verify-admin');
        
        if (error) {
          console.error('Admin verification failed:', error);
          setIsVerifiedAdmin(false);
          return;
        }

        setIsVerifiedAdmin(data?.isAdmin === true);
      } catch (err) {
        console.error('Admin verification error:', err);
        setIsVerifiedAdmin(false);
      }
    };

    if (!authLoading && user) {
      verifyAdminStatus();
    } else if (!authLoading && !user) {
      setIsVerifiedAdmin(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
    // Redirect if not authenticated or not a verified admin
    if (!authLoading && isVerifiedAdmin === false) {
      navigate('/auth');
    }
  }, [isVerifiedAdmin, authLoading, navigate]);

  // Track if initial load is done to avoid notification on first load
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (user && isVerifiedAdmin === true) {
      fetchUdyamis().then(() => {
        initialLoadDone.current = true;
      });

      // Subscribe to realtime changes on practice_sessions
      const channel = supabase
        .channel('admin-dashboard-sessions')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'practice_sessions'
          },
          (payload) => {
            // Show toast notification for new sessions
            if (initialLoadDone.current) {
              const newSession = payload.new as PracticeSession;
              toast.success(
                isHindi ? 'नई प्रैक्टिस सेशन!' : 'New Practice Session!',
                {
                  description: isHindi 
                    ? `${newSession.module_name} - स्कोर: ${newSession.score}%`
                    : `${newSession.module_name} - Score: ${newSession.score}%`,
                  duration: 5000,
                }
              );
            }
            fetchUdyamis();
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'practice_sessions'
          },
          () => {
            fetchUdyamis();
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'profiles'
          },
          () => {
            // Refetch when profiles change
            fetchUdyamis();
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [user, isVerifiedAdmin, isHindi]);

  const fetchUdyamis = async () => {
    setLoading(true);
    try {
      // Fetch all udyami profiles (non-admin users)
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, user_id, full_name, email, phone, business_name, location, created_at')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Fetch all practice sessions
      const { data: sessions, error: sessionsError } = await supabase
        .from('practice_sessions')
        .select('id, user_id, module_type, module_id, module_name, score, attempt_number, video_url, completed_at')
        .order('completed_at', { ascending: false });

      if (sessionsError) throw sessionsError;

      // Fetch user roles to filter out admins
      const { data: roles, error: rolesError } = await supabase
        .from('user_roles')
        .select('id, user_id, role');

      if (rolesError) throw rolesError;

      // Filter to get only udyamis
      const adminUserIds = new Set(
        roles.filter(r => r.role === 'admin').map(r => r.user_id)
      );

      // Combine data
      const udyamisWithProgress: UdyamiWithProgress[] = (profiles || [])
        .filter(p => !adminUserIds.has(p.user_id))
        .map(profile => {
          const userSessions = (sessions || []).filter(
            s => s.user_id === profile.user_id
          );
          const totalSessions = userSessions.length;
          const averageScore = totalSessions > 0
            ? Math.round(userSessions.reduce((sum, s) => sum + (s.score || 0), 0) / totalSessions)
            : 0;
          const lastActive = userSessions.length > 0
            ? userSessions[0].completed_at
            : null;

          return {
            ...profile,
            sessions: userSessions,
            totalSessions,
            averageScore,
            lastActive,
          };
        });

      setUdyamis(udyamisWithProgress);
    } catch (error) {
      console.error('Error fetching udyamis:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUdyamis = udyamis.filter(u => 
    u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (u.business_name?.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (u.location?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalSessions = udyamis.reduce((sum, u) => sum + u.totalSessions, 0);
  const activeUdyamis = udyamis.filter(u => u.totalSessions > 0).length;
  const overallAverage = udyamis.length > 0
    ? Math.round(udyamis.reduce((sum, u) => sum + u.averageScore, 0) / udyamis.filter(u => u.totalSessions > 0).length) || 0
    : 0;

  const formatDate = (dateString: string | null) => {
    if (!dateString) return isHindi ? 'कोई गतिविधि नहीं' : 'No activity';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Export data as CSV
  const exportToCSV = () => {
    if (udyamis.length === 0) {
      toast.error(isHindi ? 'निर्यात करने के लिए कोई डेटा नहीं' : 'No data to export');
      return;
    }

    // Prepare CSV headers
    const headers = [
      'Name',
      'Email',
      'Phone',
      'Business Name',
      'Location',
      'Joined Date',
      'Total Sessions',
      'Average Score (%)',
      'Last Active'
    ];

    // Prepare CSV rows
    const rows = udyamis.map(u => [
      u.full_name,
      u.email,
      u.phone || '',
      u.business_name || '',
      u.location || '',
      new Date(u.created_at).toLocaleDateString('en-IN'),
      u.totalSessions.toString(),
      u.averageScore.toString(),
      u.lastActive ? new Date(u.lastActive).toLocaleDateString('en-IN') : ''
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `udyami-progress-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(isHindi ? 'डेटा सफलतापूर्वक निर्यात किया गया' : 'Data exported successfully');
  };

  // Get signed URL for video playback
  const getSignedVideoUrl = async (videoPath: string) => {
    setVideoLoading(true);
    try {
      // Extract the path from the full URL if it's a full URL
      let path = videoPath;
      if (videoPath.includes('/storage/v1/object/public/')) {
        path = videoPath.split('/storage/v1/object/public/practice-videos/')[1];
      } else if (videoPath.includes('/storage/v1/object/sign/')) {
        // Already a signed URL, extract path
        path = videoPath.split('/storage/v1/object/sign/practice-videos/')[1]?.split('?')[0];
      } else if (videoPath.includes('/practice-videos/')) {
        // Full URL, extract path
        path = videoPath.split('/practice-videos/')[1];
      }

      if (!path) {
        console.error('Could not extract path from video URL:', videoPath);
        return;
      }

      // Create a signed URL for the video
      const { data, error } = await supabase.storage
        .from('practice-videos')
        .createSignedUrl(path, 3600); // 1 hour expiry

      if (error) {
        console.error('Error creating signed URL:', error);
        // Try to get public URL as fallback for older videos
        const publicUrl = supabase.storage
          .from('practice-videos')
          .getPublicUrl(path);
        
        if (publicUrl.data?.publicUrl) {
          setSelectedVideo(publicUrl.data.publicUrl);
        } else {
          toast.error(isHindi ? 'वीडियो लोड नहीं हो सका' : 'Could not load video');
        }
        return;
      }

      setSelectedVideo(data.signedUrl);
    } catch (error) {
      console.error('Error getting signed video URL:', error);
    } finally {
      setVideoLoading(false);
    }
  };

  if (authLoading || loading || isVerifiedAdmin === null) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user || isVerifiedAdmin !== true) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-hero bg-bargad-pattern">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Back button */}
          <Button
            variant="ghost"
            onClick={() => navigate('/practice')}
            className="mb-6 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className={isHindi ? "font-hindi" : ""}>
              {isHindi ? 'वापस' : 'Back'}
            </span>
          </Button>

          {/* Header */}
          <div className="mb-8">
            <h1 className={cn(
              "text-3xl md:text-4xl font-bold text-foreground mb-2",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'मास्टर डैशबोर्ड' : 'Master Dashboard'}
            </h1>
            <p className={cn(
              "text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi 
                ? 'सभी उद्यमियों की प्रगति देखें'
                : 'View progress of all entrepreneurs'
              }
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-card rounded-2xl p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                    {isHindi ? 'कुल उद्यमी' : 'Total Udyamis'}
                  </p>
                  <p className="text-2xl font-bold">{udyamis.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-bargad-leaf/10 flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-bargad-leaf" />
                </div>
                <div>
                  <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                    {isHindi ? 'सक्रिय उद्यमी' : 'Active Udyamis'}
                  </p>
                  <p className="text-2xl font-bold">{activeUdyamis}</p>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center">
                  <Video className="h-6 w-6 text-gold-dark" />
                </div>
                <div>
                  <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                    {isHindi ? 'कुल सत्र' : 'Total Sessions'}
                  </p>
                  <p className="text-2xl font-bold">{totalSessions}</p>
                </div>
              </div>
            </div>

            <div className="bg-card rounded-2xl p-6 shadow-soft">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-accent-foreground" />
                </div>
                <div>
                  <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                    {isHindi ? 'औसत स्कोर' : 'Avg Score'}
                  </p>
                  <p className="text-2xl font-bold">{overallAverage}%</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Export */}
          <div className="flex gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder={isHindi ? 'नाम, ईमेल, व्यवसाय या स्थान से खोजें...' : 'Search by name, email, business or location...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12 rounded-xl"
              />
            </div>
            <Button
              onClick={exportToCSV}
              variant="outline"
              className="h-12 gap-2 rounded-xl"
            >
              <Download className="h-4 w-4" />
              <span className={cn("hidden sm:inline", isHindi && "font-hindi")}>
                {isHindi ? 'निर्यात' : 'Export'}
              </span>
            </Button>
          </div>

          {/* Udyamis List */}
          <div className="space-y-4">
            {filteredUdyamis.length === 0 ? (
              <div className="bg-card rounded-2xl p-8 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className={cn("text-muted-foreground", isHindi && "font-hindi")}>
                  {searchQuery 
                    ? (isHindi ? 'कोई परिणाम नहीं मिला' : 'No results found')
                    : (isHindi ? 'अभी तक कोई उद्यमी पंजीकृत नहीं हुआ' : 'No udyamis registered yet')
                  }
                </p>
              </div>
            ) : (
              filteredUdyamis.map((udyami) => (
                <div 
                  key={udyami.id}
                  className="bg-card rounded-2xl shadow-soft overflow-hidden"
                >
                  {/* Udyami Header */}
                  <button
                    onClick={() => setExpandedUdyami(
                      expandedUdyami === udyami.id ? null : udyami.id
                    )}
                    className="w-full p-6 flex items-center justify-between hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                        {udyami.full_name.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <h3 className="font-semibold text-foreground">{udyami.full_name}</h3>
                        <p className="text-sm text-muted-foreground">{udyami.email}</p>
                        {udyami.business_name && (
                          <p className="text-sm text-muted-foreground">{udyami.business_name}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-right hidden sm:block">
                        <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                          {isHindi ? 'सत्र' : 'Sessions'}
                        </p>
                        <p className="font-semibold">{udyami.totalSessions}</p>
                      </div>
                      <div className="text-right hidden sm:block">
                        <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                          {isHindi ? 'औसत' : 'Average'}
                        </p>
                        <p className="font-semibold">{udyami.averageScore}%</p>
                      </div>
                      <div className="text-right hidden md:block">
                        <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                          {isHindi ? 'अंतिम सक्रिय' : 'Last Active'}
                        </p>
                        <p className="text-sm">{formatDate(udyami.lastActive)}</p>
                      </div>
                      {expandedUdyami === udyami.id ? (
                        <ChevronUp className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {/* Expanded Content */}
                  {expandedUdyami === udyami.id && (
                    <div className="px-6 pb-6 border-t">
                      {/* Profile Info */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-b">
                        <div>
                          <p className={cn("text-xs text-muted-foreground", isHindi && "font-hindi")}>
                            {isHindi ? 'फोन' : 'Phone'}
                          </p>
                          <p className="text-sm">{udyami.phone || '-'}</p>
                        </div>
                        <div>
                          <p className={cn("text-xs text-muted-foreground", isHindi && "font-hindi")}>
                            {isHindi ? 'स्थान' : 'Location'}
                          </p>
                          <p className="text-sm">{udyami.location || '-'}</p>
                        </div>
                        <div>
                          <p className={cn("text-xs text-muted-foreground", isHindi && "font-hindi")}>
                            {isHindi ? 'व्यवसाय' : 'Business'}
                          </p>
                          <p className="text-sm">{udyami.business_name || '-'}</p>
                        </div>
                        <div>
                          <p className={cn("text-xs text-muted-foreground", isHindi && "font-hindi")}>
                            {isHindi ? 'जुड़े' : 'Joined'}
                          </p>
                          <p className="text-sm">{formatDate(udyami.created_at)}</p>
                        </div>
                      </div>

                      {/* Sessions */}
                      <div className="pt-4">
                        <h4 className={cn(
                          "font-semibold mb-3",
                          isHindi && "font-hindi"
                        )}>
                          {isHindi ? 'अभ्यास सत्र' : 'Practice Sessions'}
                        </h4>
                        
                        {udyami.sessions.length === 0 ? (
                          <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
                            {isHindi ? 'अभी तक कोई सत्र नहीं' : 'No sessions yet'}
                          </p>
                        ) : (
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {udyami.sessions.map((session) => (
                              <div 
                                key={session.id}
                                className="flex items-center justify-between p-3 bg-muted/50 rounded-xl"
                              >
                                <div className="flex items-center gap-3">
                                  <div className={cn(
                                    "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold",
                                    session.module_type === 'foundation' && "bg-bargad-leaf/20 text-bargad-leaf",
                                    session.module_type === 'clubbed' && "bg-gold/20 text-gold-dark",
                                    session.module_type === 'elevator' && "bg-accent/20 text-accent-foreground"
                                  )}>
                                    {session.module_id}
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium">{session.module_name}</p>
                                    <p className="text-xs text-muted-foreground">
                                      {session.module_type} • Attempt {session.attempt_number}
                                    </p>
                                  </div>
                                </div>
                                
                                <div className="flex items-center gap-4">
                                  <div className="text-right">
                                    <p className="font-semibold">{session.score}%</p>
                                    <p className="text-xs text-muted-foreground">
                                      {formatDate(session.completed_at)}
                                    </p>
                                  </div>
                                  {session.video_url && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => getSignedVideoUrl(session.video_url!)}
                                      disabled={videoLoading}
                                    >
                                      {videoLoading ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Play className="h-4 w-4" />
                                      )}
                                    </Button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>

      {/* Video Modal */}
      {selectedVideo && (
        <div 
          className="fixed inset-0 bg-foreground/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div 
            className="bg-card rounded-2xl p-4 max-w-4xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <video 
              src={selectedVideo} 
              controls 
              autoPlay
              className="w-full rounded-xl"
            />
            <Button
              variant="outline"
              className="w-full mt-4"
              onClick={() => setSelectedVideo(null)}
            >
              {isHindi ? 'बंद करें' : 'Close'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
