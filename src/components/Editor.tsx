import React, { useState } from 'react';
import { Save, Download, X, FileType, CheckCircle2 } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { motion } from 'framer-motion';
import type { ScannedDoc } from '../types';

interface EditorProps {
  doc: ScannedDoc;
  onSave: (doc: ScannedDoc) => void;
  onCancel: () => void;
}

const Editor: React.FC<EditorProps> = ({ doc, onSave, onCancel }) => {
  const [content, setContent] = useState(doc.content);
  const [name, setName] = useState(doc.name);
  const [isSaving, setIsSaving] = useState(false);

  const exportToPDF = () => {
    const pdf = new jsPDF();
    const splitText = pdf.splitTextToSize(content, 180);
    pdf.setFontSize(16);
    pdf.text(name, 15, 20);
    pdf.setFontSize(12);
    pdf.text(splitText, 15, 35);
    pdf.save(`${name.replace(/\s+/g, '_')}.pdf`);
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onSave({ ...doc, name, content });
      setIsSaving(false);
    }, 800);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="editor-container"
    >
      <div className="editor-layout">
        <aside className="editor-sidebar">
          <div className="glass-card preview-card">
            <h3 className="section-title">Reference Image</h3>
            <div className="img-preview-box">
              {doc.image ? (
                <img src={doc.image} alt="Source" />
              ) : (
                <div className="no-img">No Image Available</div>
              )}
            </div>
          </div>
          
          <div className="export-actions">
            <button className="btn-secondary full-width" onClick={exportToPDF}>
              <Download size={18} /> Export as PDF
            </button>
          </div>
        </aside>

        <main className="editor-main">
          <div className="glass-card editor-card">
            <div className="editor-header">
              <input 
                type="text" 
                className="doc-name-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Document Name"
              />
              <div className="editor-controls">
                <button className="btn-secondary icon-btn" onClick={onCancel} title="Discard">
                  <X size={20} />
                </button>
                <button className="btn-primary" onClick={handleSave} disabled={isSaving}>
                  {isSaving ? <CheckCircle2 size={18} className="success-anim" /> : <Save size={18} />}
                  {isSaving ? 'Saved' : 'Save Changes'}
                </button>
              </div>
            </div>

            <div className="text-area-wrapper">
              <div className="line-numbers">
                {content.split('\n').map((_, i) => <span key={i}>{i + 1}</span>)}
              </div>
              <textarea 
                className="content-editor"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                spellCheck={false}
              />
            </div>
          </div>
        </main>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .editor-container {
          height: calc(100vh - 120px);
        }
        .editor-layout {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 24px;
          height: 100%;
        }
        
        @media (max-width: 1024px) {
          .editor-layout {
            grid-template-columns: 1fr;
            height: auto;
            overflow-y: auto;
          }
          .editor-container {
            height: auto;
          }
          .editor-sidebar {
            order: 2;
          }
          .editor-main {
            order: 1;
            height: 500px;
          }
        }

        .editor-sidebar {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .preview-card {
          padding: 16px;
        }
        .section-title {
          font-size: 14px;
          color: var(--text-secondary);
          margin-bottom: 12px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .img-preview-box {
          border-radius: var(--radius-md);
          overflow: hidden;
          background: #000;
          aspect-ratio: 3/4;
        }
        .img-preview-box img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .no-img {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-secondary);
          font-size: 12px;
        }
        .full-width {
          width: 100%;
          justify-content: center;
        }
        .editor-main {
          height: 100%;
        }
        .editor-card {
          height: 100%;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }
        .editor-header {
          padding: 16px 20px;
          border-bottom: 1px solid var(--glass-border);
          display: flex;
          flex-direction: column;
          gap: 16px;
          background: rgba(255,255,255,0.02);
        }
        
        @media (min-width: 640px) {
          .editor-header {
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
          }
        }

        .doc-name-input {
          background: transparent;
          border: none;
          color: white;
          font-size: 18px;
          font-weight: 600;
          outline: none;
          width: 100%;
        }
        .editor-controls {
          display: flex;
          gap: 12px;
          width: 100%;
        }
        
        @media (min-width: 640px) {
          .editor-controls {
            width: auto;
          }
        }

        .icon-btn {
          padding: 8px;
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .text-area-wrapper {
          flex: 1;
          display: flex;
          background: rgba(0,0,0,0.2);
          overflow: hidden;
        }
        .line-numbers {
          padding: 20px 8px;
          display: flex;
          flex-direction: column;
          color: #4b5563;
          font-family: monospace;
          font-size: 12px;
          text-align: right;
          background: rgba(0,0,0,0.1);
          border-right: 1px solid var(--glass-border);
          user-select: none;
          min-width: 32px;
        }
        .content-editor {
          flex: 1;
          background: transparent;
          border: none;
          color: #e5e7eb;
          font-family: 'SF Mono', 'Fira Code', monospace;
          font-size: 15px;
          line-height: 1.6;
          padding: 16px;
          resize: none;
          outline: none;
          overflow-y: auto;
        }
        .success-anim {
          animation: scaleIn 0.3s ease;
        }
        @keyframes scaleIn {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }
      `}} />
    </motion.div>
  );
};

export default Editor;
