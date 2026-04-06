# ⛓ ChainGive — Decentralized Donation Tracking System
### Final Year Project | Blockchain DApp on Ethereum Sepolia

---

## 📁 Project Structure

```
project-root/
│
├── DonationTracker.sol          ← Solidity Smart Contract (deploy on Remix)
│
├── frontend/                    ← React + Vite + Tailwind + Ethers.js
│   ├── src/
│   │   ├── constants/contractABI.js   ← ABI + Contract address config
│   │   ├── context/Web3Context.jsx    ← MetaMask / wallet logic
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── CampaignsPage.jsx
│   │   │   ├── CampaignDetailPage.jsx ← Donate form + TX status
│   │   │   ├── LedgerPage.jsx         ← Transparent global ledger
│   │   │   └── AdminPage.jsx          ← Admin: create, withdraw, toggle
│   │   ├── components/Navbar.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
└── backend/                     ← Node.js + Express + MongoDB
    ├── server.js
    ├── .env.example
    └── package.json
```

---

## 🔐 STEP 1 — MetaMask Setup

1. Install MetaMask extension: https://metamask.io
2. Create a wallet and save your seed phrase securely
3. Add Sepolia Testnet:
   - Open MetaMask → Settings → Networks → Add Network
   - Network Name: `Sepolia Test Network`
   - RPC URL: `https://sepolia.infura.io/v3/`
   - Chain ID: `11155111`
   - Symbol: `ETH`
   - Explorer: `https://sepolia.etherscan.io`
4. Get free test ETH from Sepolia faucet:
   - https://sepoliafaucet.com
   - https://faucet.sepolia.dev
   - (Connect your wallet and request 0.5–1 ETH)

---

## 📜 STEP 2 — Deploy Smart Contract on Remix IDE

1. Go to https://remix.ethereum.org
2. In the File Explorer, create a new file: `DonationTracker.sol`
3. Paste the entire contents of `DonationTracker.sol` from this project
4. Go to the **Solidity Compiler** tab (left sidebar):
   - Compiler version: `0.8.19` or later
   - Click **Compile DonationTracker.sol**
   - ✅ You should see a green checkmark
5. Go to the **Deploy & Run Transactions** tab:
   - Environment: Select **"Injected Provider - MetaMask"**
   - MetaMask will prompt you to connect — connect your wallet
   - Make sure MetaMask is on **Sepolia** network
   - Contract: Select `DonationTracker`
   - Click **Deploy**
   - MetaMask popup → confirm the transaction
   - Wait for confirmation (~15–30 seconds)
6. **Copy your deployed contract address** from the "Deployed Contracts" section
   - It looks like: `0xAbCd1234...`
   - Save this — you'll need it in Step 4

### 🧪 Test in Remix (optional but recommended)
After deployment, expand the contract in Remix and test:
- `isAdmin` → should return `true` for your wallet
- `campaignCount` → should return `0`
- `createCampaign` → fill in title, description, goalAmount (in wei), deadline (0 for none)
  - Example: `"Test Campaign"`, `"Testing"`, `1000000000000000000` (= 1 ETH), `0`

---

## 🌐 STEP 3 — Set Up Backend (Node.js + MongoDB)

### 3a. MongoDB Atlas (free cloud database)
1. Go to https://cloud.mongodb.com and create a free account
2. Create a **Free Cluster** (M0 tier)
3. Go to Database Access → Add Database User (username + password)
4. Go to Network Access → Add IP Address → Allow from anywhere (`0.0.0.0/0`)
5. Go to your cluster → Connect → Drivers → Copy the connection string
   - It looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/`

### 3b. Install and run backend
```bash
cd backend
cp .env.example .env
# Edit .env and fill in MONGODB_URI and JWT_SECRET
npm install
npm run dev
# Server starts at http://localhost:5000
```

### 3c. Create admin account (one-time setup)
Run this in your terminal after the server starts:
```bash
curl -X POST http://localhost:5000/api/admin/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"YourSecurePassword123","walletAddress":"0xYOUR_WALLET_ADDRESS"}'
```
Replace `0xYOUR_WALLET_ADDRESS` with the wallet you deployed the contract from.

---

## 💻 STEP 4 — Set Up Frontend (React + Vite)

```bash
cd frontend
cp .env.example .env
```

Edit `.env` and fill in:
```env
VITE_BACKEND_URL=http://localhost:5000
VITE_CONTRACT_ADDRESS=0xYOUR_DEPLOYED_CONTRACT_ADDRESS   ← from Step 2
VITE_CHAIN_ID=11155111
VITE_ETHERSCAN_URL=https://sepolia.etherscan.io
```

```bash
npm install
npm run dev
# Frontend starts at http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## 🔗 STEP 5 — Connect MetaMask to the DApp

1. Open the app at http://localhost:5173
2. Click **"Connect MetaMask"** in the top-right
3. MetaMask popup will appear → click **Connect**
4. If you're not on Sepolia, the app will automatically prompt you to switch
5. Once connected, you'll see your wallet address displayed
6. If your wallet is the contract deployer, you'll see the **Admin** tab appear

---

## 🎯 STEP 6 — Demo Walkthrough (for Viva)

### As Admin:
1. Connect wallet (must be the deploying wallet)
2. Go to **Admin** tab → Login with your backend credentials
3. Fill in the **Create Campaign** form:
   - Title: "Education Fund"
   - Description: "Help students buy laptops"
   - Goal: 1.5 (ETH)
   - Deadline: optional
4. Click "Create Campaign" → MetaMask confirmation → wait for tx
5. Campaign appears on Campaigns page

### As Donor:
1. You can use the same wallet or switch accounts in MetaMask
2. Go to **Campaigns** → click a campaign card
3. Enter donation amount (e.g., 0.01 ETH) and your name
4. Click **"Donate on Blockchain"**
5. MetaMask popup → confirm → wait for confirmation
6. Transaction status shows: Pending → Success
7. Donation appears in the list below
8. Etherscan link shows the transaction on-chain

### Transparent Ledger:
1. Go to **Ledger** tab
2. See all donations from all campaigns in one table
3. Click "View ↗" to see the donor on Sepolia Etherscan

### Admin Withdraw:
1. Go to Admin page → Manage Campaigns
2. Click **Withdraw** next to a campaign with funds
3. Confirm in MetaMask → funds sent to admin wallet

---

## ⚙️ Environment Variables Summary

### Backend `.env`
```env
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/donation_tracker
JWT_SECRET=your_long_random_secret_key_here
```

### Frontend `.env`
```env
VITE_BACKEND_URL=http://localhost:5000
VITE_CONTRACT_ADDRESS=0xYourContractAddressHere
VITE_CHAIN_ID=11155111
VITE_ETHERSCAN_URL=https://sepolia.etherscan.io
```

---

## 🖥️ Expected UI Screens

| Screen | Description |
|--------|-------------|
| **Home** | Hero section, stats (campaigns, ETH raised), how-it-works |
| **Campaigns** | Grid of campaign cards with progress bars, filter by status |
| **Campaign Detail** | Full campaign info, donation form, live donor list |
| **Ledger** | Full searchable table of all on-chain donations with Etherscan links |
| **Admin** | Login-gated panel to create campaigns, withdraw, toggle status |

---

## 🧪 Smart Contract Functions Reference

| Function | Type | Description |
|----------|------|-------------|
| `createCampaign(title, desc, goalWei, deadline)` | write (admin) | Creates a new campaign on-chain |
| `donate(campaignId, donorName)` | payable | Sends ETH to a campaign |
| `withdrawFunds(campaignId)` | write (admin) | Withdraws raised ETH to admin |
| `toggleCampaignStatus(campaignId)` | write (admin) | Activate/deactivate campaign |
| `getAllCampaigns()` | view | Returns all Campaign structs |
| `getDonations(campaignId)` | view | Returns all donations for a campaign |
| `getAllDonations()` | view | Returns global donation ledger |
| `isAdmin()` | view | Returns true if caller is admin |
| `getContractBalance()` | view | Current ETH held in contract |

---

## 🛡️ Security Features

- **Reentrancy protection** in `withdrawFunds` (state reset before transfer)
- **require() validations** on all inputs
- **Admin-only** modifiers on sensitive functions
- **Deadline check** prevents donations after campaign end
- **JWT authentication** on backend admin routes
- **CORS** restricted to frontend origin

---

## 🚀 Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Smart Contract | Solidity 0.8.19, Remix IDE |
| Blockchain | Ethereum Sepolia Testnet |
| Frontend | React 18, Vite, Tailwind CSS |
| Web3 Library | Ethers.js v6 |
| Wallet | MetaMask |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas (Mongoose) |
| Auth | JWT + bcrypt |

---

## ❓ Common Issues

**MetaMask not detected**
→ Install MetaMask extension and refresh the page

**Wrong network**
→ The app auto-prompts to switch to Sepolia. Accept in MetaMask.

**Contract address not set**
→ Make sure `VITE_CONTRACT_ADDRESS` in `.env` is set to your deployed address

**"Only admin can call this function"**
→ You must be connected with the same wallet that deployed the contract

**Transaction reverted**
→ Check the campaign is active, you have enough ETH, and the deadline hasn't passed

**Backend not connecting**
→ Check MongoDB URI in `.env`, ensure your IP is whitelisted in Atlas Network Access

---

*Built with ❤️ using Ethereum, React, and Solidity — Final Year Engineering Project*
