import React, { useState, useEffect } from 'react';
import { Plus, Folder, Settings, Search, FileText } from 'lucide-react';
import Scanner from './components/Scanner';
import Editor from './components/Editor';
import DocList from './components/DocList';
import Header from './components/Header';

import type { ScannedDoc } from './types';

function App() {
  const [docs, setDocs] = useState<ScannedDoc[]>([]);
  const [view, setView] = useState<'list' | 'scan' | 'edit'>('list');
  const [currentDoc, setCurrentDoc] = useState<ScannedDoc | null>(null);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('ocr_docs');
    if (saved) {
      try {
        setDocs(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load docs', e);
      }
    }
  }, []);

  // Save to local storage
  const saveDocs = (newDocs: ScannedDoc[]) => {
    setDocs(newDocs);
    localStorage.setItem('ocr_docs', JSON.stringify(newDocs));
  };

  const handleScanComplete = (content: string, image: string) => {
    const newDoc: ScannedDoc = {
      id: Date.now().toString(),
      name: `Scan ${new Date().toLocaleDateString()}`,
      content,
      image,
      date: Date.now(),
    };
    setCurrentDoc(newDoc);
    setView('edit');
  };

  const handleSaveDoc = (updatedDoc: ScannedDoc) => {
    const index = docs.findIndex(d => d.id === updatedDoc.id);
    let newDocs;
    if (index >= 0) {
      newDocs = [...docs];
      newDocs[index] = updatedDoc;
    } else {
      newDocs = [updatedDoc, ...docs];
    }
    saveDocs(newDocs);
    setView('list');
    setCurrentDoc(null);
  };

  const handleDeleteDoc = (id: string) => {
    const newDocs = docs.filter(d => d.id !== id);
    saveDocs(newDocs);
  };

  const handleEditDoc = (doc: ScannedDoc) => {
    setCurrentDoc(doc);
    setView('edit');
  };

  return (
    <div className="app-container">
      <Header setView={setView} view={view} />
      
      <main className="container main-content">
        {view === 'list' && (
          <DocList 
            docs={docs} 
            onEdit={handleEditDoc} 
            onDelete={handleDeleteDoc} 
            onNew={() => setView('scan')} 
          />
        )}
        
        {view === 'scan' && (
          <Scanner 
            onComplete={handleScanComplete} 
            onCancel={() => setView('list')} 
          />
        )}
        
        {view === 'edit' && currentDoc && (
          <Editor 
            doc={currentDoc} 
            onSave={handleSaveDoc} 
            onCancel={() => setView('list')} 
          />
        )}
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .app-container {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .main-content {
          padding-top: 24px;
          padding-bottom: 60px;
          flex: 1;
        }
        
        @media (min-width: 640px) {
          .main-content {
            padding-top: 40px;
            padding-bottom: 80px;
          }
        }
      `}} />
    </div>
  );
}

export default App;
