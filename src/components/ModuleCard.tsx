import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { Check, Lock, Play } from 'lucide-react';

interface ModuleCardProps {
  moduleNumber: number;
  status: 'completed' | 'current' | 'locked';
  score?: number;
  onClick?: () => void;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ 
  moduleNumber, 
  status, 
  score,
  onClick 
}) => {
  const { t, isHindi } = useLanguage();

  const title = t(`slide.${moduleNumber}.title`);

  return (
    <button
      onClick={onClick}
      disabled={status === 'locked'}
      className={cn(
        "module-card w-full text-left group p-4 md:p-5",
        status === 'locked' && "opacity-60 cursor-not-allowed",
        status === 'current' && "ring-2 ring-saffron ring-offset-2 ring-offset-background"
      )}
    >
      <div className="flex items-start justify-between gap-3 md:gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5 md:mb-2">
            <span className={cn(
              "inline-flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full text-xs md:text-sm font-bold",
              status === 'completed' 
                ? "bg-bargad-leaf text-primary-foreground" 
                : status === 'current'
                  ? "bg-saffron text-primary-foreground"
                  : "bg-muted text-muted-foreground"
            )}>
              {status === 'completed' ? <Check className="h-3.5 w-3.5 md:h-4 md:w-4" /> : moduleNumber}
            </span>
            <span className="text-[10px] md:text-xs text-muted-foreground uppercase tracking-wide">
              {t('module.progress')} {moduleNumber} {t('module.of')} 12
            </span>
          </div>
          
          <h3 className={cn(
            "text-base md:text-lg font-semibold text-foreground mb-1 line-clamp-2",
            isHindi && "font-hindi"
          )}>
            {title}
          </h3>
          
          {score !== undefined && (
            <div className="flex items-center gap-2 mt-2">
              <div className="h-1.5 md:h-2 flex-1 bg-muted rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-bargad-leaf to-saffron transition-all duration-500"
                  style={{ width: `${score}%` }}
                />
              </div>
              <span className="text-xs md:text-sm font-medium text-muted-foreground">{score}%</span>
            </div>
          )}
        </div>

        <div className={cn(
          "flex-shrink-0 w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center transition-all duration-300",
          status === 'completed' 
            ? "bg-bargad-leaf/10 text-bargad-leaf" 
            : status === 'current'
              ? "bg-saffron/10 text-saffron group-hover:bg-saffron group-hover:text-primary-foreground"
              : "bg-muted text-muted-foreground"
        )}>
          {status === 'locked' ? (
            <Lock className="h-4 w-4" />
          ) : status === 'completed' ? (
            <Check className="h-4 w-4 md:h-5 md:w-5" />
          ) : (
            <Play className="h-4 w-4" />
          )}
        </div>
      </div>
    </button>
  );
};

export default ModuleCard;
