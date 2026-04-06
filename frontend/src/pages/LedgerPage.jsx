// src/pages/LedgerPage.jsx
import { useEffect, useState } from 'react';
import { ethers } from 'ethers';
import { useWeb3 } from '../context/Web3Context';
import { ETHERSCAN_URL } from '../constants/contractABI';

export default function LedgerPage() {
  const { contract, isConnected, connectWallet } = useWeb3();
  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [search,    setSearch]    = useState('');

  useEffect(() => {
    if (!contract) return;
    (async () => {
      setLoading(true);
      try {
        const all = await contract.getAllDonations();
        setDonations([...all].reverse());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [contract]);

  const filtered = donations.filter(d => {
    const q = search.toLowerCase();
    return (
      d.donor.toLowerCase().includes(q) ||
      d.donorName.toLowerCase().includes(q) ||
      d.campaignId.toString().includes(q)
    );
  });

  const totalEth = donations.reduce((sum, d) => sum + d.amount, 0n);

  if (!isConnected) return (
    <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-5">
      <div className="text-5xl">📒</div>
      <h2 className="text-2xl font-display font-semibold text-slate-100">Connect your wallet</h2>
      <p className="text-slate-400">Connect MetaMask to view the on-chain donation ledger.</p>
      <button onClick={connectWallet} className="btn-primary mx-auto">Connect MetaMask</button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-100">Donation Ledger</h1>
          <p className="text-slate-400 text-sm mt-1">Every transaction recorded immutably on Ethereum</p>
        </div>
        <div className="flex gap-4 text-sm">
          <div className="card py-2 px-4 text-center">
            <div className="text-slate-400 text-xs">Total Records</div>
            <div className="text-slate-100 font-display font-bold text-lg">{donations.length}</div>
          </div>
          <div className="card py-2 px-4 text-center">
            <div className="text-slate-400 text-xs">Total ETH</div>
            <div className="text-brand-400 font-display font-bold text-lg font-mono">
              {parseFloat(ethers.formatEther(totalEth)).toFixed(4)}
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <input
        className="input max-w-md"
        placeholder="Search by address, name, or campaign ID…"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <p className="text-4xl mb-3">🔍</p>
          <p>{search ? 'No results matching your search.' : 'No donations on-chain yet.'}</p>
        </div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-xs uppercase tracking-wider">
                <th className="text-left px-5 py-3">#</th>
                <th className="text-left px-5 py-3">Donor</th>
                <th className="text-left px-5 py-3">Name</th>
                <th className="text-left px-5 py-3">Campaign</th>
                <th className="text-right px-5 py-3">Amount (ETH)</th>
                <th className="text-right px-5 py-3">Date</th>
                <th className="text-right px-5 py-3">Etherscan</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={i} className="border-b border-slate-800/60 last:border-0 hover:bg-dark-700/40 transition-colors">
                  <td className="px-5 py-3 text-slate-500 font-mono">{donations.length - i}</td>
                  <td className="px-5 py-3 font-mono text-slate-300 text-xs">
                    {d.donor.slice(0, 8)}…{d.donor.slice(-6)}
                  </td>
                  <td className="px-5 py-3 text-slate-200">{d.donorName || '—'}</td>
                  <td className="px-5 py-3">
                    <span className="badge bg-dark-700 text-slate-400 border border-slate-700">
                      #{d.campaignId.toString()}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-brand-400 font-medium">
                    {parseFloat(ethers.formatEther(d.amount)).toFixed(6)}
                  </td>
                  <td className="px-5 py-3 text-right text-slate-400 text-xs">
                    {new Date(Number(d.timestamp) * 1000).toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <a
                      href={`${ETHERSCAN_URL}/address/${d.donor}`}
                      target="_blank" rel="noreferrer"
                      className="text-brand-500 hover:text-brand-300 text-xs transition-colors"
                    >
                      View ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
