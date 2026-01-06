import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { AlertTriangle, Sparkles } from 'lucide-react';

interface DailyLimitBannerProps {
  remainingAttempts: number;
  dailyLimit: number;
  hasReachedLimit: boolean;
}

const DailyLimitBanner: React.FC<DailyLimitBannerProps> = ({
  remainingAttempts,
  dailyLimit,
  hasReachedLimit,
}) => {
  const { isHindi } = useLanguage();

  if (hasReachedLimit) {
    return (
      <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 mb-4">
        <div className="flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0" />
          <div>
            <p className={cn("font-medium text-destructive", isHindi && "font-hindi")}>
              {isHindi 
                ? 'आज की AI प्रतिक्रिया सीमा समाप्त' 
                : "Daily AI Feedback Limit Reached"}
            </p>
            <p className={cn("text-sm text-destructive/80", isHindi && "font-hindi")}>
              {isHindi
                ? 'कल फिर से अभ्यास करें। आपकी सीमा मध्यरात्रि को रीसेट होगी।'
                : 'Practice again tomorrow. Your limit resets at midnight.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "rounded-xl p-3 mb-4 flex items-center justify-between",
      remainingAttempts <= 2 
        ? "bg-gold/10 border border-gold/30" 
        : "bg-primary/5 border border-primary/20"
    )}>
      <div className="flex items-center gap-2">
        <Sparkles className={cn(
          "h-4 w-4",
          remainingAttempts <= 2 ? "text-gold-dark" : "text-primary"
        )} />
        <span className={cn(
          "text-sm font-medium",
          remainingAttempts <= 2 ? "text-gold-dark" : "text-foreground",
          isHindi && "font-hindi"
        )}>
          {isHindi 
            ? `आज बचे AI अभ्यास: ${remainingAttempts}/${dailyLimit}`
            : `AI practices remaining today: ${remainingAttempts}/${dailyLimit}`
          }
        </span>
      </div>
      {remainingAttempts <= 2 && (
        <span className={cn(
          "text-xs text-gold-dark",
          isHindi && "font-hindi"
        )}>
          {isHindi ? 'सीमित' : 'Limited'}
        </span>
      )}
    </div>
  );
};

export default DailyLimitBanner;
