// src/pages/CampaignDetailPage.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { useWeb3 } from '../context/Web3Context';
import { ETHERSCAN_URL } from '../constants/contractABI';

function TxStatus({ status, txHash }) {
  if (!status) return null;
  const colors = { pending: 'text-yellow-400 bg-yellow-900/30 border-yellow-800',
                   success: 'text-brand-400 bg-brand-900/30 border-brand-800',
                   error:   'text-red-400 bg-red-900/30 border-red-800' };
  return (
    <div className={`border rounded-xl px-4 py-3 text-sm flex items-center gap-3 ${colors[status]}`}>
      {status === 'pending' && <span className="w-3 h-3 rounded-full border-2 border-current border-t-transparent animate-spin" />}
      {status === 'success' && <span>✓</span>}
      {status === 'error'   && <span>✗</span>}
      <span className="font-medium capitalize">{status}</span>
      {txHash && (
        <a href={`${ETHERSCAN_URL}/tx/${txHash}`} target="_blank" rel="noreferrer"
          className="ml-auto underline text-xs opacity-80 hover:opacity-100">
          View on Etherscan ↗
        </a>
      )}
    </div>
  );
}

export default function CampaignDetailPage() {
  const { id } = useParams();
  const { contract, isConnected, connectWallet, account } = useWeb3();

  const [campaign,   setCampaign]   = useState(null);
  const [donations,  setDonations]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [donating,   setDonating]   = useState(false);
  const [amount,     setAmount]     = useState('');
  const [donorName,  setDonorName]  = useState('');
  const [txStatus,   setTxStatus]   = useState(null); // pending | success | error
  const [txHash,     setTxHash]     = useState('');

  const load = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const [camp, dons] = await Promise.all([
        contract.getCampaign(id),
        contract.getDonations(id),
      ]);
      setCampaign(camp);
      setDonations([...dons].reverse());
    } catch (err) {
      toast.error('Campaign not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [contract, id]);

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return toast.error('Enter a valid amount');
    if (!isConnected) return connectWallet();

    setDonating(true);
    setTxStatus('pending');
    setTxHash('');
    try {
      const value = ethers.parseEther(amount);
      const tx = await contract.donate(id, donorName || 'Anonymous', { value });
      setTxHash(tx.hash);
      toast.loading('Waiting for confirmation…', { id: 'tx' });
      await tx.wait();
      toast.success('Donation confirmed! 🎉', { id: 'tx' });
      setTxStatus('success');
      setAmount(''); setDonorName('');
      await load(); // refresh
    } catch (err) {
      console.error(err);
      const msg = err?.reason || err?.message || 'Transaction failed';
      toast.error(msg, { id: 'tx' });
      setTxStatus('error');
    } finally {
      setDonating(false);
    }
  };

  if (!isConnected) return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <h2 className="text-2xl font-display font-semibold text-slate-100">Connect your wallet</h2>
      <button onClick={connectWallet} className="btn-primary mx-auto">Connect MetaMask</button>
    </div>
  );

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
    </div>
  );

  if (!campaign) return (
    <div className="text-center py-24 text-slate-400">Campaign not found. <Link to="/campaigns" className="text-brand-400 underline">Go back</Link></div>
  );

  const raisedEth = parseFloat(ethers.formatEther(campaign.raisedAmount)).toFixed(6);
  const goalEth   = parseFloat(ethers.formatEther(campaign.goalAmount)).toFixed(4);
  const pct       = campaign.goalAmount > 0n
    ? Math.min(100, Number((campaign.raisedAmount * 100n) / campaign.goalAmount))
    : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 animate-fade-in">
      <Link to="/campaigns" className="text-sm text-slate-400 hover:text-slate-200 transition mb-6 inline-block">← Back to campaigns</Link>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Left: Campaign info + donations */}
        <div className="lg:col-span-3 space-y-6">
          <div className="card space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-2xl font-display font-bold text-slate-100 leading-tight">{campaign.title}</h1>
              <span className={`badge shrink-0 ${campaign.isActive ? 'bg-brand-900/50 border border-brand-700 text-brand-400' : 'bg-slate-800 text-slate-400'}`}>
                {campaign.isActive ? '● Active' : 'Inactive'}
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed">{campaign.description}</p>

            <div className="space-y-2 pt-2">
              <div className="w-full bg-dark-700 rounded-full h-2 overflow-hidden">
                <div className="h-full bg-brand-500 rounded-full" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-100 font-semibold">{raisedEth} ETH raised</span>
                <span className="text-slate-400">{pct}% of {goalEth} ETH</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-dark-700 rounded-xl p-3 text-sm">
                <div className="text-slate-400 text-xs mb-1">Created</div>
                <div className="text-slate-100">{new Date(Number(campaign.createdAt) * 1000).toLocaleDateString()}</div>
              </div>
              <div className="bg-dark-700 rounded-xl p-3 text-sm">
                <div className="text-slate-400 text-xs mb-1">Deadline</div>
                <div className="text-slate-100">{campaign.deadline > 0n ? new Date(Number(campaign.deadline) * 1000).toLocaleDateString() : 'None'}</div>
              </div>
            </div>
          </div>

          {/* Donations list */}
          <div className="card space-y-4">
            <h2 className="font-display font-semibold text-slate-100">Donations ({donations.length})</h2>
            {donations.length === 0 ? (
              <p className="text-slate-500 text-sm py-4 text-center">No donations yet. Be the first! 🙌</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {donations.map((d, i) => (
                  <div key={i} className="flex items-center justify-between gap-3 py-3 border-b border-slate-800 last:border-0">
                    <div>
                      <div className="text-sm text-slate-200 font-medium">{d.donorName || 'Anonymous'}</div>
                      <div className="text-xs font-mono text-slate-500 mt-0.5">
                        {d.donor.slice(0, 8)}…{d.donor.slice(-6)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-brand-400 font-mono font-medium text-sm">
                        {parseFloat(ethers.formatEther(d.amount)).toFixed(6)} ETH
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(Number(d.timestamp) * 1000).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Donate form */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card space-y-5">
            <h2 className="font-display font-semibold text-slate-100 text-lg">Make a Donation</h2>

            {!campaign.isActive ? (
              <p className="text-slate-400 text-sm bg-dark-700 rounded-xl p-4 text-center">This campaign is no longer accepting donations.</p>
            ) : (
              <form onSubmit={handleDonate} className="space-y-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Your Name (optional)</label>
                  <input className="input" placeholder="Anonymous"
                    value={donorName} onChange={e => setDonorName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1.5">Amount (ETH) *</label>
                  <input className="input font-mono" type="number" step="0.001" min="0.001"
                    placeholder="0.01" value={amount} onChange={e => setAmount(e.target.value)} required />
                </div>

                {/* Quick amount buttons */}
                <div className="flex gap-2 flex-wrap">
                  {['0.01','0.05','0.1','0.5'].map(v => (
                    <button key={v} type="button" onClick={() => setAmount(v)}
                      className={`px-3 py-1 rounded-lg text-xs font-mono border transition ${
                        amount === v ? 'bg-brand-600 border-brand-500 text-white' : 'bg-dark-700 border-slate-700 text-slate-400 hover:border-slate-500'
                      }`}
                    >{v} ETH</button>
                  ))}
                </div>

                <TxStatus status={txStatus} txHash={txHash} />

                <button type="submit" disabled={donating || !amount}
                  className="btn-primary w-full justify-center flex items-center gap-2">
                  {donating ? (
                    <><span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Processing…</>
                  ) : '⬆ Donate on Blockchain'}
                </button>

                <p className="text-xs text-slate-500 text-center">
                  Transaction will be recorded permanently on Ethereum Sepolia
                </p>
              </form>
            )}
          </div>

          {/* Connected wallet info */}
          {account && (
            <div className="card text-xs space-y-2 text-slate-500">
              <div className="text-slate-400 font-medium">Connected Wallet</div>
              <div className="font-mono break-all">{account}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
