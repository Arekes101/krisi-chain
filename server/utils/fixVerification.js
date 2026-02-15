/**
 * Fix Verification Script - Records existing batches on blockchain
 * Run with: node utils/fixVerification.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { Batch } = require('../models');
const blockchainService = require('../services/blockchainService');
const { generateBatchHash } = require('./hashUtil');

const fixBatchVerification = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGO_URI;
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Get all batches
    const batches = await Batch.find({});
    console.log(`\n📦 Found ${batches.length} batches to fix\n`);

    for (const batch of batches) {
      console.log(`Processing batch: ${batch.batchId}`);
      
      try {
        // Generate hash
        const hash = generateBatchHash(batch);
        
        // Check if already on blockchain
        const exists = await blockchainService.batchExistsOnChain(batch.batchId);
        
        if (exists) {
          console.log(`  ✅ Already on blockchain`);
          // Update hash if different
          if (batch.blockchainHash !== hash) {
            batch.blockchainHash = hash;
            await batch.save();
            console.log(`  📝 Updated hash in database`);
          }
        } else {
          // Create on blockchain
          console.log(`  ⛓️  Recording on blockchain...`);
          const tx = await blockchainService.createBatchOnChain(
            batch.batchId,
            batch.cropType,
            batch.farmLocation,
            Math.floor(new Date(batch.harvestDate).getTime() / 1000),
            hash
          );
          
          if (tx) {
            batch.blockchainHash = hash;
            await batch.save();
            console.log(`  ✅ Recorded! Tx: ${tx.txHash}`);
          }
        }
      } catch (error) {
        console.error(`  ❌ Error: ${error.message}`);
      }
      console.log('');
    }

    console.log('\n🎉 Done! All batches processed.');
    console.log('\nNow when you view batches, they should show as VERIFIED ✅');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

fixBatchVerification();
