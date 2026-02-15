/**
 * Blockchain Service - Handles all blockchain interactions
 * Uses Ethers.js to interact with the smart contract
 */
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Contract ABI - compiled from ProduceTracker.sol
const CONTRACT_ABI = [
  {
    "inputs": [
      {"internalType": "string", "name": "_batchId", "type": "string"},
      {"internalType": "string", "name": "_hash", "type": "string"}
    ],
    "name": "verifyBatch",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "string", "name": "_batchId", "type": "string"},
      {"internalType": "string", "name": "_cropType", "type": "string"},
      {"internalType": "string", "name": "_farmLocation", "type": "string"},
      {"internalType": "uint256", "name": "_harvestDate", "type": "uint256"},
      {"internalType": "string", "name": "_hash", "type": "string"}
    ],
    "name": "createBatch",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "string", "name": "_batchId", "type": "string"},
      {"internalType": "address", "name": "_newOwner", "type": "address"},
      {"internalType": "uint256", "name": "_price", "type": "uint256"},
      {"internalType": "uint256", "name": "_quantity", "type": "uint256"},
      {"internalType": "string", "name": "_location", "type": "string"},
      {"internalType": "string", "name": "_txHash", "type": "string"}
    ],
    "name": "transferOwnership",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "string", "name": "_batchId", "type": "string"}],
    "name": "getBatch",
    "outputs": [{
      "components": [
        {"internalType": "string", "name": "batchId", "type": "string"},
        {"internalType": "address", "name": "owner", "type": "address"},
        {"internalType": "address", "name": "farmer", "type": "address"},
        {"internalType": "string", "name": "cropType", "type": "string"},
        {"internalType": "string", "name": "farmLocation", "type": "string"},
        {"internalType": "uint256", "name": "harvestDate", "type": "uint256"},
        {"internalType": "string", "name": "hash", "type": "string"},
        {"internalType": "bool", "name": "exists", "type": "bool"}
      ],
      "internalType": "struct ProduceTracker.Batch",
      "name": "",
      "type": "tuple"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "string", "name": "_batchId", "type": "string"}],
    "name": "getBatchHistory",
    "outputs": [{
      "components": [
        {"internalType": "address", "name": "from", "type": "address"},
        {"internalType": "address", "name": "to", "type": "address"},
        {"internalType": "uint256", "name": "price", "type": "uint256"},
        {"internalType": "uint256", "name": "quantity", "type": "uint256"},
        {"internalType": "uint256", "name": "timestamp", "type": "uint256"},
        {"internalType": "string", "name": "location", "type": "string"},
        {"internalType": "string", "name": "txHash", "type": "string"}
      ],
      "internalType": "struct ProduceTracker.Transaction[]",
      "name": "",
      "type": "tuple[]"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "string", "name": "_batchId", "type": "string"}],
    "name": "doesBatchExist",
    "outputs": [{"internalType": "bool", "name": "", "type": "bool"}],
    "stateMutability": "view",
    "type": "function"
  }
];

class BlockchainService {
  constructor() {
    this.provider = null;
    this.contract = null;
    this.wallet = null;
    this.initialize();
  }

  initialize() {
    try {
      const rpcUrl = process.env.RPC_URL || 'http://localhost:8545';
      const contractAddress = process.env.CONTRACT_ADDRESS;
      const privateKey = process.env.PRIVATE_KEY;

      // Initialize provider
      this.provider = new ethers.JsonRpcProvider(rpcUrl);

      // Initialize wallet if private key provided
      if (privateKey) {
        this.wallet = new ethers.Wallet(privateKey, this.provider);
      }

      // Initialize contract if address provided
      if (contractAddress) {
        this.contract = new ethers.Contract(
          contractAddress,
          CONTRACT_ABI,
          this.wallet || this.provider
        );
      }

      console.log('Blockchain service initialized');
    } catch (error) {
      console.error('Failed to initialize blockchain service:', error.message);
    }
  }

  /**
   * Create a batch on the blockchain
   * @param {string} batchId - Unique batch identifier
   * @param {string} cropType - Type of crop
   * @param {string} farmLocation - Farm location
   * @param {number} harvestDate - Harvest timestamp
   * @param {string} hash - Data hash
   * @returns {Promise<Object>} Transaction receipt
   */
  async createBatchOnChain(batchId, cropType, farmLocation, harvestDate, hash) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const tx = await this.contract.createBatch(
        batchId,
        cropType,
        farmLocation,
        harvestDate,
        hash
      );

      const receipt = await tx.wait();
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error creating batch on chain:', error);
      throw error;
    }
  }

  /**
   * Transfer ownership on the blockchain
   * @param {string} batchId - Batch identifier
   * @param {string} newOwnerAddress - New owner's wallet address
   * @param {number} price - Transaction price
   * @param {number} quantity - Quantity transferred
   * @param {string} location - Transfer location
   * @returns {Promise<Object>} Transaction receipt
   */
  async transferOwnershipOnChain(batchId, newOwnerAddress, price, quantity, location) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const txHash = `tx_${Date.now()}`;
      const tx = await this.contract.transferOwnership(
        batchId,
        newOwnerAddress,
        ethers.parseEther(price.toString()),
        quantity,
        location,
        txHash
      );

      const receipt = await tx.wait();
      return {
        success: true,
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber
      };
    } catch (error) {
      console.error('Error transferring ownership on chain:', error);
      throw error;
    }
  }

  /**
   * Verify batch hash on blockchain
   * @param {string} batchId - Batch identifier
   * @param {string} hash - Hash to verify
   * @returns {Promise<boolean>} Verification result
   */
  async verifyBatchOnChain(batchId, hash) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const isValid = await this.contract.verifyBatch(batchId, hash);
      return isValid;
    } catch (error) {
      console.error('Error verifying batch on chain:', error);
      throw error;
    }
  }

  /**
   * Get batch data from blockchain
   * @param {string} batchId - Batch identifier
   * @returns {Promise<Object>} Batch data
   */
  async getBatchFromChain(batchId) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const batch = await this.contract.getBatch(batchId);
      return {
        batchId: batch.batchId,
        owner: batch.owner,
        farmer: batch.farmer,
        cropType: batch.cropType,
        farmLocation: batch.farmLocation,
        harvestDate: Number(batch.harvestDate),
        hash: batch.hash,
        exists: batch.exists
      };
    } catch (error) {
      console.error('Error getting batch from chain:', error);
      throw error;
    }
  }

  /**
   * Get batch transaction history from blockchain
   * @param {string} batchId - Batch identifier
   * @returns {Promise<Array>} Transaction history
   */
  async getBatchHistoryFromChain(batchId) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      const history = await this.contract.getBatchHistory(batchId);
      return history.map(tx => ({
        from: tx.from,
        to: tx.to,
        price: ethers.formatEther(tx.price),
        quantity: Number(tx.quantity),
        timestamp: Number(tx.timestamp),
        location: tx.location,
        txHash: tx.txHash
      }));
    } catch (error) {
      console.error('Error getting batch history from chain:', error);
      throw error;
    }
  }

  /**
   * Check if batch exists on blockchain
   * @param {string} batchId - Batch identifier
   * @returns {Promise<boolean>} Exists status
   */
  async batchExistsOnChain(batchId) {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized');
      }

      return await this.contract.doesBatchExist(batchId);
    } catch (error) {
      console.error('Error checking batch existence:', error);
      throw error;
    }
  }
}

module.exports = new BlockchainService();
