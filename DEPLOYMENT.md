# Deployment Configuration for KrishiChain

## Services Overview

| Service | Purpose | URL |
|---------|---------|-----|
| **Frontend** | React app | Vercel |
| **Backend** | Node.js API | Render.com |
| **Database** | MongoDB | MongoDB Atlas |
| **Blockchain** | Smart contracts | Polygon Mumbai |

## Prerequisites

1. GitHub account
2. MongoDB Atlas account (free)
3. MetaMask wallet
4. Render.com account (free)
5. Vercel account (free)

## Step 1: Setup MongoDB Atlas (Free Database)

1. Go to https://www.mongodb.com/atlas/database
2. Sign up for free tier
3. Create a new cluster (free tier - M0)
4. Click "Database Access" → "Add New Database User"
   - Create username and password (SAVE THESE!)
5. Click "Network Access" → "Add IP Address" → "Allow Access from Anywhere" (0.0.0.0/0)
6. Click "Clusters" → "Connect" → "Drivers" → "Node.js"
7. Copy the connection string, replace `<password>` with your password
   - Looks like: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/krishichain?retryWrites=true&w=majority`

## Step 2: Setup MetaMask and Get Testnet ETH

1. Install MetaMask browser extension
2. Create/import wallet
3. Add Polygon Mumbai Testnet:
   - Network Name: Mumbai Testnet
   - RPC URL: https://rpc-mumbai.maticvigil.com
   - Chain ID: 80001
   - Currency Symbol: MATIC
4. Get free MATIC from faucet: https://faucet.polygon.technology/

## Step 3: Deploy Smart Contract

### Option A: Use Our Pre-deployed Contract (Quickest)
Contract Address: `0x206F4a02A578F36Bd599076431cF947B6B943087` (Mumbai Testnet)

### Option B: Deploy Your Own Contract

```bash
cd blockchain
npm install
npx hardhat run scripts/deploy.js --network mumbai
```

Save the deployed contract address!

## Step 4: Deploy Backend to Render.com

### A. Prepare Backend

1. Create `render.yaml` in root directory:

```yaml
services:
  - type: web
    name: krishichain-server
    env: node
    buildCommand: cd server && npm install
    startCommand: cd server && npm start
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000
      - key: MONGO_URI
        sync: false
      - key: JWT_SECRET
        generateValue: true
      - key: CONTRACT_ADDRESS
        value: 0x206F4a02A578F36Bd599076431cF947B6B943087
      - key: RPC_URL
        value: https://rpc-mumbai.maticvigil.com
      - key: PRIVATE_KEY
        sync: false
      - key: CLIENT_URL
        value: YOUR_VERCEL_URL_HERE
```

### B. Deploy to Render

1. Go to https://render.com
2. Sign up with GitHub
3. Click "New +" → "Blueprint"
4. Connect your GitHub repo
5. Render will detect `render.yaml`
6. Set environment variables:
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `PRIVATE_KEY`: Your MetaMask private key (from account details)
   - `CLIENT_URL`: Will update after Vercel deployment
7. Click "Apply"

**⚠️ IMPORTANT: Never share your PRIVATE_KEY!**

## Step 5: Deploy Frontend to Vercel

### A. Prepare Frontend

Create `vercel.json` in client directory:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### B. Deploy to Vercel

1. Go to https://vercel.com
2. Sign up with GitHub
3. Click "Add New Project"
4. Import your GitHub repo
5. Set root directory to `client`
6. Environment Variables:
   - `VITE_API_URL`: Your Render backend URL + `/api`
     - Example: `https://krishichain-server.onrender.com/api`
   - `VITE_CONTRACT_ADDRESS`: `0x206F4a02A578F36Bd599076431cF947B6B943087`
7. Click "Deploy"

## Step 6: Update Backend CORS

After Vercel deployment, update your Render environment variable:
- `CLIENT_URL`: Your Vercel URL (e.g., `https://krishichain.vercel.app`)

Then redeploy backend on Render.

## Environment Variables Summary

### Backend (.env on Render)
```
PORT=10000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/krishichain?retryWrites=true&w=majority
JWT_SECRET=your-generated-secret
CONTRACT_ADDRESS=0x206F4a02A578F36Bd599076431cF947B6B943087
RPC_URL=https://rpc-mumbai.maticvigil.com
PRIVATE_KEY=your-metamask-private-key
CLIENT_URL=https://your-app.vercel.app
```

### Frontend (.env on Vercel)
```
VITE_API_URL=https://your-backend.onrender.com/api
VITE_CONTRACT_ADDRESS=0x206F4a02A578F36Bd599076431cF947B6B943087
```

## Testing Your Deployment

1. Visit your Vercel URL
2. Register a new user
3. Create a batch
4. Check if it appears in your dashboard
5. Scan the QR code to verify

## Troubleshooting

### Backend not connecting to MongoDB
- Check IP whitelist in MongoDB Atlas (should be 0.0.0.0/0)
- Verify MONGO_URI has correct password

### Blockchain transactions failing
- Ensure you have Mumbai testnet MATIC
- Verify PRIVATE_KEY is correct
- Check CONTRACT_ADDRESS matches Mumbai deployment

### CORS errors
- Update CLIENT_URL in Render with your exact Vercel URL
- Redeploy backend after updating env vars

## Cost Breakdown

| Service | Monthly Cost |
|---------|-------------|
| MongoDB Atlas | $0 (512MB free) |
| Render.com | $0 (sleeps after 15 min inactivity) |
| Vercel | $0 (unlimited) |
| Polygon Mumbai | $0 (testnet) |
| **Total** | **$0** |

## Next Steps

Once everything works:
1. Document your deployed URLs
2. Add them to your project report
3. Share with friends to test
4. Consider upgrading to mainnet for production (costs ~$20-50)

## Support

If you encounter issues:
1. Check Render logs (Dashboard → Service → Logs)
2. Check Vercel logs (Dashboard → Project → Functions)
3. Verify all environment variables are set correctly
