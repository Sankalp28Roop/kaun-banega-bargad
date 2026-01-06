import React, { useState, useRef, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Video, Square, RotateCcw, Send, Play, Pause } from 'lucide-react';

interface VideoRecorderProps {
  onSubmit: (videoBlob: Blob) => void;
  maxDuration?: number; // in seconds
  attempt: number;
  maxAttempts: number;
}

const VideoRecorder: React.FC<VideoRecorderProps> = ({
  onSubmit,
  maxDuration = 180,
  attempt,
  maxAttempts,
}) => {
  const { t, isHindi } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [timer, setTimer] = useState(0);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Check if mobile device
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // Advanced video compression using canvas
  const compressVideo = useCallback(async (videoBlob: Blob): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      setIsCompressing(true);
      
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        setIsCompressing(false);
        reject(new Error('Could not get canvas context'));
        return;
      }

      video.src = URL.createObjectURL(videoBlob);
      
      video.onloadedmetadata = () => {
        // Set canvas dimensions to significantly reduce quality
        const maxWidth = isMobile ? 480 : 640; // Much smaller dimensions
        const maxHeight = isMobile ? 640 : 480;
        let width = video.videoWidth;
        let height = video.videoHeight;
        
        // Scale down significantly while maintaining aspect ratio
        if (width > maxWidth || height > maxHeight) {
          const aspectRatio = width / height;
          if (width > maxWidth) {
            width = maxWidth;
            height = width / aspectRatio;
          }
          if (height > maxHeight) {
            height = maxHeight;
            width = height * aspectRatio;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Process video frame by frame for compression
        const chunks: Blob[] = [];
        let frameCount = 0;
        const fps = 10; // Reduce FPS from 30 to 10 for smaller files
        const totalFrames = Math.floor(video.duration * fps);
        
        // Create offscreen canvas for processing
        const processFrame = () => {
          if (frameCount >= totalFrames || video.ended || video.paused) {
            // Combine all processed frames into a final blob
            const finalBlob = new Blob(chunks, { type: 'video/webm' });
            setIsCompressing(false);
            URL.revokeObjectURL(video.src);
            resolve(finalBlob);
            return;
          }
          
          // Draw current frame to canvas
          ctx.drawImage(video, 0, 0, width, height);
          
          // Convert to compressed image
          canvas.toBlob(
            (frameBlob) => {
              if (frameBlob) {
                chunks.push(frameBlob);
              }
              
              // Move to next frame based on target FPS
              video.currentTime = (frameCount + 1) * (1 / fps);
              frameCount++;
              
              // Process next frame
              setTimeout(processFrame, 0);
            },
            'image/webp',
            0.5 // 50% quality for more compression
          );
        };
        
        video.currentTime = 0;
        processFrame();
      };
      
      video.onerror = (error) => {
        setIsCompressing(false);
        reject(error);
      };
    });
  }, [isMobile]);

  const startCamera = useCallback(async () => {
    try {
      // Use very low resolution constraints to reduce data from the start
      const videoConstraints = isMobile
        ? { 
            facingMode: 'user',
            width: { ideal: 480, max: 640 },  // Much lower resolution
            height: { ideal: 640, max: 800 },
            aspectRatio: { ideal: 9/16 }
          }
        : { 
            facingMode: 'user',
            width: { ideal: 640, max: 800 },  // Lower resolution
            height: { ideal: 480, max: 600 },
            aspectRatio: { ideal: 16/9 }
          };

      const stream = await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          // Lower audio bitrate
          sampleRate: 22050, // Reduced from standard 44100
          channelCount: 1,   // Mono instead of stereo
        },
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
    } catch (err) {
      console.error('Error accessing camera:', err);
      // Fallback with minimal constraints if ideal fails
      try {
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true,
        });
        streamRef.current = fallbackStream;
        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream;
        }
        setHasPermission(true);
      } catch (fallbackErr) {
        console.error('Fallback camera error:', fallbackErr);
        setHasPermission(false);
      }
    }
  }, [isMobile]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  }, [isRecording]);

  const startRecording = useCallback(async () => {
    if (!streamRef.current) {
      await startCamera();
    }
    
    if (!streamRef.current) return;

    chunksRef.current = [];
    // Use very aggressive compression settings
    const mediaRecorder = new MediaRecorder(streamRef.current, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 100000, // Very low bitrate: 100 kbps
      audioBitsPerSecond: 32000,  // Very low audio bitrate: 32 kbps
    });
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunksRef.current.push(e.data);
      }
    };

    mediaRecorder.onstop = async () => {
      try {
        // Create the initial compressed blob from recorded chunks
        const initialBlob = new Blob(chunksRef.current, { type: 'video/webm' });
        
        // Apply additional compression if the blob is still too large
        if (initialBlob.size > 500000) { // If larger than 0.5MB
          const compressedBlob = await compressVideo(initialBlob);
          setRecordedBlob(compressedBlob);
          if (previewRef.current) {
            previewRef.current.src = URL.createObjectURL(compressedBlob);
          }
        } else {
          setRecordedBlob(initialBlob);
          if (previewRef.current) {
            previewRef.current.src = URL.createObjectURL(initialBlob);
          }
        }
      } catch (error) {
        console.error('Error processing video:', error);
        // Fallback to original blob if processing fails
        const originalBlob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(originalBlob);
        if (previewRef.current) {
          previewRef.current.src = URL.createObjectURL(originalBlob);
        }
      }
    };

    mediaRecorderRef.current = mediaRecorder;
    mediaRecorder.start();
    setIsRecording(true);
    setTimer(0);

    timerRef.current = window.setInterval(() => {
      setTimer((prev) => {
        if (prev >= maxDuration - 1) {
          stopRecording();
          return prev;
        }
        return prev + 1;
      });
    }, 1000);
  }, [maxDuration, startCamera, stopRecording, compressVideo]);

  const handleReRecord = () => {
    setRecordedBlob(null);
    setTimer(0);
    if (previewRef.current) {
      previewRef.current.src = '';
    }
  };

  const handleSubmit = async () => {
    if (recordedBlob) {
      // Submit the video blob
      onSubmit(recordedBlob);
      stopCamera();
    }
  };

  const togglePlayback = () => {
    if (previewRef.current) {
      if (isPlaying) {
        previewRef.current.pause();
      } else {
        previewRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  React.useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [startCamera, stopCamera]);

  if (hasPermission === false) {
    return (
      <div className="bg-muted rounded-2xl p-8 text-center">
        <Video className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <p className={cn("text-lg font-medium mb-2", isHindi && "font-hindi")}>
          {isHindi ? 'कैमरा एक्सेस की अनुमति दें' : 'Please allow camera access'}
        </p>
        <p className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
          {isHindi 
            ? 'वीडियो रिकॉर्ड करने के लिए कैमरा और माइक्रोफोन की अनुमति आवश्यक है'
            : 'Camera and microphone permission is required to record video'
          }
        </p>
        <Button onClick={startCamera} className="mt-4">
          {isHindi ? 'पुनः प्रयास करें' : 'Try Again'}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Attempt indicator */}
      <div className="flex items-center justify-between px-1">
        <span className={cn("text-xs md:text-sm text-muted-foreground", isHindi && "font-hindi")}>
          {t('module.attempt')} {attempt}/{maxAttempts}
        </span>
        <span className={cn(
          "text-xs md:text-sm font-mono px-2 py-1 rounded-full",
          timer > maxDuration - 30 ? "text-destructive bg-destructive/10" : "text-muted-foreground bg-muted"
        )}>
          {formatTime(timer)} / {formatTime(maxDuration)}
        </span>
      </div>

      {/* Video display - portrait on mobile, landscape on desktop */}
      <div className="relative aspect-[9/16] md:aspect-video bg-foreground/5 rounded-xl md:rounded-2xl overflow-hidden shadow-elevated -mx-2 md:mx-0">
      {/* Live camera feed */}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={cn(
            "absolute inset-0 w-full h-full object-contain bg-black",
            recordedBlob && "hidden"
          )}
        />
        
        {/* Recorded video preview */}
        <video
          ref={previewRef}
          playsInline
          onEnded={() => setIsPlaying(false)}
          className={cn(
            "absolute inset-0 w-full h-full object-contain bg-black",
            !recordedBlob && "hidden"
          )}
        />

        {/* Recording indicator */}
        {isRecording && (
          <div className="absolute top-4 left-4 flex items-center gap-2 bg-destructive/90 text-destructive-foreground px-3 py-1.5 rounded-full">
            <span className="w-2 h-2 bg-destructive-foreground rounded-full animate-pulse" />
            <span className="text-sm font-medium">
              {isHindi ? 'रिकॉर्डिंग...' : 'Recording...'}
            </span>
          </div>
        )}

        {/* Playback overlay */}
        {recordedBlob && !isPlaying && (
          <button
            onClick={togglePlayback}
            className="absolute inset-0 flex items-center justify-center bg-foreground/20 transition-opacity hover:bg-foreground/30"
          >
            <div className="w-16 h-16 rounded-full bg-primary-foreground/90 flex items-center justify-center shadow-elevated">
              <Play className="h-8 w-8 text-primary ml-1" />
            </div>
          </button>
        )}
        
        {/* Compression indicator */}
        {isCompressing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70">
            <div className="text-white text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
              <p className="text-sm">{isHindi ? 'वीडियो कंप्रेस किया जा रहा है...' : 'Compressing video...'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls - mobile optimized with larger touch targets */}
      <div className="flex flex-col items-center gap-3 pt-2">
        {!recordedBlob ? (
          <>
            {!isRecording ? (
              <Button
                onClick={startRecording}
                variant="hero"
                size="lg"
                className="gap-2 w-full md:w-auto min-h-[52px] text-base"
              >
                <Video className="h-5 w-5" />
                <span className={isHindi ? "font-hindi" : ""}>
                  {t('module.startRecording')}
                </span>
              </Button>
            ) : (
              <Button
                onClick={stopRecording}
                variant="record"
                size="lg"
                className="gap-2 w-full md:w-auto min-h-[52px] text-base animate-pulse"
              >
                <Square className="h-5 w-5" />
                <span className={isHindi ? "font-hindi" : ""}>
                  {t('module.stopRecording')}
                </span>
              </Button>
            )}
          </>
        ) : (
          <div className="flex flex-col md:flex-row items-center gap-3 w-full">
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button
                onClick={togglePlayback}
                variant="outline"
                size="lg"
                className="flex-1 md:flex-none min-h-[48px]"
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
              
              <Button
                onClick={handleReRecord}
                variant="secondary"
                size="lg"
                className="gap-2 flex-1 md:flex-none min-h-[48px]"
              >
                <RotateCcw className="h-5 w-5" />
                <span className={cn("hidden sm:inline", isHindi && "font-hindi")}>
                  {t('module.reRecord')}
                </span>
              </Button>
            </div>
            
            <Button
              onClick={handleSubmit}
              variant="success"
              size="lg"
              className="gap-2 w-full md:w-auto min-h-[52px] text-base"
              disabled={isCompressing}
            >
              <Send className="h-5 w-5" />
              <span className={isHindi ? "font-hindi" : ""}>
                {isCompressing ? (isHindi ? 'कंप्रेस हो रहा है...' : 'Compressing...') : t('module.submit')}
              </span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoRecorder;