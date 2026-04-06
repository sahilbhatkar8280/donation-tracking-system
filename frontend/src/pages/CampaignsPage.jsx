// src/pages/CampaignsPage.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';

function ProgressBar({ raised, goal }) {
  const pct = goal > 0n ? Math.min(100, Number((raised * 100n) / goal)) : 0;
  return (
    <div className="w-full bg-dark-700 rounded-full h-1.5 overflow-hidden">
      <div
        className="h-full bg-brand-500 rounded-full transition-all duration-700"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function CampaignCard({ campaign }) {
  const raisedEth = parseFloat(ethers.formatEther(campaign.raisedAmount)).toFixed(4);
  const goalEth   = parseFloat(ethers.formatEther(campaign.goalAmount)).toFixed(4);
  const pct       = campaign.goalAmount > 0n
    ? Math.min(100, Number((campaign.raisedAmount * 100n) / campaign.goalAmount))
    : 0;

  const deadlinePassed = campaign.deadline > 0n && campaign.deadline < BigInt(Math.floor(Date.now() / 1000));

  return (
    <Link to={`/campaigns/${campaign.id}`} className="card hover:border-brand-700 transition-all duration-200 group flex flex-col gap-4 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display font-semibold text-slate-100 group-hover:text-brand-300 transition-colors text-lg leading-snug">
            {campaign.title}
          </h3>
          <p className="text-slate-400 text-sm mt-1 line-clamp-2 leading-relaxed">
            {campaign.description}
          </p>
        </div>
        <span className={`badge shrink-0 ${
          !campaign.isActive || deadlinePassed
            ? 'bg-slate-800 text-slate-400'
            : 'bg-brand-900/50 border border-brand-700 text-brand-400'
        }`}>
          {!campaign.isActive ? 'Inactive' : deadlinePassed ? 'Ended' : '● Active'}
        </span>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <ProgressBar raised={campaign.raisedAmount} goal={campaign.goalAmount} />
        <div className="flex justify-between text-xs text-slate-400">
          <span><span className="text-slate-100 font-medium">{raisedEth} ETH</span> raised</span>
          <span>{pct}% of {goalEth} ETH goal</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center text-xs text-slate-500 pt-1 border-t border-slate-800">
        <span>Campaign #{campaign.id.toString()}</span>
        <span>{new Date(Number(campaign.createdAt) * 1000).toLocaleDateString()}</span>
      </div>
    </Link>
  );
}

export default function CampaignsPage() {
  const { contract, isConnected, connectWallet } = useWeb3();
  const [campaigns, setCampaigns] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [filter,    setFilter]    = useState('all'); // all | active | inactive

  useEffect(() => {
    if (!contract) return;
    (async () => {
      setLoading(true);
      try {
        const data = await contract.getAllCampaigns();
        setCampaigns([...data].reverse()); // newest first
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [contract]);

  const filtered = campaigns.filter(c => {
    if (filter === 'active')   return c.isActive;
    if (filter === 'inactive') return !c.isActive;
    return true;
  });

  if (!isConnected) return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <div className="text-5xl">🔗</div>
      <h2 className="text-2xl font-display font-semibold text-slate-100">Connect your wallet</h2>
      <p className="text-slate-400">You need to connect MetaMask to view campaigns on the blockchain.</p>
      <button onClick={connectWallet} className="btn-primary mx-auto">Connect MetaMask</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-100">Campaigns</h1>
          <p className="text-slate-400 text-sm mt-1">{campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} on-chain</p>
        </div>
        <div className="flex gap-2">
          {['all','active','inactive'].map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
                filter === f
                  ? 'bg-brand-600 text-white'
                  : 'bg-dark-700 text-slate-400 hover:text-slate-200'
              }`}
            >{f}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-slate-500">
          <p className="text-5xl mb-4">📭</p>
          <p>No campaigns found. Ask the admin to create one!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(c => <CampaignCard key={c.id.toString()} campaign={c} />)}
        </div>
      )}
    </div>
  );
}
