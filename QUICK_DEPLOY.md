# 🚀 KrishiChain Quick Deploy Guide

## FREE Deployment - Complete in 30 minutes

---

## Step 1: Push to GitHub

```bash
# Initialize git (if not already)
git init
git add .
git commit -m "Initial commit - KrishiChain"

# Create GitHub repo and push
git remote add origin https://github.com/YOUR_USERNAME/krishichain.git
git branch -M main
git push -u origin main
```

---

## Step 2: Setup MongoDB Atlas (Free)

1. Go to: https://www.mongodb.com/atlas/database
2. Sign up → Create Free Cluster
3. Database Access → Add User (SAVE PASSWORD!)
4. Network Access → Add IP → 0.0.0.0/0
5. Clusters → Connect → Drivers → Copy connection string
6. Replace `<password>` with your password

---

## Step 3: Deploy Backend (Render.com - Free)

1. Go to: https://render.com
2. Sign in with GitHub
3. New → Blueprint
4. Select your GitHub repo
5 detects. Render `render.yaml` automatically
6. Add these Environment Variables:
   - `MONGO_URI`: Your MongoDB connection string
   - `PRIVATE_KEY`: Your MetaMask private key
   - `CLIENT_URL`: (skip for now, add later)
7. Click "Apply"

**Wait for deployment to complete! Copy the Render URL.**

---

## Step 4: Deploy Frontend (Vercel - Free)

1. Go to: https://vercel.com
2. Sign in with GitHub
3. Add New Project → Import your repo
4. Set Root Directory: `client`
5. Add Environment Variables:
   - `VITE_API_URL`: `https://YOUR-RENDER-URL.onrender.com/api`
   - `VITE_CONTRACT_ADDRESS`: `0x206F4a02A578F36Bd599076431cF947B6B943087`
6. Click Deploy

**Wait for deployment! Copy the Vercel URL.**

---

## Step 5: Connect Frontend to Backend

1. Go to: https://render.com/dashboard
2. Click your krishichain-server service
3. Environment → Add Environment Variable:
   - Key: `CLIENT_URL`
   - Value: Your Vercel URL (e.g., `https://krishichain.vercel.app`)
4. Click "Deploy" to trigger a new deployment

---

## Step 6: Get Testnet MATIC (Free)

1. Install MetaMask browser extension
2. Add Polygon Mumbai:
   - Network: Mumbai Testnet
   - RPC: https://rpc-mumbai.maticvigil.com
   - Chain ID: 80001
   - Symbol: MATIC
3. Get free MATIC: https://faucet.polygon.technology/
4. Paste your wallet address → Get Test MATIC

---

## ✅ Test Your App!

1. Open your Vercel URL
2. Register/Login
3. Create a batch
4. Generate QR code
5. View in consumer verification

---

## URLs Format

| Service | URL Format |
|---------|------------|
| Frontend | `https://krishichain-xxxxx.vercel.app` |
| Backend | `https://krishichain-server-xxxxx.onrender.com` |
| API | `https://krishichain-server-xxxxx.onrender.com/api` |

---

## Need Help?

- **MongoDB Issues**: Check IP whitelist is 0.0.0.0/0
- **Backend Issues**: Check Render logs
- **Blockchain Issues**: Ensure you have Mumbai MATIC
- **CORS Issues**: Make sure CLIENT_URL is set correctly

---

## Cost: $0/month ✅

| Service | Cost |
|---------|------|
| MongoDB Atlas | Free (512MB) |
| Render.com | Free |
| Vercel | Free |
| Polygon Mumbai | Free (testnet) |
