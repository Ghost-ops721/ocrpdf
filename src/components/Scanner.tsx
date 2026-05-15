import React, { useState, useRef } from 'react';
import { createWorker } from 'tesseract.js';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface ScannerProps {
  onComplete: (content: string, image: string) => void;
  onCancel: () => void;
}

const Scanner: React.FC<ScannerProps> = ({ onComplete, onCancel }) => {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const preprocessImage = (imageSrc: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageSrc);
          return;
        }

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Apply grayscale and increase contrast
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Grayscale (Luminosity method)
          let gray = 0.299 * r + 0.587 * g + 0.114 * b;
          
          // Simple Contrast enhancement
          // If it's bright, make it brighter. If it's dark, make it darker.
          const factor = 1.5; // Contrast factor
          gray = factor * (gray - 128) + 128;
          
          // Clamp values
          gray = Math.max(0, Math.min(255, gray));
          
          data[i] = data[i + 1] = data[i + 2] = gray;
        }

        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = imageSrc;
    });
  };

  const processOCR = async () => {
    if (!image) return;

    setIsProcessing(true);
    setStatus('Optimizing image for OCR...');
    
    try {
      // Step 1: Preprocess the image
      const processedImage = await preprocessImage(image);
      
      setStatus('Initializing OCR engine...');
      const worker = await createWorker('eng', 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
            setStatus(`Analyzing document... ${Math.round(m.progress * 100)}%`);
          }
        }
      });

      setStatus('Reading text...');
      const { data: { text } } = await worker.recognize(processedImage);
      await worker.terminate();
      
      onComplete(text, image);
    } catch (error) {
      console.error('OCR Error:', error);
      setStatus('Error processing document. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="scanner-container"
    >
      <div className="glass-card scanner-card">
        <div className="scanner-header">
          <h2>New Document Scan</h2>
          <button className="close-btn" onClick={onCancel}><X size={20} /></button>
        </div>

        <div className="scanner-content">
          {!image ? (
            <div 
              className="drop-zone"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="drop-zone-icon">
                <Upload size={32} />
              </div>
              <h3>Upload Image</h3>
              <p>Support PNG, JPG up to 10MB</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                hidden 
              />
            </div>
          ) : (
            <div className="preview-container">
              <img src={image} alt="Preview" className="scan-preview" />
              <button className="change-img-btn" onClick={() => setImage(null)}>
                <ImageIcon size={16} /> Change Image
              </button>
            </div>
          )}
        </div>

        <div className="scanner-footer">
          {isProcessing ? (
            <div className="processing-state">
              <div className="progress-bar-bg">
                <motion.div 
                  className="progress-bar-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                />
              </div>
              <p className="status-text">
                <Loader2 size={16} className="spin" />
                {status}
              </p>
            </div>
          ) : (
            <div className="action-buttons">
              <button className="btn-secondary" onClick={onCancel}>Cancel</button>
              <button 
                className="btn-primary" 
                disabled={!image}
                onClick={processOCR}
              >
                Start OCR Scan
              </button>
            </div>
          )}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .scanner-container {
          max-width: 600px;
          margin: 0 auto;
          width: 100%;
        }
        .scanner-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        
        @media (min-width: 640px) {
          .scanner-card {
            padding: 32px;
            gap: 24px;
          }
        }

        .scanner-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .scanner-header h2 {
          font-size: 20px;
          font-weight: 600;
        }
        
        @media (min-width: 640px) {
          .scanner-header h2 {
            font-size: 24px;
          }
        }

        .close-btn {
          color: var(--text-secondary);
          background: transparent;
          padding: 4px;
        }
        .drop-zone {
          height: 240px;
          border: 2px dashed var(--glass-border);
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          padding: 20px;
          text-align: center;
        }
        
        @media (min-width: 640px) {
          .drop-zone {
            height: 300px;
          }
        }

        .drop-zone:hover {
          border-color: var(--accent-color);
          background: rgba(139, 92, 246, 0.05);
        }
        .drop-zone-icon {
          width: 56px;
          height: 56px;
          background: var(--bg-accent);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--accent-color);
        }
        .preview-container {
          position: relative;
          border-radius: var(--radius-lg);
          overflow: hidden;
          background: black;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 300px;
        }
        
        @media (min-width: 640px) {
          .preview-container {
            height: 400px;
          }
        }

        .scan-preview {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }
        .change-img-btn {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(8px);
          color: white;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .scanner-footer {
          padding-top: 16px;
          border-top: 1px solid var(--glass-border);
        }
        .action-buttons {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        @media (min-width: 480px) {
          .action-buttons {
            flex-direction: row;
            justify-content: flex-end;
          }
          .action-buttons button {
            width: auto;
          }
        }

        .processing-state {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .progress-bar-bg {
          height: 6px;
          background: var(--bg-accent);
          border-radius: 3px;
          overflow: hidden;
        }
        .progress-bar-fill {
          height: 100%;
          background: var(--accent-gradient);
        }
        .status-text {
          font-size: 13px;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .spin {
          animation: rotate 1s linear infinite;
        }
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </motion.div>
  );
};

export default Scanner;
