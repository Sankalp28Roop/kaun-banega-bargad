import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Sparkles, TrendingUp, Lightbulb, ArrowRight, RotateCcw, CheckCircle, Brain, Dumbbell, Star, Video, Eye, User } from 'lucide-react';
import BargadTree from './BargadTree';

interface FeedbackData {
  overallScore: number;
  clarity: number;
  confidence: number;
  preparation: number;
  strengths: string[];
  improvements: string[];
  investorTip: string;
  wah?: string;
  soch?: string;
  riyaz?: string;
  visualFeedback?: {
    bodyLanguage: string;
    eyeContact: string;
    presentation: string;
  };
}

interface FeedbackDisplayProps {
  feedback: FeedbackData;
  onTryAgain: () => void;
  onNext: () => void;
  canTryAgain: boolean;
  isLastModule: boolean;
}

const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({
  feedback,
  onTryAgain,
  onNext,
  canTryAgain,
  isLastModule,
}) => {
  const { t, isHindi } = useLanguage();

  const getScoreEmoji = (score: number) => {
    if (score >= 80) return '🌳';
    if (score >= 60) return '🌲';
    if (score >= 40) return '🌱';
    return '🌰';
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-bargad-leaf';
    if (score >= 60) return 'text-bargad-light';
    if (score >= 40) return 'text-saffron';
    return 'text-muted-foreground';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 80) return isHindi ? 'शानदार प्रदर्शन! 🎉' : 'Excellent performance! 🎉';
    if (score >= 60) return isHindi ? 'अच्छा प्रयास! आगे बढ़ो! 💪' : 'Good effort! Keep going! 💪';
    if (score >= 40) return isHindi ? 'सुधार की गुंजाइश है। अभ्यास जारी रखो!' : 'Room for improvement. Keep practicing!';
    return isHindi ? 'हर यात्रा पहले कदम से शुरू होती है। फिर से कोशिश करो!' : 'Every journey starts with one step. Try again!';
  };

  return (
    <div className="space-y-4 md:space-y-6 animate-fade-in -mx-2 md:mx-0">
      {/* Header with score */}
      <div className="bg-gradient-card rounded-2xl md:rounded-3xl p-4 md:p-8 shadow-elevated mx-2 md:mx-0">
        <div className="flex flex-col items-center gap-4 md:gap-6">
          <BargadTree progress={feedback.overallScore} size="lg" />
          
          <div className="flex-1 text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="text-3xl md:text-4xl">{getScoreEmoji(feedback.overallScore)}</span>
              <div>
                <p className={cn(
                  "text-xs md:text-sm text-muted-foreground",
                  isHindi && "font-hindi"
                )}>
                  {isHindi ? 'आपका स्कोर' : 'Your Score'}
                </p>
                <p className={cn(
                  "text-3xl md:text-4xl font-bold",
                  getScoreColor(feedback.overallScore)
                )}>
                  {feedback.overallScore}
                  <span className="text-lg md:text-xl text-muted-foreground">/100</span>
                </p>
              </div>
            </div>
            
            <p className={cn(
              "text-base md:text-lg font-medium text-foreground mt-3 md:mt-4",
              isHindi && "font-hindi"
            )}>
              {getScoreMessage(feedback.overallScore)}
            </p>
          </div>
        </div>

        {/* Score breakdown */}
        <div className="grid grid-cols-3 gap-2 md:gap-4 mt-4 md:mt-6 pt-4 md:pt-6 border-t border-border">
          {[
            { key: 'clarity', label: isHindi ? 'स्पष्टता' : 'Clarity', score: feedback.clarity },
            { key: 'confidence', label: isHindi ? 'आत्मविश्वास' : 'Confidence', score: feedback.confidence },
            { key: 'preparation', label: isHindi ? 'तैयारी' : 'Preparation', score: feedback.preparation },
          ].map(({ key, label, score }) => (
            <div key={key} className="text-center">
              <p className={cn(
                "text-[10px] md:text-xs text-muted-foreground mb-1 truncate",
                isHindi && "font-hindi"
              )}>
                {label}
              </p>
              <div className="relative h-1.5 md:h-2 bg-muted rounded-full overflow-hidden mb-1">
                <div 
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-bargad-leaf to-saffron transition-all duration-700"
                  style={{ width: `${score * 10}%` }}
                />
              </div>
              <p className={cn("text-base md:text-lg font-bold", getScoreColor(score * 10))}>
                {score}/10
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Wah! - What was great */}
      {feedback.wah && (
        <div className="bg-gradient-to-br from-bargad-leaf/10 to-bargad-light/10 rounded-xl md:rounded-2xl p-4 md:p-5 shadow-soft border border-bargad-leaf/30 mx-2 md:mx-0">
          <div className="flex items-start gap-3 mb-2">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-bargad-leaf/20 flex items-center justify-center flex-shrink-0">
              <Star className="h-4 w-4 md:h-5 md:w-5 text-bargad-leaf" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={cn(
                "font-bold text-bargad-leaf text-base md:text-lg",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'वाह! 🎉' : 'Wah! 🎉'}
              </h3>
              <p className={cn(
                "text-[11px] md:text-xs text-muted-foreground",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'सबसे अच्छी बात' : 'What was excellent'}
              </p>
              <p className={cn(
                "text-sm md:text-base text-foreground leading-relaxed mt-2",
                isHindi && "font-hindi"
              )}>
                {feedback.wah}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Soch - Investor perspective */}
      {feedback.soch && (
        <div className="bg-gradient-to-br from-saffron/10 to-orange-500/10 rounded-xl md:rounded-2xl p-4 md:p-5 shadow-soft border border-saffron/30 mx-2 md:mx-0">
          <div className="flex items-start gap-3 mb-2">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-saffron/20 flex items-center justify-center flex-shrink-0">
              <Brain className="h-4 w-4 md:h-5 md:w-5 text-saffron" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={cn(
                "font-bold text-saffron text-base md:text-lg",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'सोच 🤔' : 'Soch 🤔'}
              </h3>
              <p className={cn(
                "text-[11px] md:text-xs text-muted-foreground",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'निवेशक क्या सोचेगा' : "What an investor would think"}
              </p>
              <p className={cn(
                "text-sm md:text-base text-foreground leading-relaxed mt-2",
                isHindi && "font-hindi"
              )}>
                {feedback.soch}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Riyaz - Practice sentence */}
      {feedback.riyaz && (
        <div className="bg-gradient-to-br from-accent/10 to-purple-500/10 rounded-xl md:rounded-2xl p-4 md:p-5 shadow-soft border border-accent/30 mx-2 md:mx-0">
          <div className="flex items-start gap-3 mb-2">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
              <Dumbbell className="h-4 w-4 md:h-5 md:w-5 text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className={cn(
                "font-bold text-accent text-base md:text-lg",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'रियाज़ 💪' : 'Riyaz 💪'}
              </h3>
              <p className={cn(
                "text-[11px] md:text-xs text-muted-foreground",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'अभ्यास करें यह वाक्य' : 'Practice this sentence'}
              </p>
              <div className="bg-background/50 rounded-lg md:rounded-xl p-3 md:p-4 mt-2 border border-accent/20">
                <p className={cn(
                  "text-sm md:text-base text-foreground font-medium italic leading-relaxed",
                  isHindi && "font-hindi"
                )}>
                  "{feedback.riyaz}"
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Visual Feedback - Body Language, Eye Contact, Presentation */}
      {feedback.visualFeedback && (
        <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-xl md:rounded-2xl p-4 md:p-5 shadow-soft border border-blue-500/30 mx-2 md:mx-0">
          <div className="flex items-center gap-2 mb-3 md:mb-4">
            <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
              <Video className="h-4 w-4 md:h-5 md:w-5 text-blue-500" />
            </div>
            <div>
              <h3 className={cn(
                "font-bold text-blue-600 dark:text-blue-400 text-base md:text-lg",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'वीडियो विश्लेषण 🎥' : 'Video Analysis 🎥'}
              </h3>
              <p className={cn(
                "text-[11px] md:text-xs text-muted-foreground",
                isHindi && "font-hindi"
              )}>
                {isHindi ? 'आपकी presentation कैसी दिखी' : 'How your presentation looked'}
              </p>
            </div>
          </div>
          
          <div className="space-y-3">
            {/* Body Language */}
            {feedback.visualFeedback.bodyLanguage && (
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="h-3 w-3 text-blue-500" />
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium text-blue-600 dark:text-blue-400",
                    isHindi && "font-hindi"
                  )}>
                    {isHindi ? 'Body Language' : 'Body Language'}
                  </p>
                  <p className={cn(
                    "text-sm text-foreground leading-relaxed",
                    isHindi && "font-hindi"
                  )}>
                    {feedback.visualFeedback.bodyLanguage}
                  </p>
                </div>
              </div>
            )}
            
            {/* Eye Contact */}
            {feedback.visualFeedback.eyeContact && (
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Eye className="h-3 w-3 text-blue-500" />
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium text-blue-600 dark:text-blue-400",
                    isHindi && "font-hindi"
                  )}>
                    {isHindi ? 'Eye Contact' : 'Eye Contact'}
                  </p>
                  <p className={cn(
                    "text-sm text-foreground leading-relaxed",
                    isHindi && "font-hindi"
                  )}>
                    {feedback.visualFeedback.eyeContact}
                  </p>
                </div>
              </div>
            )}
            
            {/* Presentation */}
            {feedback.visualFeedback.presentation && (
              <div className="flex items-start gap-2">
                <div className="w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Video className="h-3 w-3 text-blue-500" />
                </div>
                <div>
                  <p className={cn(
                    "text-xs font-medium text-blue-600 dark:text-blue-400",
                    isHindi && "font-hindi"
                  )}>
                    {isHindi ? 'Presentation' : 'Presentation'}
                  </p>
                  <p className={cn(
                    "text-sm text-foreground leading-relaxed",
                    isHindi && "font-hindi"
                  )}>
                    {feedback.visualFeedback.presentation}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-card rounded-xl md:rounded-2xl p-4 md:p-5 shadow-soft border border-bargad-leaf/20 mx-2 md:mx-0">
        <div className="flex items-center gap-2 mb-3 md:mb-4">
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-bargad-leaf/10 flex items-center justify-center">
            <Sparkles className="h-3.5 w-3.5 md:h-4 md:w-4 text-bargad-leaf" />
          </div>
          <h3 className={cn(
            "font-semibold text-foreground text-sm md:text-base",
            isHindi && "font-hindi"
          )}>
            {isHindi ? 'आपकी ताकतें' : 'Your Strengths'}
          </h3>
        </div>
        <ul className="space-y-2">
          {feedback.strengths.map((strength, index) => (
            <li key={index} className="flex items-start gap-2">
              <CheckCircle className="h-4 w-4 text-bargad-leaf mt-0.5 flex-shrink-0" />
              <span className={cn(
                "text-sm text-foreground",
                isHindi && "font-hindi"
              )}>
                {strength}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Areas for improvement */}
      <div className="bg-card rounded-xl md:rounded-2xl p-4 md:p-5 shadow-soft border border-saffron/20 mx-2 md:mx-0">
        <div className="flex items-center gap-2 mb-3 md:mb-4">
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-saffron/10 flex items-center justify-center">
            <TrendingUp className="h-3.5 w-3.5 md:h-4 md:w-4 text-saffron" />
          </div>
          <h3 className={cn(
            "font-semibold text-foreground text-sm md:text-base",
            isHindi && "font-hindi"
          )}>
            {isHindi ? 'सुधार के क्षेत्र' : 'Areas for Improvement'}
          </h3>
        </div>
        <ul className="space-y-2">
          {feedback.improvements.map((improvement, index) => (
            <li key={index} className="flex items-start gap-2">
              <ArrowRight className="h-4 w-4 text-saffron mt-0.5 flex-shrink-0" />
              <span className={cn(
                "text-sm text-foreground",
                isHindi && "font-hindi"
              )}>
                {improvement}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Investor tip */}
      <div className="bg-accent/10 rounded-xl md:rounded-2xl p-4 md:p-5 border border-accent/20 mx-2 md:mx-0">
        <div className="flex items-center gap-2 mb-2 md:mb-3">
          <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-accent/20 flex items-center justify-center">
            <Lightbulb className="h-3.5 w-3.5 md:h-4 md:w-4 text-accent" />
          </div>
          <h3 className={cn(
            "font-semibold text-foreground text-sm md:text-base",
            isHindi && "font-hindi"
          )}>
            {isHindi ? 'निवेशक की सलाह' : 'Investor Tip'}
          </h3>
        </div>
        <p className={cn(
          "text-sm text-foreground leading-relaxed",
          isHindi && "font-hindi"
        )}>
          {feedback.investorTip}
        </p>
      </div>

      {/* Action buttons - sticky on mobile */}
      <div className="sticky bottom-0 left-0 right-0 bg-background/95 backdrop-blur-sm pt-3 pb-4 md:pb-0 md:pt-4 -mx-2 px-4 md:mx-0 md:px-0 md:relative md:bg-transparent border-t border-border/50 md:border-0">
        <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
          {canTryAgain && (
            <Button
              onClick={onTryAgain}
              variant="outline"
              size="lg"
              className="flex-1 gap-2 min-h-[48px] md:min-h-[44px]"
            >
              <RotateCcw className="h-5 w-5" />
              <span className={isHindi ? "font-hindi" : ""}>
                {isHindi ? 'फिर से कोशिश करें' : 'Try Again'}
              </span>
            </Button>
          )}
          <Button
            onClick={onNext}
            variant="hero"
            size="lg"
            className="flex-1 gap-2 min-h-[52px] md:min-h-[44px]"
          >
            <span className={isHindi ? "font-hindi" : ""}>
              {isLastModule 
                ? (isHindi ? 'रिपोर्ट देखें' : 'View Report')
                : (isHindi ? 'अगला मॉड्यूल' : 'Next Module')
              }
            </span>
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackDisplay;
