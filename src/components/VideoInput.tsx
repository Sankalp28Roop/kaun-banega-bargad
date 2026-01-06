import React from 'react';
import VideoRecorder from './VideoRecorder';

interface VideoInputProps {
  onSubmit: (videoBlob: Blob) => void;
  maxDuration?: number;
  attempt: number;
  maxAttempts: number;
}

const VideoInput: React.FC<VideoInputProps> = ({
  onSubmit,
  maxDuration = 180,
  attempt,
  maxAttempts,
}) => {
  return (
    <VideoRecorder
      onSubmit={onSubmit}
      maxDuration={maxDuration}
      attempt={attempt}
      maxAttempts={maxAttempts}
    />
  );
};

export default VideoInput;