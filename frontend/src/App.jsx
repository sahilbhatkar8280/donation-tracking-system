// src/App.jsx
import { Routes, Route } from 'react-router-dom';
import { Web3Provider } from './context/Web3Context';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import CampaignsPage from './pages/CampaignsPage';
import CampaignDetailPage from './pages/CampaignDetailPage';
import LedgerPage from './pages/LedgerPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <Web3Provider>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/"            element={<HomePage />} />
            <Route path="/campaigns"   element={<CampaignsPage />} />
            <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
            <Route path="/ledger"      element={<LedgerPage />} />
            <Route path="/admin"       element={<AdminPage />} />
          </Routes>
        </main>
        <footer className="border-t border-slate-800 py-6 text-center text-slate-500 text-sm font-body">
          ChainGive — Decentralized Donation Tracker · Built on Ethereum Sepolia
        </footer>
      </div>
    </Web3Provider>
  );
}
