import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const DAILY_LIMIT = 5; // Maximum AI-powered attempts per user per day

interface UseDailyAttemptLimitResult {
  remainingAttempts: number;
  dailyLimit: number;
  isLoading: boolean;
  hasReachedLimit: boolean;
  recordAttempt: () => Promise<boolean>;
  refreshCount: () => Promise<void>;
}

export const useDailyAttemptLimit = (): UseDailyAttemptLimitResult => {
  const { user } = useAuth();
  const [todayAttempts, setTodayAttempts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const getTodayStart = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now.toISOString();
  };

  const fetchTodayAttempts = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const todayStart = getTodayStart();
      
      const { count, error } = await supabase
        .from('practice_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', todayStart);

      if (error) {
        console.error('Error fetching daily attempts:', error);
        return;
      }

      setTodayAttempts(count || 0);
    } catch (err) {
      console.error('Error fetching daily attempts:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTodayAttempts();
  }, [fetchTodayAttempts]);

  const remainingAttempts = Math.max(0, DAILY_LIMIT - todayAttempts);
  const hasReachedLimit = todayAttempts >= DAILY_LIMIT;

  const recordAttempt = async (): Promise<boolean> => {
    if (hasReachedLimit) {
      return false;
    }
    // Increment local count optimistically
    setTodayAttempts(prev => prev + 1);
    return true;
  };

  const refreshCount = async () => {
    setIsLoading(true);
    await fetchTodayAttempts();
  };

  return {
    remainingAttempts,
    dailyLimit: DAILY_LIMIT,
    isLoading,
    hasReachedLimit,
    recordAttempt,
    refreshCount,
  };
};
