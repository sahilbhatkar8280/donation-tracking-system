// src/context/Web3Context.jsx
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import toast from 'react-hot-toast';
import { CONTRACT_ABI, CONTRACT_ADDRESS, CHAIN_ID } from '../constants/contractABI';

const Web3Context = createContext(null);

export function Web3Provider({ children }) {
  const [provider,    setProvider]    = useState(null);
  const [signer,      setSigner]      = useState(null);
  const [contract,    setContract]    = useState(null);
  const [account,     setAccount]     = useState('');
  const [chainId,     setChainId]     = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isAdmin,     setIsAdmin]     = useState(false);
  const [isLoading,   setIsLoading]   = useState(false);

  // ── Switch to Sepolia ──────────────────────────────────────────────────────
  const switchToSepolia = async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${CHAIN_ID.toString(16)}` }],
      });
    } catch (err) {
      if (err.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: `0x${CHAIN_ID.toString(16)}`,
            chainName: 'Sepolia Test Network',
            nativeCurrency: { name: 'SepoliaETH', symbol: 'ETH', decimals: 18 },
            rpcUrls: ['https://sepolia.infura.io/v3/'],
            blockExplorerUrls: ['https://sepolia.etherscan.io/'],
          }],
        });
      } else {
        throw err;
      }
    }
  };

  // ── Connect Wallet ─────────────────────────────────────────────────────────
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      toast.error('MetaMask not found. Please install it from metamask.io');
      return;
    }
    setIsLoading(true);
    try {
      const web3Provider = new ethers.BrowserProvider(window.ethereum);
      await web3Provider.send('eth_requestAccounts', []);

      const network = await web3Provider.getNetwork();
      if (Number(network.chainId) !== CHAIN_ID) {
        toast('Switching to Sepolia testnet…', { icon: '🔗' });
        await switchToSepolia();
      }

      const web3Signer  = await web3Provider.getSigner();
      const userAddress = await web3Signer.getAddress();
      const web3Contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, web3Signer);

      setProvider(web3Provider);
      setSigner(web3Signer);
      setContract(web3Contract);
      setAccount(userAddress);
      setChainId(Number(network.chainId));
      setIsConnected(true);

      // Check admin
      const adminStatus = await web3Contract.isAdmin();
      setIsAdmin(adminStatus);

      toast.success(`Wallet connected: ${userAddress.slice(0, 6)}…${userAddress.slice(-4)}`);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to connect wallet');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Disconnect ─────────────────────────────────────────────────────────────
  const disconnectWallet = () => {
    setProvider(null); setSigner(null); setContract(null);
    setAccount(''); setIsConnected(false); setIsAdmin(false);
    toast('Wallet disconnected');
  };

  // ── Listen for account/chain changes ──────────────────────────────────────
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) disconnectWallet();
      else { setAccount(accounts[0]); }
    };

    const handleChainChanged = () => window.location.reload();

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);
    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, []);

  return (
    <Web3Context.Provider value={{
      provider, signer, contract,
      account, chainId, isConnected, isAdmin, isLoading,
      connectWallet, disconnectWallet,
    }}>
      {children}
    </Web3Context.Provider>
  );
}

export const useWeb3 = () => {
  const ctx = useContext(Web3Context);
  if (!ctx) throw new Error('useWeb3 must be used within Web3Provider');
  return ctx;
};
