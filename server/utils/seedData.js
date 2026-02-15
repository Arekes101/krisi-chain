/**
 * Seed Data Script - Creates test data for demonstration
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { User, Batch, Transaction, QRCode } = require('../models');
const { generateBatchHash, generateTransactionHash } = require('./hashUtil');

// Sample data
const users = [
  {
    name: 'Ramesh Kumar',
    phone: '9876543210',
    role: 'farmer',
    walletAddress: '0x1234567890123456789012345678901234567890',
    location: 'Salem, Tamil Nadu',
    trustScore: 95
  },
  {
    name: 'Kumar Traders',
    phone: '9876543211',
    role: 'trader',
    walletAddress: '0x2345678901234567890123456789012345678901',
    location: 'Chennai, Tamil Nadu',
    trustScore: 88
  },
  {
    name: 'Siva Distributors',
    phone: '9876543212',
    role: 'trader',
    walletAddress: '0x3456789012345678901234567890123456789012',
    location: 'Bangalore, Karnataka',
    trustScore: 92
  },
  {
    name: 'FreshMart Stores',
    phone: '9876543213',
    role: 'retailer',
    walletAddress: '0x4567890123456789012345678901234567890123',
    location: 'Mumbai, Maharashtra',
    trustScore: 90
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/krishichain';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await User.deleteMany({});
    await Batch.deleteMany({});
    await Transaction.deleteMany({});
    await QRCode.deleteMany({});

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);

    const farmer = createdUsers.find(u => u.role === 'farmer');
    const trader1 = createdUsers.find(u => u.role === 'trader' && u.name === 'Kumar Traders');
    const trader2 = createdUsers.find(u => u.role === 'trader' && u.name === 'Siva Distributors');
    const retailer = createdUsers.find(u => u.role === 'retailer');

    // Create batch
    console.log('📦 Creating sample batch...');
    const batchId = `KRISHI${Date.now()}`;
    const harvestDate = new Date('2026-01-10');
    
    const batchData = {
      batchId,
      farmerId: farmer._id,
      cropType: 'Tomato',
      quantity: 1000,
      harvestDate,
      organic: true,
      pesticideUsed: false,
      farmLocation: 'Salem Farm, Tamil Nadu'
    };

    const blockchainHash = generateBatchHash(batchData);

    const batch = new Batch({
      ...batchData,
      images: [],
      blockchainHash,
      farmCoordinates: {
        latitude: 11.6643,
        longitude: 78.1460
      },
      currentOwner: farmer._id,
      currentOwnerWallet: farmer.walletAddress,
      status: 'active'
    });

    await batch.save();
    console.log(`✅ Created batch: ${batchId}`);

    // Create transactions
    console.log('💰 Creating transactions...');
    
    // Transaction 1: Farmer -> Trader 1
    const transaction1 = new Transaction({
      txId: `TXN${Date.now()}1`,
      batchId,
      sellerId: farmer._id,
      sellerWallet: farmer.walletAddress,
      buyerId: trader1._id,
      buyerWallet: trader1.walletAddress,
      price: 18000,
      quantity: 1000,
      location: 'Salem Market',
      coordinates: { latitude: 11.6643, longitude: 78.1460 },
      transportType: 'truck',
      storageCondition: 'cold',
      qualityGrade: 4,
      timestamp: new Date('2026-01-12'),
      txHash: '0xabc123def456'
    });
    await transaction1.save();

    // Update batch ownership
    batch.currentOwner = trader1._id;
    batch.currentOwnerWallet = trader1.walletAddress;
    await batch.save();

    // Transaction 2: Trader 1 -> Trader 2
    const transaction2 = new Transaction({
      txId: `TXN${Date.now()}2`,
      batchId,
      sellerId: trader1._id,
      sellerWallet: trader1.walletAddress,
      buyerId: trader2._id,
      buyerWallet: trader2.walletAddress,
      price: 26000,
      quantity: 1000,
      location: 'Chennai Warehouse',
      coordinates: { latitude: 13.0827, longitude: 80.2707 },
      transportType: 'truck',
      storageCondition: 'cold',
      qualityGrade: 4,
      timestamp: new Date('2026-01-15'),
      txHash: '0xdef789ghi012'
    });
    await transaction2.save();

    // Update batch ownership
    batch.currentOwner = trader2._id;
    batch.currentOwnerWallet = trader2.walletAddress;
    await batch.save();

    // Transaction 3: Trader 2 -> Retailer
    const transaction3 = new Transaction({
      txId: `TXN${Date.now()}3`,
      batchId,
      sellerId: trader2._id,
      sellerWallet: trader2.walletAddress,
      buyerId: retailer._id,
      buyerWallet: retailer.walletAddress,
      price: 34000,
      quantity: 1000,
      location: 'Bangalore Distribution Center',
      coordinates: { latitude: 12.9716, longitude: 77.5946 },
      transportType: 'van',
      storageCondition: 'normal',
      qualityGrade: 4,
      timestamp: new Date('2026-01-18'),
      txHash: '0xghi345jkl678'
    });
    await transaction3.save();

    // Update batch ownership
    batch.currentOwner = retailer._id;
    batch.currentOwnerWallet = retailer.walletAddress;
    await batch.save();

    console.log('✅ Created 3 transactions');

    // Generate consumer QR
    const QRCodeLib = require('qrcode');
    const qrHash = generateTransactionHash({
      batchId,
      retailerId: retailer._id,
      finalPrice: 48000,
      timestamp: Date.now()
    });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const verificationUrl = `${clientUrl}/verify/${batchId}`;
    const qrCodeDataUrl = await QRCodeLib.toDataURL(verificationUrl);

    const qrCode = new QRCode({
      qrId: `QR${Date.now()}`,
      batchId,
      generatedBy: retailer._id,
      finalPrice: 48000,
      expiryDate: new Date('2026-02-10'),
      qrHash,
      qrDataUrl: qrCodeDataUrl
    });

    await qrCode.save();
    console.log('✅ Generated consumer QR code');

    console.log('\n' + '='.repeat(60));
    console.log('🎉 SEED DATA CREATED SUCCESSFULLY!');
    console.log('='.repeat(60));
    console.log('\n📋 Test Data Summary:');
    console.log(`   - Farmers: 1`);
    console.log(`   - Traders: 2`);
    console.log(`   - Retailers: 1`);
    console.log(`   - Sample Batch: ${batchId}`);
    console.log(`   - Transactions: 3`);
    console.log('\n🔗 Sample Batch ID for testing:');
    console.log(`   ${batchId}`);
    console.log(`\n   Direct URL: ${clientUrl}/verify/${batchId}`);
    console.log('\n👤 Test User Credentials:');
    console.log('   Farmer: Ramesh Kumar (Phone: 9876543210)');
    console.log('   Trader: Kumar Traders (Phone: 9876543211)');
    console.log('   Retailer: FreshMart Stores (Phone: 9876543213)');
    console.log('\n' + '='.repeat(60));

    await mongoose.disconnect();
    console.log('\n✅ Database connection closed');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
};

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
