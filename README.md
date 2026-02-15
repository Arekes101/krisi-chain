# KrishiChain - Blockchain Based Agricultural Produce Traceability System

A comprehensive MERN + Blockchain solution for tracking agricultural produce from farm to consumer.

## Project Structure

```
krishichain/
├── client/          # React.js Frontend (Vite + Tailwind)
├── server/          # Node.js + Express Backend
├── blockchain/      # Solidity Smart Contracts (Hardhat)
└── docker/          # Docker configuration files
```

## Features

- **Farmer Dashboard**: Create produce batches with QR codes
- **Trader Dashboard**: Scan QR and add transaction records
- **Retailer Dashboard**: Finalize products and generate consumer QR codes
- **Consumer View**: Scan QR to view complete supply chain history
- **Blockchain Verification**: Tamper-proof transaction records on Ethereum/Polygon
- **Price Transparency**: Visual graphs showing price changes
- **Multi-language Support**: i18next for regional languages

## Tech Stack

### Frontend
- React.js with Vite
- Tailwind CSS
- React Router
- Axios
- html5-qrcode (QR scanning)
- Chart.js (price graphs)
- i18next (localization)
- Ethers.js (blockchain interaction)

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer (file uploads)
- Socket.io (real-time updates)
- Ethers.js (blockchain service)

### Blockchain
- Solidity Smart Contracts
- Hardhat Development Framework
- Ethereum Sepolia / Polygon Testnet
- Ethers.js

## Setup Instructions

### Prerequisites
1. Node.js 20 LTS
2. MongoDB Atlas account
3. MetaMask wallet
4. Docker (for deployment)

### Environment Setup

The system will guide you through:
- MongoDB Atlas setup
- MetaMask wallet configuration
- Testnet ETH faucet
- Smart contract deployment

### Running the Project

```bash
# Start all services with Docker
docker-compose up

# Or run individually:
# Backend
cd server && npm run dev

# Frontend
cd client && npm run dev

# Blockchain local node
cd blockchain && npx hardhat node
```

## Smart Contract

The `ProduceTracker.sol` contract handles:
- Batch creation with unique IDs
- Ownership transfers
- Transaction history tracking
- Hash verification

## QR Code System

QR codes contain: `https://domain/verify/{batchId}`
Scanning opens the consumer verification page automatically.

## Verification Process

When a consumer scans a QR code:
1. Fetch batch data from MongoDB
2. Generate hash from current data
3. Compare with blockchain-stored hash
4. Display verification status (Verified/Tampered)

## License

MIT License
