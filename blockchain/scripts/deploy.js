const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Deploying ProduceTracker contract...");
  
  // Get the contract factory
  const ProduceTracker = await hre.ethers.getContractFactory("ProduceTracker");
  
  // Deploy the contract
  const produceTracker = await ProduceTracker.deploy();
  
  // Wait for deployment to complete (Hardhat v6+ API)
  await produceTracker.waitForDeployment();
  
  // Get the contract address (Hardhat v6+ API)
  const contractAddress = await produceTracker.getAddress();
  
  console.log("\n✅ Contract deployed successfully!");
  console.log("Contract Address:", contractAddress);
  console.log("\n📋 Copy this address to your .env files:");
  console.log(`CONTRACT_ADDRESS=${contractAddress}`);
  console.log("\n🔍 View on Etherscan:");
  
  // Get network info
  const network = await hre.ethers.provider.getNetwork();
  const networkName = network.name === 'unknown' ? 'localhost' : network.name;
  const chainId = network.chainId;
  
  console.log(`Network: ${networkName} (Chain ID: ${chainId})`);
  
  if (chainId === 11155111n) {
    console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
  } else if (chainId === 1n) {
    console.log(`https://etherscan.io/address/${contractAddress}`);
  } else if (chainId === 137n) {
    console.log(`https://polygonscan.com/address/${contractAddress}`);
  } else {
    console.log("Local network - no explorer available");
  }
  
  // Save address to file for easy reference
  const addressFile = path.join(__dirname, "..", "contract-address.txt");
  fs.writeFileSync(
    addressFile,
    `Contract deployed at: ${contractAddress}\n` +
    `Network: ${networkName}\n` +
    `Chain ID: ${chainId}\n` +
    `Deployment time: ${new Date().toISOString()}\n`
  );
  
  // Also save to JSON for programmatic access
  const addressJson = path.join(__dirname, "..", "contract-address.json");
  fs.writeFileSync(
    addressJson,
    JSON.stringify({
      address: contractAddress,
      network: networkName,
      chainId: Number(chainId),
      deployedAt: new Date().toISOString()
    }, null, 2)
  );
  
  console.log(`\n📝 Address saved to: ${addressFile}`);
  
  return contractAddress;
}

main()
  .then((address) => {
    console.log("\n🎉 Deployment complete!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n❌ Deployment failed:", error);
    process.exit(1);
  });
