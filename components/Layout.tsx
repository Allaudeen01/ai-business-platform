import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-white flex-shrink-0">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold tracking-tight text-indigo-400">RetailIQ</h1>
          <p className="text-xs text-slate-400 mt-1">AI Decision Platform</p>
        </div>
        <nav className="p-4 space-y-2">
          <a href="#" className="block py-2.5 px-4 rounded bg-indigo-600/20 text-indigo-300 font-medium">Dashboard</a>
          <a href="#upload" className="block py-2.5 px-4 rounded hover:bg-slate-800 transition">Data Upload</a>
          <a href="#settings" className="block py-2.5 px-4 rounded hover:bg-slate-800 transition">Settings</a>
        </nav>
        <div className="p-4 mt-auto">
          <div className="bg-slate-800 rounded p-3 text-xs text-slate-400">
            <p className="font-semibold text-slate-300 mb-1">MVP Mode</p>
            Running client-side. Data is not persisted on refresh.
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-slate-200 px-8 py-5 sticky top-0 z-10 shadow-sm flex justify-between items-center">
          <h2 className="text-xl font-semibold text-slate-800">Executive Overview</h2>
          <div className="flex items-center space-x-4">
             <span className="text-sm text-slate-500">Welcome, Manager</span>
             <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">M</div>
          </div>
        </header>
        <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;