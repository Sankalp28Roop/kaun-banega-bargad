import React, { useState, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Upload, Video, X, Play, Pause, Check, Loader2 } from 'lucide-react';

interface VideoUploaderProps {
  onSubmit: (videoBlob: Blob) => void;
  maxSizeMB?: number;
  attempt: number;
  maxAttempts: number;
}

const VideoUploader: React.FC<VideoUploaderProps> = ({
  onSubmit,
  maxSizeMB = 100,
  attempt,
  maxAttempts,
}) => {
  const { isHindi } = useLanguage();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileSelect = (file: File) => {
    // Validate file type
    if (!file.type.startsWith('video/')) {
      alert(isHindi ? 'कृपया एक वीडियो फ़ाइल चुनें' : 'Please select a video file');
      return;
    }

    // Validate file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(isHindi 
        ? `फ़ाइल का आकार ${maxSizeMB}MB से कम होना चाहिए` 
        : `File size must be less than ${maxSizeMB}MB`
      );
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleRemove = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  const togglePlayback = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) return;
    
    setIsSubmitting(true);
    try {
      // Convert File to Blob
      const blob = new Blob([selectedFile], { type: selectedFile.type });
      await onSubmit(blob);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      {/* Attempt indicator */}
      <div className="flex items-center justify-between px-2">
        <span className={cn("text-sm text-muted-foreground", isHindi && "font-hindi")}>
          {isHindi ? 'प्रयास' : 'Attempt'} {attempt}/{maxAttempts}
        </span>
        <span className="text-sm text-muted-foreground">
          {isHindi ? 'अधिकतम' : 'Max'}: {maxSizeMB}MB
        </span>
      </div>

      {!selectedFile ? (
        /* Upload Area */
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "relative aspect-video rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer",
            dragActive 
              ? "border-primary bg-primary/5" 
              : "border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/50"
          )}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            onChange={handleInputChange}
            className="hidden"
          />
          
          <div className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center mb-4",
            dragActive ? "bg-primary/20" : "bg-muted"
          )}>
            <Upload className={cn(
              "h-8 w-8",
              dragActive ? "text-primary" : "text-muted-foreground"
            )} />
          </div>
          
          <p className={cn(
            "text-lg font-medium text-foreground mb-2",
            isHindi && "font-hindi"
          )}>
            {isHindi ? 'वीडियो अपलोड करें' : 'Upload Video'}
          </p>
          
          <p className={cn(
            "text-sm text-muted-foreground text-center px-4",
            isHindi && "font-hindi"
          )}>
            {isHindi 
              ? 'खींचकर छोड़ें या क्लिक करके चुनें'
              : 'Drag & drop or click to select'
            }
          </p>
          
          <p className={cn(
            "text-xs text-muted-foreground mt-2",
            isHindi && "font-hindi"
          )}>
            MP4, MOV, WebM ({isHindi ? 'अधिकतम' : 'max'} {maxSizeMB}MB)
          </p>
        </div>
      ) : (
        /* Preview Area */
        <div className="space-y-4">
          <div className="relative aspect-video bg-foreground/5 rounded-2xl overflow-hidden shadow-elevated">
            <video
              ref={videoRef}
              src={previewUrl || undefined}
              playsInline
              onEnded={() => setIsPlaying(false)}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Playback overlay */}
            {!isPlaying && (
              <button
                onClick={togglePlayback}
                className="absolute inset-0 flex items-center justify-center bg-foreground/20 transition-opacity hover:bg-foreground/30"
              >
                <div className="w-16 h-16 rounded-full bg-primary-foreground/90 flex items-center justify-center shadow-elevated">
                  <Play className="h-8 w-8 text-primary ml-1" />
                </div>
              </button>
            )}

            {/* File info badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 bg-foreground/80 text-primary-foreground px-3 py-1.5 rounded-full">
              <Video className="h-4 w-4" />
              <span className="text-sm font-medium">
                {selectedFile.name.length > 20 
                  ? selectedFile.name.substring(0, 20) + '...' 
                  : selectedFile.name
                }
              </span>
              <span className="text-xs opacity-75">
                ({formatFileSize(selectedFile.size)})
              </span>
            </div>

            {/* Remove button */}
            <button
              onClick={handleRemove}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-destructive flex items-center justify-center text-destructive-foreground hover:bg-destructive/90 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3">
            <Button
              onClick={togglePlayback}
              variant="outline"
              size="lg"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
            </Button>
            
            <Button
              onClick={handleRemove}
              variant="secondary"
              size="lg"
              className="gap-2"
            >
              <X className="h-5 w-5" />
              <span className={isHindi ? "font-hindi" : ""}>
                {isHindi ? 'हटाएं' : 'Remove'}
              </span>
            </Button>
            
            <Button
              onClick={handleSubmit}
              variant="success"
              size="lg"
              className="gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Check className="h-5 w-5" />
              )}
              <span className={isHindi ? "font-hindi" : ""}>
                {isHindi ? 'जमा करें' : 'Submit'}
              </span>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoUploader;
