/**
 * Simplified Audio Extraction Utility
 * Uses Web Audio API and HTML5 video element for reliable browser-based audio extraction
 */

/**
 * Extracts audio from video file using Web Audio API
 * This is more reliable in browser environments than FFmpeg WebAssembly
 */
export const extractAudioFromVideo = async (videoFile: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    
    video.onloadedmetadata = () => {
      try {
        // Create audio context
        const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const audioContext = new AudioContextClass();
        
        // Create media element source
        const source = audioContext.createMediaElementSource(video);
        const destination = audioContext.createMediaStreamDestination();
        
        // Connect source to destination
        source.connect(destination);
        
        // Create media recorder to capture audio
        const mediaRecorder = new MediaRecorder(destination.stream, {
          mimeType: 'audio/webm;codecs=opus'
        });
        
        const chunks: Blob[] = [];
        
        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            chunks.push(event.data);
          }
        };
        
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          // Clean up
          URL.revokeObjectURL(video.src);
          video.remove();
          audioContext.close();
          resolve(audioBlob);
        };
        
        mediaRecorder.onerror = (error) => {
          console.error('MediaRecorder error:', error);
          reject(new Error('Failed to record audio from video'));
        };
        
        // Set up video event handlers
        video.onended = () => {
          mediaRecorder.stop();
        };
        
        video.onerror = () => {
          reject(new Error('Failed to load video for audio extraction'));
        };
        
        // Start recording and play video (muted to avoid feedback)
        video.muted = true;
        mediaRecorder.start(100); // Collect data every 100ms
        video.play();
        
      } catch (error) {
        console.error('Audio extraction setup failed:', error);
        reject(new Error(`Audio extraction failed: ${error}`));
      }
    };
    
    video.onerror = (error) => {
      console.error('Video loading failed:', error);
      reject(new Error('Failed to load video file'));
    };
    
    // Load the video file
    video.src = URL.createObjectURL(videoFile);
    video.preload = 'metadata';
    video.load();
  });
};

/**
 * Alternative: Extract audio using OfflineAudioContext for better control
 */
export const extractAudioWithOfflineContext = async (videoFile: File): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    
    video.onloadedmetadata = async () => {
      try {
        const duration = video.duration;
        const sampleRate = 16000; // Optimal for speech recognition
        
        // Create offline audio context
        const offlineAudioContext = new OfflineAudioContext(
          1, // mono channel
          sampleRate * duration, // length in samples
          sampleRate // sample rate
        );
      
        
        // Start playback and render
        video.currentTime = 0;
        video.play();
        
        const audioBuffer = await offlineAudioContext.startRendering();
        
        // Convert AudioBuffer to WAV Blob
        const wavBlob = audioBufferToWav(audioBuffer);
        
        // Clean up
        URL.revokeObjectURL(video.src);
        video.remove();
        
        resolve(wavBlob);
        
      } catch (error) {
        console.error('Offline audio context extraction failed:', error);
        reject(new Error(`Audio extraction failed: ${error}`));
      }
    };
    
    video.onerror = () => {
      reject(new Error('Failed to load video for audio extraction'));
    };
    
    video.src = URL.createObjectURL(videoFile);
    video.preload = 'metadata';
    video.load();
  });
};

/**
 * Converts AudioBuffer to WAV Blob
 */
function audioBufferToWav(audioBuffer: AudioBuffer): Blob {
  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;
  
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;
  
  const buffer = audioBuffer.getChannelData(0);
  const length = buffer.length;
  const arrayBuffer = new ArrayBuffer(44 + length * bytesPerSample);
  const view = new DataView(arrayBuffer);
  
  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * bytesPerSample, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(36, 'data');
  view.setUint32(40, length * bytesPerSample, true);
  
  // Convert float32 to int16
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const sample = Math.max(-1, Math.min(1, buffer[i]));
    view.setInt16(offset, sample * 0x7FFF, true);
    offset += 2;
  }
  
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

/**
 * Validates if the browser supports the required audio APIs
 */
export const isAudioExtractionSupported = (): boolean => {
  return !!(
    window.AudioContext || 
    (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  ) && 
  !!window.MediaRecorder &&
  !!window.URL.createObjectURL;
};
