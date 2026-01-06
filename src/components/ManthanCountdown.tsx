import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Calendar, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ManthanCountdownProps {
  targetDate?: Date;
  onCountdownComplete?: () => void;
  showDetails?: boolean;
}

const ManthanCountdown: React.FC<ManthanCountdownProps> = ({
  targetDate = new Date('2026-01-24T23:59:59'), // Default to January 24, 2026
  onCountdownComplete,
  showDetails = true,
}) => {
  const { t, isHindi } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isExpired, setIsExpired] = useState(false);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Calculate time left using useCallback to avoid dependency issues
  const calculateTimeLeft = useCallback(() => {
    const targetDateTime = targetDate.getTime();
    const now = Date.now();
    const difference = targetDateTime - now;

    if (difference <= 0) {
      setIsExpired(true);
      onCountdownComplete?.();
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  }, [targetDate, onCountdownComplete]);

  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Calculate immediately
    setTimeLeft(calculateTimeLeft());
    
    // Set up the interval
    intervalRef.current = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    // Clean up interval on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [targetDate, onCountdownComplete, calculateTimeLeft]);

  const formatNumber = (num: number): string => {
    return num.toString().padStart(2, '0');
  };

  if (isExpired) {
    return (
      <Card className="bg-destructive/10 border-destructive/20">
        <CardHeader>
          <CardTitle className="text-destructive flex items-center gap-2">
            <Clock className="h-5 w-5" />
            {isHindi ? 'बरगद मंथन समाप्त' : 'Bargad Manthan Ended'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive">
            {isHindi 
              ? 'बरगद मंथन का समय समाप्त हो गया है। अगली बार के लिए तैयार रहें!' 
              : 'Bargad Manthan time has ended. Prepare for the next one!'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-bargad-leaf/10 to-saffron/5 border-bargad-leaf/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-bargad-leaf" />
            {isHindi ? 'बरगद मंथन तक' : 'Till Bargad Manthan'}
          </span>
          <Badge variant="secondary" className="bg-bargad-leaf/20 text-bargad-leaf">
            {isHindi ? 'जल्द आ रहा है' : 'Coming Soon'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="text-center">
            <div className={cn(
              "text-2xl md:text-3xl font-bold text-foreground",
              isHindi && "font-hindi"
            )}>
              {formatNumber(timeLeft.days)}
            </div>
            <div className={cn(
              "text-xs text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'दिन' : 'Days'}
            </div>
          </div>
          <span className={cn(
            "text-lg font-bold text-muted-foreground",
            isHindi && "font-hindi"
          )}>:</span>
          <div className="text-center">
            <div className={cn(
              "text-2xl md:text-3xl font-bold text-foreground",
              isHindi && "font-hindi"
            )}>
              {formatNumber(timeLeft.hours)}
            </div>
            <div className={cn(
              "text-xs text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'घंटे' : 'Hours'}
            </div>
          </div>
          <span className={cn(
            "text-lg font-bold text-muted-foreground",
            isHindi && "font-hindi"
          )}>:</span>
          <div className="text-center">
            <div className={cn(
              "text-2xl md:text-3xl font-bold text-foreground",
              isHindi && "font-hindi"
            )}>
              {formatNumber(timeLeft.minutes)}
            </div>
            <div className={cn(
              "text-xs text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'मिनट' : 'Minutes'}
            </div>
          </div>
          <span className={cn(
            "text-lg font-bold text-muted-foreground",
            isHindi && "font-hindi"
          )}>:</span>
          <div className="text-center">
            <div className={cn(
              "text-2xl md:text-3xl font-bold text-foreground",
              isHindi && "font-hindi"
            )}>
              {formatNumber(timeLeft.seconds)}
            </div>
            <div className={cn(
              "text-xs text-muted-foreground",
              isHindi && "font-hindi"
            )}>
              {isHindi ? 'सेकंड' : 'Seconds'}
            </div>
          </div>
        </div>

        {showDetails && (
          <div className="space-y-3 pt-3 border-t border-border/50">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span className={isHindi ? "font-hindi" : ""}>
                {isHindi ? `तारीख: ${targetDate.toLocaleDateString('hi-IN')}` : `Date: ${targetDate.toLocaleDateString()}`}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className={isHindi ? "font-hindi" : ""}>
                {isHindi ? 'उद्यमी सम्मेलन' : 'Entrepreneur Meet'}
              </span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full mt-2"
              onClick={() => {
                // In a real app, this would open registration or more details
                alert(isHindi 
                  ? 'जल्द ही पंजीकरण शुरू होगा!' 
                  : 'Registration will start soon!');
              }}
            >
              {isHindi ? 'अधिक जानकारी' : 'More Info'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ManthanCountdown;