import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera as CameraIcon, RotateCcw } from 'lucide-react';

interface CameraProps {
  onCapture: (base64Image: string) => void;
  label?: string;
}

const Camera: React.FC<CameraProps> = ({ onCapture, label = "Take Photo" }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startCamera = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsStreaming(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Unable to access camera. Please allow permissions.");
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsStreaming(false);
    }
  };

  // Start camera on mount, stop on unmount
  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const handleCapture = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        // Flip horizontally to match the mirror view
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64
        // Compressing slightly to jpeg 0.8 to save space/bandwidth
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(dataUrl);
      }
    }
  }, [onCapture]);

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto space-y-4">
      <div className="relative w-full aspect-[4/3] bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
        {!isStreaming && !error && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-400">
            Initializing Camera...
          </div>
        )}
        {error && (
           <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400 p-4 text-center">
             <p>{error}</p>
             <button onClick={startCamera} className="mt-4 px-4 py-2 bg-slate-800 rounded hover:bg-slate-700">Retry</button>
           </div>
        )}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 transition-opacity duration-500 ${isStreaming ? 'opacity-100' : 'opacity-0'}`}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="flex space-x-4">
        <button
          onClick={handleCapture}
          disabled={!isStreaming}
          className="flex items-center px-8 py-4 bg-brand-600 hover:bg-brand-500 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-full font-bold shadow-lg transition-all transform hover:scale-105 active:scale-95"
        >
          <CameraIcon className="w-6 h-6 mr-2" />
          {label}
        </button>
      </div>
    </div>
  );
};

export default Camera;
