import React, { useState } from 'react';
import { FileText, Calendar, Trash2, Edit3, Search, Plus, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ScannedDoc } from '../types';

interface DocListProps {
  docs: ScannedDoc[];
  onEdit: (doc: ScannedDoc) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
}

const DocList: React.FC<DocListProps> = ({ docs, onEdit, onDelete, onNew }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredDocs = docs.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="doc-list-container">
      <div className="list-toolbar">
        <div className="search-box glass-card">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search documents..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn-primary" onClick={onNew}>
          <Plus size={20} />
          New Scan
        </button>
      </div>

      <div className="docs-grid">
        <AnimatePresence>
          {filteredDocs.length > 0 ? (
            filteredDocs.map((doc, index) => (
              <motion.div 
                key={doc.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card doc-card"
              >
                <div className="doc-card-preview" onClick={() => onEdit(doc)}>
                  {doc.image ? (
                    <img src={doc.image} alt={doc.name} />
                  ) : (
                    <div className="doc-icon-placeholder">
                      <FileText size={40} />
                    </div>
                  )}
                  <div className="overlay">
                    <Edit3 size={24} />
                  </div>
                </div>
                
                <div className="doc-card-info">
                  <div className="doc-card-header">
                    <h3 onClick={() => onEdit(doc)}>{doc.name}</h3>
                    <button 
                      className="delete-btn" 
                      onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="doc-meta">
                    <Calendar size={12} />
                    <span>{new Date(doc.date).toLocaleDateString()}</span>
                  </div>
                  <p className="doc-snippet">
                    {doc.content.substring(0, 80)}...
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <FileText size={48} />
              </div>
              <h3>No documents found</h3>
              <p>Start by scanning your first document</p>
              <button className="btn-secondary" onClick={onNew}>
                Get Started
              </button>
            </div>
          )}
        </AnimatePresence>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .doc-list-container {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .list-toolbar {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        @media (min-width: 640px) {
          .list-toolbar {
            flex-direction: row;
            align-items: center;
          }
        }

        .search-box {
          flex: 1;
          display: flex;
          align-items: center;
          padding: 0 16px;
          height: 48px;
          gap: 12px;
          width: 100%;
        }
        .search-icon {
          color: var(--text-secondary);
        }
        .search-box input {
          background: transparent;
          border: none;
          color: white;
          width: 100%;
          outline: none;
          font-size: 15px;
        }
        .docs-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        @media (min-width: 640px) {
          .docs-grid {
            grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
            gap: 24px;
          }
        }

        .doc-card {
          padding: 0;
          overflow: hidden;
          transition: transform 0.3s ease, border-color 0.3s ease;
        }
        .doc-card:hover {
          transform: translateY(-4px);
          border-color: var(--accent-color);
        }
        .doc-card-preview {
          height: 160px;
          position: relative;
          background: #000;
          cursor: pointer;
          overflow: hidden;
        }
        .doc-card-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.7;
          transition: transform 0.5s ease;
        }
        .doc-card:hover .doc-card-preview img {
          transform: scale(1.05);
          opacity: 0.9;
        }
        .doc-icon-placeholder {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--bg-accent);
        }
        .overlay {
          position: absolute;
          inset: 0;
          background: rgba(139, 92, 246, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;
          color: white;
        }
        
        @media (max-width: 768px) {
          .overlay {
            display: none;
          }
          .delete-btn {
            opacity: 1 !important;
          }
        }

        .doc-card-preview:hover .overlay {
          opacity: 1;
        }
        .doc-card-info {
          padding: 16px;
        }
        .doc-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 8px;
        }
        .doc-card-header h3 {
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 80%;
        }
        .delete-btn {
          background: transparent;
          color: #ef4444;
          opacity: 0;
          transition: opacity 0.2s ease;
          padding: 4px;
        }
        .doc-card:hover .delete-btn {
          opacity: 1;
        }
        .doc-meta {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }
        .doc-snippet {
          font-size: 13px;
          color: #9ca3af;
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .empty-state {
          grid-column: 1 / -1;
          padding: 60px 0;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 16px;
        }
        .empty-icon {
          width: 64px;
          height: 64px;
          background: var(--bg-accent);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        .empty-state h3 {
          font-size: 18px;
        }
        .empty-state p {
          color: var(--text-secondary);
          margin-bottom: 8px;
          font-size: 14px;
        }
      `}} />
    </div>
  );
};

export default DocList;
