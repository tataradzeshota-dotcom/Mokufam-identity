import React from 'react';
import { AppView } from '../types';
import { ShieldCheck, Users } from 'lucide-react';

interface LayoutProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onChangeView, children }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      {/* Mobile Nav */}
      <nav className="md:hidden flex justify-between items-center p-4 bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
        <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-blue-500">
          MokuFam
        </div>
        <div className="flex space-x-2">
            <button
              onClick={() => onChangeView(AppView.VERIFY)}
              className={`p-2 rounded-lg ${currentView === AppView.VERIFY ? 'bg-brand-900/50 text-brand-400' : 'text-slate-400'}`}
            >
              <ShieldCheck size={24} />
            </button>
            <button
              onClick={() => onChangeView(AppView.MANAGE)}
              className={`p-2 rounded-lg ${currentView === AppView.MANAGE ? 'bg-brand-900/50 text-brand-400' : 'text-slate-400'}`}
            >
              <Users size={24} />
            </button>
        </div>
      </nav>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 p-6 sticky top-0 h-screen">
        <div className="mb-10 px-2">
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-brand-400 to-blue-500">
            MokuFam
          </h1>
          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">Identity System</p>
        </div>

        <nav className="space-y-2 flex-1">
          <button
            onClick={() => onChangeView(AppView.VERIFY)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              currentView === AppView.VERIFY 
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <ShieldCheck size={20} />
            <span className="font-medium">Verify Identity</span>
          </button>

          <button
            onClick={() => onChangeView(AppView.MANAGE)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
              currentView === AppView.MANAGE 
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users size={20} />
            <span className="font-medium">Manage Family</span>
          </button>
        </nav>

        <div className="pt-6 border-t border-slate-800 text-center">
             <p className="text-xs text-slate-600">Powered by Gemini 2.5</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-h-screen">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
