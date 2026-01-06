import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface FeedbackData {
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

interface UseAIFeedbackOptions {
  moduleName: string;
  moduleType: 'foundation' | 'clubbed';
  clusterTopics?: string[];
  language: 'en' | 'hi';
}

interface AIResponse {
  error?: string;
  [key: string]: unknown;
}

// Define retry configuration
const RETRY_CONFIG = {
  maxRetries: 3,
  baseDelay: 2000, // 2 seconds
  maxDelay: 10000, // 10 seconds
  backoffMultiplier: 2,
};

export const useAIFeedback = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const { toast } = useToast();

  // Calculate delay with exponential backoff
  const calculateDelay = (attempt: number): number => {
    const delay = RETRY_CONFIG.baseDelay * Math.pow(RETRY_CONFIG.backoffMultiplier, attempt - 1);
    return Math.min(delay, RETRY_CONFIG.maxDelay);
  };

  // Check if error is retryable
  const isRetryableError = (error: { message?: string; code?: string | number; status?: string | number }): boolean => {
    // Retry on network errors, timeout errors, or server errors (5xx)
    const errorMessage = error?.message?.toLowerCase() || '';
    const errorCode = error?.code || error?.status || '';
    
    return (
      typeof errorCode === 'number' && errorCode >= 500 || // Server errors
      errorCode === 429 || // Rate limit
      errorMessage.includes('network') ||
      errorMessage.includes('timeout') ||
      errorMessage.includes('fetch') ||
      errorMessage.includes('abort') ||
      errorMessage.includes('failed to fetch') ||
      errorMessage.includes('load failed')
    );
  };

  // Convert video blob to base64
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        // Remove the data URL prefix (e.g., "data:video/webm;base64,")
        const base64Data = base64.split(',')[1];
        resolve(base64Data);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const analyzePitch = async (
    videoBlob: Blob,
    options: UseAIFeedbackOptions
  ): Promise<FeedbackData | null> => {
    setIsAnalyzing(true);
    setIsTranscribing(true);

    let lastError: unknown = null;

    // Retry loop
    for (let attempt = 0; attempt <= RETRY_CONFIG.maxRetries; attempt++) {
      try {
        console.log(`Starting AI video analysis... Attempt: ${attempt + 1}`, {
          videoSize: videoBlob.size,
          videoType: videoBlob.type
        });
        
        // Show initial upload toast only on first attempt
        if (attempt === 0) {
          toast({
            title: options.language === 'hi' ? 'वीडियो अपलोड हो रहा है...' : 'Uploading video...',
            description: options.language === 'hi' 
              ? 'AI आपकी पूरी वीडियो का विश्लेषण करेगा।' 
              : 'AI will analyze your complete video.',
          });
        } else {
          // Show retry notification
          toast({
            title: options.language === 'hi' ? `पुन: प्रयास कर रहा है... (${attempt}/${RETRY_CONFIG.maxRetries})` : `Retrying... (${attempt}/${RETRY_CONFIG.maxRetries})`,
            description: options.language === 'hi' 
              ? 'AI विश्लेषण विफल हुआ, पुन: प्रयास कर रहा है।' 
              : 'AI analysis failed, retrying.',
          });
        }

        // Convert video to base64 for direct AI analysis
        const videoBase64 = await blobToBase64(videoBlob);
        const mimeType = videoBlob.type || 'video/webm';
        
        console.log('Video converted to base64, size:', videoBase64.length);
        setIsTranscribing(false);

        toast({
          title: options.language === 'hi' ? 'AI विश्लेषण हो रहा है...' : 'AI Analyzing...',
          description: options.language === 'hi' 
            ? 'AI आपकी पिच का वीडियो, ऑडियो और बॉडी लैंग्वेज का मूल्यांकन कर रहा है।' 
            : 'AI is evaluating your video, audio, and body language.',
        });

        // Send video directly to AI for complete analysis
        const { data, error } = await supabase.functions.invoke('analyze-pitch', {
          body: {
            videoBase64,
            mimeType,
            moduleType: options.moduleType,
            moduleName: options.moduleName,
            clusterTopics: options.clusterTopics,
            language: options.language,
          },
        });

        if (error) {
          console.error(`Error from analyze-pitch - Attempt ${attempt + 1}:`, error);
          
          // Handle specific error codes immediately without retry
          if (error.message?.includes('402') || error.message?.includes('Payment required') || error.message?.includes('credits')) {
            toast({
              title: options.language === 'hi' ? 'AI क्रेडिट समाप्त' : 'AI Credits Exhausted',
              description: options.language === 'hi' 
                ? 'AI विश्लेषण के लिए क्रेडिट समाप्त हो गए हैं। कृपया व्यवस्थापक से संपर्क करें।' 
                : 'AI analysis credits have been exhausted. Please contact the administrator.',
              variant: 'destructive',
            });
            setIsAnalyzing(false);
            setIsTranscribing(false);
            return null;
          }
          
          if (error.message?.includes('429') && attempt >= RETRY_CONFIG.maxRetries) {
            // If it's a rate limit error and we've exhausted retries
            toast({
              title: options.language === 'hi' ? 'कृपया प्रतीक्षा करें' : 'Please wait',
              description: options.language === 'hi' 
                ? 'बहुत सारे अनुरोध। कृपया थोड़ी देर बाद प्रयास करें।' 
                : 'Too many requests. Please try again in a moment.',
              variant: 'destructive',
            });
            setIsAnalyzing(false);
            setIsTranscribing(false);
            return null;
          }

          // If this is the last attempt or the error is not retryable, throw the error
          if (attempt === RETRY_CONFIG.maxRetries || !isRetryableError(error)) {
            throw error;
          }

          // Wait before retrying
          const delay = calculateDelay(attempt + 1);
          console.log(`Waiting ${delay}ms before retry ${attempt + 2}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue; // Retry the loop
        }

        if (data?.error) {
          // Check if the data contains an error field
          const dataError = data.error;
          console.error(`Error from analyze-pitch data - Attempt ${attempt + 1}:`, dataError);
          
          // If this is the last attempt or the error is not retryable, throw the error
          if (attempt === RETRY_CONFIG.maxRetries || !isRetryableError({ message: dataError })) {
            throw new Error(dataError);
          }

          // Wait before retrying
          const delay = calculateDelay(attempt + 1);
          console.log(`Waiting ${delay}ms before retry ${attempt + 2}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue; // Retry the loop
        }

        console.log('AI feedback received:', data);
        
        toast({
          title: options.language === 'hi' ? 'विश्लेषण पूर्ण!' : 'Analysis Complete!',
          description: options.language === 'hi' 
            ? 'AI ने आपकी पिच का पूर्ण वीडियो विश्लेषण कर दिया है।' 
            : 'AI has completed full video analysis of your pitch.',
        });
        
        setIsAnalyzing(false);
        setIsTranscribing(false);
        return data as FeedbackData;

      } catch (error: unknown) {
        lastError = error;
        console.error(`Attempt ${attempt + 1} failed:`, error);
        
        // If this is the last attempt, break the loop to handle the error
        if (attempt === RETRY_CONFIG.maxRetries) {
          break;
        }

        // Wait before retrying
        const delay = calculateDelay(attempt + 1);
        console.log(`Waiting ${delay}ms before retry ${attempt + 2}`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    // If we've exhausted all retries, show the final error
    console.error('Failed to analyze pitch after all retries:', lastError);
    toast({
      title: options.language === 'hi' ? 'विश्लेषण विफल' : 'Analysis failed',
      description: options.language === 'hi' 
        ? 'AI विश्लेषण कई बार प्रयास के बाद भी विफल रहा। कृपया बाद में पुनः प्रयास करें।' 
        : 'AI analysis failed after multiple attempts. Please try again later.',
      variant: 'destructive',
    });
    
    setIsAnalyzing(false);
    setIsTranscribing(false);
    return null;
  };

  return { analyzePitch, isAnalyzing, isTranscribing };
};