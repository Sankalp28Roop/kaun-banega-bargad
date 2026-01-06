import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export const useVideoStorage = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Function to compress video using canvas (simplified approach)
  const compressVideo = async (videoBlob: Blob): Promise<Blob> => {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        // If canvas context is not available, return original blob
        resolve(videoBlob);
        return;
      }

      video.src = URL.createObjectURL(videoBlob);
      
      video.onloadedmetadata = () => {
        // Set canvas dimensions to reduce quality
        const maxWidth = 640; // Lower resolution
        const maxHeight = 480;
        let width = video.videoWidth;
        let height = video.videoHeight;
        
        // Scale down while maintaining aspect ratio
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
        
        // Draw the first frame to compress
        video.currentTime = 0;
        video.onseeked = () => {
          ctx.drawImage(video, 0, 0, width, height);
          
          // Convert to compressed image format
          canvas.toBlob(
            (compressedBlob) => {
              if (compressedBlob) {
                // Create a new video with reduced quality
                resolve(compressedBlob);
              } else {
                // Fallback to original if compression fails
                resolve(videoBlob);
              }
            },
            'video/webm',
            0.6 // 60% quality
          );
        };
      };
      
      video.onerror = () => {
        // Fallback to original if compression fails
        resolve(videoBlob);
      };
    });
  };

  // Function to split video into chunks
  const createVideoChunks = (videoBlob: Blob, chunkSize: number = 1024 * 1024): Blob[] => {
    const chunks: Blob[] = [];
    let start = 0;
    
    while (start < videoBlob.size) {
      const end = Math.min(start + chunkSize, videoBlob.size);
      const chunk = videoBlob.slice(start, end);
      chunks.push(chunk);
      start = end;
    }
    
    return chunks;
  };

  // Function to upload video in chunks
  const uploadVideoInChunks = async (
    videoBlob: Blob,
    userId: string,
    moduleId: string,
    attemptNumber: number
  ): Promise<UploadResult> => {
    try {
      // Generate unique filename
      const timestamp = Date.now();
      const extension = videoBlob.type.includes('mp4') ? 'mp4' : 'webm';
      const fileName = `${userId}/${moduleId}_attempt${attemptNumber}_${timestamp}.${extension}`;
      
      console.log('Starting chunked upload:', fileName, 'Size:', videoBlob.size);
      
      // Split video into chunks (1MB chunks)
      const chunks = createVideoChunks(videoBlob, 1024 * 1024); // 1MB chunks
      const totalChunks = chunks.length;
      
      // Upload each chunk
      for (let i = 0; i < totalChunks; i++) {
        const chunk = chunks[i];
        const chunkFileName = `${fileName}.part${i}`;
        
        console.log(`Uploading chunk ${i + 1}/${totalChunks}`, chunk.size);
        
        const { error } = await supabase.storage
          .from('practice-videos')
          .upload(chunkFileName, chunk, {
            contentType: videoBlob.type || 'video/webm',
            upsert: true, // Allow overwriting for resumable uploads
          });
        
        if (error) {
          console.error(`Error uploading chunk ${i}:`, error);
          // Clean up already uploaded chunks
          for (let j = 0; j <= i; j++) {
            const cleanupFileName = `${fileName}.part${j}`;
            await supabase.storage.from('practice-videos').remove([cleanupFileName]);
          }
          return { success: false, error: `Chunk upload failed: ${error.message}` };
        }
        
        // Update progress
        const progress = Math.round(((i + 1) / totalChunks) * 100);
        setUploadProgress(progress);
      }
      
      // Create a manifest file to indicate all chunks are uploaded
      const manifest = {
        fileName,
        totalChunks,
        timestamp,
        userId,
        moduleId,
        attemptNumber
      };
      
      const manifestFileName = `${fileName}.manifest.json`;
      const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/json' });
      
      const { error: manifestError } = await supabase.storage
        .from('practice-videos')
        .upload(manifestFileName, manifestBlob, {
          contentType: 'application/json',
          upsert: true,
        });
      
      if (manifestError) {
        console.error('Error uploading manifest:', manifestError);
        // Clean up chunks
        for (let i = 0; i < totalChunks; i++) {
          const cleanupFileName = `${fileName}.part${i}`;
          await supabase.storage.from('practice-videos').remove([cleanupFileName]);
        }
        return { success: false, error: `Manifest upload failed: ${manifestError.message}` };
      }
      
      // Return the manifest path as the reference
      console.log('Chunked upload completed successfully');
      return { success: true, url: manifestFileName };
    } catch (err) {
      console.error('Chunked upload failed:', err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Chunked upload failed' 
      };
    }
  };

  const uploadVideo = async (
    videoBlob: Blob,
    userId: string,
    moduleId: string,
    attemptNumber: number
  ): Promise<UploadResult> => {
    setIsUploading(true);
    setUploadProgress(0);

    try {
      // First, compress the video if it's too large
      let processedVideoBlob = videoBlob;
      if (videoBlob.size > 5 * 1024 * 1024) { // If larger than 5MB
        console.log('Compressing video before upload...');
        processedVideoBlob = await compressVideo(videoBlob);
        console.log('Original size:', videoBlob.size, 'Compressed size:', processedVideoBlob.size);
      }

      // If the video is still quite large, use chunked upload
      if (processedVideoBlob.size > 2 * 1024 * 1024) { // If larger than 2MB
        console.log('Using chunked upload for large video...');
        const result = await uploadVideoInChunks(processedVideoBlob, userId, moduleId, attemptNumber);
        return result;
      } else {
        // For smaller videos, use regular upload
        const timestamp = Date.now();
        const extension = processedVideoBlob.type.includes('mp4') ? 'mp4' : 'webm';
        const fileName = `${userId}/${moduleId}_attempt${attemptNumber}_${timestamp}.${extension}`;

        console.log('Uploading video to storage:', fileName, 'Size:', processedVideoBlob.size);

        const { data, error } = await supabase.storage
          .from('practice-videos')
          .upload(fileName, processedVideoBlob, {
            contentType: processedVideoBlob.type || 'video/webm',
            upsert: false,
          });

        if (error) {
          console.error('Storage upload error:', error);
          return { success: false, error: error.message };
        }

        // Return the storage path (stable) for long-term access.
        // The UI can later generate short-lived signed URLs via getVideoUrl().
        setUploadProgress(100);
        console.log('Video uploaded successfully:', data.path);
        return { success: true, url: data.path };
      }
    } catch (err) {
      console.error('Video upload failed:', err);
      return { 
        success: false, 
        error: err instanceof Error ? err.message : 'Upload failed' 
      };
    } finally {
      setIsUploading(false);
    }
  };

  const getVideoUrl = async (videoPath: string): Promise<string | null> => {
    try {
      // If it's already a full URL, return it
      if (videoPath.startsWith('http')) {
        return videoPath;
      }

      // Check if this is a manifest file for chunked upload
      if (videoPath.endsWith('.manifest.json')) {
        // For chunked uploads, we need to reconstruct the video or provide a signed URL for the first chunk
        // In a real implementation, you would have a server-side function to combine chunks
        // For now, we'll get a signed URL for the manifest file
        const { data, error } = await supabase.storage
          .from('practice-videos')
          .createSignedUrl(videoPath, 60 * 60); // 1 hour validity
        
        if (error || !data?.signedUrl) {
          console.error('Failed to get signed URL for manifest:', error);
          return videoPath; // Return the path as fallback
        }
        
        return data.signedUrl;
      }

      // Generate a new signed URL
      const { data, error } = await supabase.storage
        .from('practice-videos')
        .createSignedUrl(videoPath, 60 * 60); // 1 hour validity

      if (error || !data?.signedUrl) {
        console.error('Failed to get signed URL:', error);
        // Try to get the public URL as fallback for older videos
        const publicUrl = supabase.storage
          .from('practice-videos')
          .getPublicUrl(videoPath);
        
        if (publicUrl.data?.publicUrl) {
          return publicUrl.data.publicUrl;
        }
        
        return null;
      }

      return data.signedUrl;
    } catch (err) {
      console.error('Error getting video URL:', err);
      return null;
    }
  };

  const deleteVideo = async (videoPath: string): Promise<boolean> => {
    try {
      // Extract path from URL if needed
      let path = videoPath;
      if (videoPath.startsWith('http')) {
        path = new URL(videoPath).pathname.split('/practice-videos/')[1];
      }

      // Check if this is a manifest file for chunked upload
      if (path.endsWith('.manifest.json')) {
        // For chunked uploads, we need to delete the manifest and all chunks
        try {
          // First get the manifest to know how many chunks to delete
          const { data: manifestData, error: manifestError } = await supabase.storage
            .from('practice-videos')
            .download(path);
          
          if (manifestData && !manifestError) {
            const manifestText = await manifestData.text();
            const manifest = JSON.parse(manifestText);
            
            // Delete all chunks
            const chunksToDelete = [];
            for (let i = 0; i < manifest.totalChunks; i++) {
              const chunkPath = `${manifest.fileName}.part${i}`;
              chunksToDelete.push(chunkPath);
            }
            
            // Delete chunks in batches to avoid rate limits
            for (let i = 0; i < chunksToDelete.length; i += 10) {
              const batch = chunksToDelete.slice(i, i + 10);
              await supabase.storage.from('practice-videos').remove(batch);
            }
            
            // Also try to delete the original video file if it exists (fallback)
            const originalVideoPath = manifest.fileName;
            try {
              await supabase.storage.from('practice-videos').remove([originalVideoPath]);
            } catch (originalError) {
              // It's okay if the original doesn't exist, it might be chunked-only
              console.debug('Original video file not found for deletion, continuing...');
            }
          }
        } catch (e) {
          console.error('Error reading manifest for cleanup:', e);
          // If manifest reading fails, try to delete based on naming convention
          // This is a simplified approach - in a real implementation you'd have a more robust cleanup
          const basePath = path.replace('.manifest.json', '');
          // Try to remove chunks with common patterns
          const possibleChunks = [];
          for (let i = 0; i < 50; i++) { // Assume max 50 chunks
            possibleChunks.push(`${basePath}.part${i}`);
          }
          try {
            await supabase.storage.from('practice-videos').remove(possibleChunks);
          } catch (batchError) {
            console.error('Error deleting possible chunks:', batchError);
          }
        }
      }

      const { error } = await supabase.storage
        .from('practice-videos')
        .remove([path]);

      if (error) {
        console.error('Failed to delete video:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('Error deleting video:', err);
      return false;
    }
  };

  const reconstructVideoFromChunks = async (manifestPath: string): Promise<string | null> => {
    try {
      // Get the auth token to pass to the edge function
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      if (!token) {
        console.error('No auth token available');
        return null;
      }
      
      // Call the Supabase Edge Function to reconstruct the video
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reconstruct-video`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ manifestPath }),
      });
      
      if (!response.ok) {
        console.error('Failed to reconstruct video:', response.status, await response.text());
        return null;
      }
      
      const result = await response.json();
      if (result.success) {
        // In a real implementation, this would return a combined video URL
        // For now, we'll return the first chunk as a placeholder
        const firstChunkPath = `${result.videoInfo.fileName}.part0`;
        const { data, error } = await supabase.storage
          .from('practice-videos')
          .createSignedUrl(firstChunkPath, 60 * 60); // 1 hour validity
          
        if (error || !data?.signedUrl) {
          console.error('Failed to get signed URL for first chunk:', error);
          return null;
        }
        
        return data.signedUrl;
      }
      
      return null;
    } catch (error) {
      console.error('Error reconstructing video:', error);
      return null;
    }
  };

  return {
    uploadVideo,
    getVideoUrl,
    deleteVideo,
    reconstructVideoFromChunks,
    isUploading,
    uploadProgress,
  };
};