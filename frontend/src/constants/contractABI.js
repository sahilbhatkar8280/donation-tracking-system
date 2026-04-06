// src/constants/contractABI.js
// Auto-generated from DonationTracker.sol — update after redeployment

export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
export const CHAIN_ID = parseInt(import.meta.env.VITE_CHAIN_ID || '11155111');
export const ETHERSCAN_URL = import.meta.env.VITE_ETHERSCAN_URL || 'https://sepolia.etherscan.io';

export const CONTRACT_ABI = [
  // ─── Read Functions ───────────────────────────────────────────────────────
  {
    "inputs": [],
    "name": "admin",
    "outputs": [{ "type": "address" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "campaignCount",
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalDonationsAllTime",
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllCampaigns",
    "outputs": [{
      "components": [
        { "name": "id",           "type": "uint256" },
        { "name": "title",        "type": "string"  },
        { "name": "description",  "type": "string"  },
        { "name": "goalAmount",   "type": "uint256" },
        { "name": "raisedAmount", "type": "uint256" },
        { "name": "owner",        "type": "address" },
        { "name": "isActive",     "type": "bool"    },
        { "name": "createdAt",    "type": "uint256" },
        { "name": "deadline",     "type": "uint256" }
      ],
      "type": "tuple[]"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_campaignId", "type": "uint256" }],
    "name": "getCampaign",
    "outputs": [{
      "components": [
        { "name": "id",           "type": "uint256" },
        { "name": "title",        "type": "string"  },
        { "name": "description",  "type": "string"  },
        { "name": "goalAmount",   "type": "uint256" },
        { "name": "raisedAmount", "type": "uint256" },
        { "name": "owner",        "type": "address" },
        { "name": "isActive",     "type": "bool"    },
        { "name": "createdAt",    "type": "uint256" },
        { "name": "deadline",     "type": "uint256" }
      ],
      "type": "tuple"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_campaignId", "type": "uint256" }],
    "name": "getDonations",
    "outputs": [{
      "components": [
        { "name": "donor",      "type": "address" },
        { "name": "campaignId", "type": "uint256" },
        { "name": "amount",     "type": "uint256" },
        { "name": "timestamp",  "type": "uint256" },
        { "name": "donorName",  "type": "string"  }
      ],
      "type": "tuple[]"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getAllDonations",
    "outputs": [{
      "components": [
        { "name": "donor",      "type": "address" },
        { "name": "campaignId", "type": "uint256" },
        { "name": "amount",     "type": "uint256" },
        { "name": "timestamp",  "type": "uint256" },
        { "name": "donorName",  "type": "string"  }
      ],
      "type": "tuple[]"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getContractBalance",
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "isAdmin",
    "outputs": [{ "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },

  // ─── Write Functions ──────────────────────────────────────────────────────
  {
    "inputs": [
      { "name": "_title",       "type": "string"  },
      { "name": "_description", "type": "string"  },
      { "name": "_goalAmount",  "type": "uint256" },
      { "name": "_deadline",    "type": "uint256" }
    ],
    "name": "createCampaign",
    "outputs": [{ "type": "uint256" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "name": "_campaignId", "type": "uint256" },
      { "name": "_donorName",  "type": "string"  }
    ],
    "name": "donate",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_campaignId", "type": "uint256" }],
    "name": "withdrawFunds",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{ "name": "_campaignId", "type": "uint256" }],
    "name": "toggleCampaignStatus",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },

  // ─── Events ───────────────────────────────────────────────────────────────
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "campaignId", "type": "uint256" },
      { "indexed": false, "name": "title",      "type": "string"  },
      { "indexed": false, "name": "goalAmount", "type": "uint256" },
      { "indexed": true,  "name": "owner",      "type": "address" },
      { "indexed": false, "name": "createdAt",  "type": "uint256" }
    ],
    "name": "CampaignCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "campaignId", "type": "uint256" },
      { "indexed": true,  "name": "donor",      "type": "address" },
      { "indexed": false, "name": "amount",     "type": "uint256" },
      { "indexed": false, "name": "timestamp",  "type": "uint256" },
      { "indexed": false, "name": "donorName",  "type": "string"  }
    ],
    "name": "DonationReceived",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true,  "name": "campaignId", "type": "uint256" },
      { "indexed": true,  "name": "recipient",  "type": "address" },
      { "indexed": false, "name": "amount",     "type": "uint256" },
      { "indexed": false, "name": "timestamp",  "type": "uint256" }
    ],
    "name": "FundsWithdrawn",
    "type": "event"
  }
];
