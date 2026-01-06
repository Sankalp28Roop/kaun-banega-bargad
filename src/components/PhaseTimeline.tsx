import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';
import { Sprout, Droplets, Eye, Dumbbell, Trophy } from 'lucide-react';

interface Phase {
  key: string;
  icon: React.ReactNode;
  color: string;
}

const phases: Phase[] = [
  { key: 'beejaropan', icon: <Sprout className="h-5 w-5" />, color: 'bg-saffron' },
  { key: 'sinchan', icon: <Droplets className="h-5 w-5" />, color: 'bg-accent' },
  { key: 'bargadDrishti', icon: <Eye className="h-5 w-5" />, color: 'bg-bargad-leaf' },
  { key: 'riyaz', icon: <Dumbbell className="h-5 w-5" />, color: 'bg-bargad-deep' },
  { key: 'kbb', icon: <Trophy className="h-5 w-5" />, color: 'bg-gold' },
];

interface PhaseTimelineProps {
  currentPhase?: number;
  className?: string;
}

const PhaseTimeline: React.FC<PhaseTimelineProps> = ({ currentPhase = 2, className }) => {
  const { t, isHindi } = useLanguage();

  return (
    <div className={cn("w-full", className)}>
      {/* Desktop Timeline */}
      <div className="hidden md:flex items-center justify-between relative">
        {/* Connecting line */}
        <div className="absolute top-6 left-0 right-0 h-1 bg-border" />
        <div 
          className="absolute top-6 left-0 h-1 bg-gradient-to-r from-saffron to-bargad-leaf transition-all duration-500"
          style={{ width: `${(currentPhase / (phases.length - 1)) * 100}%` }}
        />
        
        {phases.map((phase, index) => (
          <div key={phase.key} className="relative flex flex-col items-center z-10">
            <div
              className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                index <= currentPhase
                  ? `${phase.color} text-primary-foreground shadow-elevated`
                  : "bg-muted text-muted-foreground"
              )}
            >
              {phase.icon}
            </div>
            <div className="mt-3 text-center">
              <p className={cn(
                "text-sm font-semibold",
                isHindi && "font-hindi",
                index <= currentPhase ? "text-foreground" : "text-muted-foreground"
              )}>
                {t(`phase.${phase.key}`)}
              </p>
              <p className={cn(
                "text-xs mt-0.5 max-w-[100px]",
                isHindi && "font-hindi",
                index <= currentPhase ? "text-muted-foreground" : "text-muted-foreground/60"
              )}>
                {t(`phase.${phase.key}.desc`)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile Timeline (Vertical) */}
      <div className="md:hidden flex flex-col gap-4">
        {phases.map((phase, index) => (
          <div key={phase.key} className="flex items-start gap-4">
            <div className="relative flex flex-col items-center">
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
                  index <= currentPhase
                    ? `${phase.color} text-primary-foreground shadow-soft`
                    : "bg-muted text-muted-foreground"
                )}
              >
                {phase.icon}
              </div>
              {index < phases.length - 1 && (
                <div className={cn(
                  "w-0.5 h-8 mt-2",
                  index < currentPhase ? "bg-bargad-leaf" : "bg-border"
                )} />
              )}
            </div>
            <div className="pt-1.5">
              <p className={cn(
                "text-sm font-semibold",
                isHindi && "font-hindi",
                index <= currentPhase ? "text-foreground" : "text-muted-foreground"
              )}>
                {t(`phase.${phase.key}`)}
              </p>
              <p className={cn(
                "text-xs mt-0.5",
                isHindi && "font-hindi",
                index <= currentPhase ? "text-muted-foreground" : "text-muted-foreground/60"
              )}>
                {t(`phase.${phase.key}.desc`)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PhaseTimeline;
