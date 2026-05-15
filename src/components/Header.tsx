import React from 'react';
import { Scan, List, LayoutGrid, Zap } from 'lucide-react';

interface HeaderProps {
  view: string;
  setView: (view: 'list' | 'scan' | 'edit') => void;
}

const Header: React.FC<HeaderProps> = ({ view, setView }) => {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div className="logo" onClick={() => setView('list')}>
          <div className="logo-icon">
            <Zap size={20} fill="currentColor" />
          </div>
          <h1>LuminaScan</h1>
        </div>
        
        <nav className="header-nav">
          <button 
            className={`nav-item ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            <LayoutGrid size={18} />
            <span>Library</span>
          </button>
          <button 
            className={`nav-item ${view === 'scan' ? 'active' : ''}`}
            onClick={() => setView('scan')}
          >
            <Scan size={18} />
            <span>New Scan</span>
          </button>
        </nav>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .site-header {
          height: 64px;
          border-bottom: 1px solid var(--glass-border);
          background: rgba(10, 10, 12, 0.8);
          backdrop-filter: blur(20px);
          position: sticky;
          top: 0;
          z-index: 100;
        }
        
        @media (min-width: 640px) {
          .site-header {
            height: 72px;
          }
        }

        .header-inner {
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }
        
        @media (min-width: 640px) {
          .logo {
            gap: 12px;
          }
        }

        .logo-icon {
          width: 32px;
          height: 32px;
          background: var(--accent-gradient);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
        }
        
        @media (min-width: 640px) {
          .logo-icon {
            width: 36px;
            height: 36px;
            border-radius: 10px;
          }
        }

        .logo h1 {
          font-size: 18px;
          font-weight: 700;
          letter-spacing: -0.5px;
          background: linear-gradient(to bottom, #fff, #a1a1aa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        @media (min-width: 640px) {
          .logo h1 {
            font-size: 20px;
          }
        }

        .header-nav {
          display: flex;
          gap: 4px;
        }
        
        @media (min-width: 640px) {
          .header-nav {
            gap: 8px;
          }
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          border-radius: 20px;
          color: var(--text-secondary);
          background: transparent;
          font-size: 13px;
          font-weight: 500;
          transition: all 0.3s ease;
        }
        
        @media (max-width: 480px) {
          .nav-item span {
            display: none;
          }
          .nav-item {
            padding: 8px;
            border-radius: 50%;
            width: 40px;
            height: 40px;
            justify-content: center;
          }
        }

        @media (min-width: 640px) {
          .nav-item {
            gap: 8px;
            padding: 8px 16px;
            font-size: 14px;
          }
        }

        .nav-item:hover {
          color: white;
          background: rgba(255, 255, 255, 0.05);
        }
        .nav-item.active {
          color: white;
          background: rgba(255, 255, 255, 0.1);
          box-shadow: inset 0 0 0 1px var(--glass-border);
        }
      `}} />
    </header>
  );
};

export default Header;
