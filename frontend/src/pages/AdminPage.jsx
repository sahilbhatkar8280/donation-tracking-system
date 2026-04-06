// src/pages/AdminPage.jsx
import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { useWeb3 } from '../context/Web3Context';
import { ETHERSCAN_URL } from '../constants/contractABI';

const API = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

// ── Admin Login Modal ────────────────────────────────────────────────────────
function LoginModal({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem('admin_token', data.token);
      onLogin(data.token);
      toast.success('Logged in as admin');
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-20 card space-y-6 animate-slide-up">
      <div>
        <h2 className="text-2xl font-display font-bold text-slate-100">Admin Login</h2>
        <p className="text-slate-400 text-sm mt-1">Authenticate to access admin controls</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1.5">Username</label>
          <input className="input" value={username} onChange={e => setUsername(e.target.value)} required />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1.5">Password</label>
          <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Logging in…' : 'Login'}
        </button>
      </form>
    </div>
  );
}

// ── Create Campaign Form ─────────────────────────────────────────────────────
function CreateCampaignForm({ contract, token, onCreated }) {
  const [form,    setForm]    = useState({ title: '', description: '', goalEth: '', deadline: '' });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.goalEth) return;
    setLoading(true);
    try {
      const goalWei     = ethers.parseEther(form.goalEth);
      const deadlineTs  = form.deadline
        ? BigInt(Math.floor(new Date(form.deadline).getTime() / 1000))
        : 0n;

      // 1. Send transaction to blockchain
      const tx = await contract.createCampaign(form.title, form.description, goalWei, deadlineTs);
      toast.loading('Creating campaign on-chain…', { id: 'create' });
      const receipt = await tx.wait();

      // 2. Parse event to get campaign ID
      const event = receipt.logs
        .map(log => { try { return contract.interface.parseLog(log); } catch { return null; } })
        .find(e => e?.name === 'CampaignCreated');
      const campaignId = event ? Number(event.args.campaignId) : null;

      toast.success('Campaign created on-chain!', { id: 'create' });

      // 3. Save metadata to backend
      if (campaignId && token) {
        try {
          await fetch(`${API}/api/campaigns`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({
              contractCampaignId: campaignId,
              title:       form.title,
              description: form.description,
              goalAmount:  form.goalEth,
            }),
          });
        } catch (_) { /* backend optional */ }
      }

      setForm({ title: '', description: '', goalEth: '', deadline: '' });
      onCreated?.();
    } catch (err) {
      console.error(err);
      toast.error(err?.reason || err?.message || 'Failed to create campaign', { id: 'create' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card space-y-5">
      <h2 className="font-display font-semibold text-slate-100 text-lg">Create New Campaign</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-400 mb-1.5">Title *</label>
          <input className="input" value={form.title} onChange={e => set('title', e.target.value)} placeholder="Campaign title" required />
        </div>
        <div>
          <label className="block text-sm text-slate-400 mb-1.5">Description *</label>
          <textarea className="input resize-none" rows={3} value={form.description}
            onChange={e => set('description', e.target.value)} placeholder="What is this campaign for?" required />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Goal Amount (ETH) *</label>
            <input className="input font-mono" type="number" step="0.01" min="0.01"
              value={form.goalEth} onChange={e => set('goalEth', e.target.value)} placeholder="1.0" required />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-1.5">Deadline (optional)</label>
            <input className="input" type="date" value={form.deadline}
              onChange={e => set('deadline', e.target.value)} />
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Creating…</> : '+ Create Campaign'}
        </button>
      </form>
    </div>
  );
}

// ── Campaign Management Table ────────────────────────────────────────────────
function CampaignManagement({ contract, onRefresh }) {
  const [campaigns, setCampaigns] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [txLoading, setTxLoading] = useState({});

  const load = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const data = await contract.getAllCampaigns();
      setCampaigns([...data].reverse());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [contract]);

  const withLoading = async (id, fn) => {
    setTxLoading(p => ({ ...p, [id]: true }));
    try { await fn(); await load(); onRefresh?.(); }
    catch (err) { toast.error(err?.reason || err?.message || 'Error'); }
    finally { setTxLoading(p => ({ ...p, [id]: false })); }
  };

  const withdraw = (id) => withLoading(`w${id}`, async () => {
    const tx = await contract.withdrawFunds(id);
    toast.loading('Withdrawing…', { id: 'wd' });
    await tx.wait();
    toast.success('Funds withdrawn!', { id: 'wd' });
  });

  const toggle = (id) => withLoading(`t${id}`, async () => {
    const tx = await contract.toggleCampaignStatus(id);
    await tx.wait();
    toast.success('Campaign status updated');
  });

  if (loading) return <div className="flex justify-center py-10"><div className="w-6 h-6 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" /></div>;

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display font-semibold text-slate-100 text-lg">Manage Campaigns</h2>
        <button onClick={load} className="btn-secondary text-sm py-1.5 px-3">Refresh</button>
      </div>
      {campaigns.length === 0 ? (
        <p className="text-slate-500 text-sm py-4 text-center">No campaigns yet.</p>
      ) : (
        <div className="space-y-3">
          {campaigns.map(c => {
            const raisedEth = parseFloat(ethers.formatEther(c.raisedAmount)).toFixed(6);
            const goalEth   = parseFloat(ethers.formatEther(c.goalAmount)).toFixed(4);
            const idStr = c.id.toString();
            return (
              <div key={idStr} className="flex flex-wrap items-center justify-between gap-3 p-4 bg-dark-700 rounded-xl border border-slate-800">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`badge text-xs ${c.isActive ? 'bg-brand-900/50 border border-brand-700 text-brand-400' : 'bg-slate-800 text-slate-400'}`}>
                      {c.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className="font-display font-medium text-slate-100 truncate">{c.title}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 font-mono">
                    {raisedEth} / {goalEth} ETH raised
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => toggle(idStr)}
                    disabled={!!txLoading[`t${idStr}`]}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    {txLoading[`t${idStr}`] ? '…' : c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => withdraw(idStr)}
                    disabled={!!txLoading[`w${idStr}`] || c.raisedAmount === 0n}
                    className="btn-danger text-xs py-1.5 px-3 disabled:opacity-40"
                  >
                    {txLoading[`w${idStr}`] ? '…' : 'Withdraw'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main Admin Page ──────────────────────────────────────────────────────────
export default function AdminPage() {
  const { contract, isConnected, isAdmin, connectWallet, account } = useWeb3();
  const [token,   setToken]   = useState(() => localStorage.getItem('admin_token') || '');
  const [refresh, setRefresh] = useState(0);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setToken('');
    toast('Logged out');
  };

  if (!isConnected) return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <h2 className="text-2xl font-display font-semibold text-slate-100">Connect your wallet</h2>
      <button onClick={connectWallet} className="btn-primary mx-auto">Connect MetaMask</button>
    </div>
  );

  if (!isAdmin) return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
      <div className="text-5xl">🔒</div>
      <h2 className="text-2xl font-display font-semibold text-slate-100">Access Denied</h2>
      <p className="text-slate-400">Only the contract admin wallet can access this page.</p>
      <p className="text-xs font-mono text-slate-500 bg-dark-700 px-3 py-2 rounded-lg inline-block">
        Connected: {account}
      </p>
    </div>
  );

  if (!token) return (
    <div className="px-4">
      <LoginModal onLogin={setToken} />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8 animate-fade-in">
      {/* Admin header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-100">Admin Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1 font-mono">{account}</p>
        </div>
        <button onClick={handleLogout} className="btn-secondary text-sm">Logout</button>
      </div>

      <CreateCampaignForm contract={contract} token={token} onCreated={() => setRefresh(r => r + 1)} />
      <CampaignManagement contract={contract} key={refresh} onRefresh={() => setRefresh(r => r + 1)} />
    </div>
  );
}
