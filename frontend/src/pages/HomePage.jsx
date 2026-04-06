// src/pages/HomePage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';

function StatCard({ label, value, sub }) {
  return (
    <div className="stat-card animate-slide-up">
      <span className="text-slate-400 text-xs font-display uppercase tracking-wider">{label}</span>
      <span className="text-3xl font-display font-bold text-slate-100">{value}</span>
      {sub && <span className="text-slate-500 text-xs">{sub}</span>}
    </div>
  );
}

export default function HomePage() {
  const { contract } = useWeb3();
  const [stats, setStats] = useState({ campaigns: '—', donations: '—', raised: '—' });

  useEffect(() => {
    if (!contract) return;
    (async () => {
      try {
        const [count, total, allCampaigns] = await Promise.all([
          contract.campaignCount(),
          contract.totalDonationsAllTime(),
          contract.getAllCampaigns(),
        ]);
        setStats({
          campaigns: Number(count).toString(),
          donations: (await contract.getTotalDonationCount?.() ?? allCampaigns.reduce(() => 0, 0)).toString(),
          raised: parseFloat(ethers.formatEther(total)).toFixed(4),
        });
      } catch (_) {}
    })();
  }, [contract]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 space-y-16 animate-fade-in">
      {/* Hero */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 badge bg-brand-900/50 border border-brand-700 text-brand-400 mb-4">
          <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse-slow" />
          Powered by Ethereum Blockchain
        </div>
        <h1 className="text-5xl sm:text-6xl font-display font-bold text-slate-100 leading-tight">
          Transparent Giving,<br />
          <span className="text-brand-400">On-Chain Forever</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto font-body leading-relaxed">
          Every donation is permanently recorded on the Ethereum blockchain.
          No middlemen, no hidden fees — just pure, verifiable transparency.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link to="/campaigns" className="btn-primary text-base px-8 py-3">
            Browse Campaigns →
          </Link>
          <Link to="/ledger" className="btn-secondary text-base px-8 py-3">
            View Ledger
          </Link>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Campaigns" value={stats.campaigns} sub="Created on-chain" />
        <StatCard label="ETH Raised"       value={stats.raised}    sub="Total across all campaigns" />
        <StatCard label="Blockchain"       value="Sepolia"          sub="Ethereum testnet" />
      </section>

      {/* How it works */}
      <section className="space-y-8">
        <h2 className="text-2xl font-display font-semibold text-slate-100 text-center">How it works</h2>
        <div className="grid sm:grid-cols-3 gap-5">
          {[
            { step: '01', title: 'Connect Wallet', desc: 'Connect your MetaMask wallet to authenticate on the blockchain.' },
            { step: '02', title: 'Choose Campaign', desc: 'Browse active campaigns and choose where your donation goes.' },
            { step: '03', title: 'Donate ETH',      desc: 'Send ETH directly to the smart contract — permanently recorded on-chain.' },
          ].map(item => (
            <div key={item.step} className="card space-y-3 animate-slide-up">
              <span className="font-mono text-brand-500 text-sm font-medium">{item.step}</span>
              <h3 className="font-display font-semibold text-slate-100 text-lg">{item.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
