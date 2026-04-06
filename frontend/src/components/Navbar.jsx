// src/components/Navbar.jsx
import { Link, NavLink } from 'react-router-dom';
import { useWeb3 } from '../context/Web3Context';

function WalletButton() {
  const { account, isConnected, isLoading, connectWallet, disconnectWallet } = useWeb3();

  if (isLoading) return (
    <button className="btn-primary opacity-70 flex items-center gap-2" disabled>
      <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin" />
      Connecting…
    </button>
  );

  if (isConnected) return (
    <div className="flex items-center gap-3">
      <span className="hidden sm:flex items-center gap-2 text-sm font-mono text-brand-400 bg-dark-700 border border-slate-700 px-3 py-1.5 rounded-lg">
        <span className="w-2 h-2 rounded-full bg-brand-400 animate-pulse-slow" />
        {account.slice(0, 6)}…{account.slice(-4)}
      </span>
      <button onClick={disconnectWallet} className="btn-secondary text-sm py-2 px-3">
        Disconnect
      </button>
    </div>
  );

  return (
    <button onClick={connectWallet} className="btn-primary flex items-center gap-2">
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
      Connect MetaMask
    </button>
  );
}

const navClass = ({ isActive }) =>
  `text-sm font-display font-medium transition-colors ${
    isActive ? 'text-brand-400' : 'text-slate-400 hover:text-slate-100'
  }`;

export default function Navbar() {
  const { isAdmin } = useWeb3();
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-dark-900/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-display font-bold text-sm">⛓</span>
          <span className="font-display font-semibold text-slate-100 text-lg leading-none">
            Chain<span className="text-brand-400">Give</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div className="hidden sm:flex items-center gap-6">
          <NavLink to="/"          className={navClass} end>Home</NavLink>
          <NavLink to="/campaigns" className={navClass}>Campaigns</NavLink>
          <NavLink to="/ledger"    className={navClass}>Ledger</NavLink>
          {isAdmin && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
        </div>

        <WalletButton />
      </div>
    </nav>
  );
}
