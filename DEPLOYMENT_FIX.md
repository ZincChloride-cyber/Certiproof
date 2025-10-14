# 🚀 Vercel Deployment Fix

## Problem
Vercel is trying to build the entire project including smart contracts, but it should only build the frontend.

## Solution Options

### Option 1: Deploy from web directory only
1. Go to Vercel dashboard
2. Import project from GitHub
3. Set **Root Directory** to `web`
4. This tells Vercel to treat `web/` as the project root

### Option 2: Use Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from web directory
cd web
vercel --prod
```

### Option 3: Create separate repository
1. Create new GitHub repository for frontend only
2. Copy web directory contents
3. Deploy from that repository

## Recommended: Option 1 (Root Directory)
This is the simplest fix:
1. Go to Vercel project settings
2. Find "Root Directory" setting
3. Change from "." to "web"
4. Redeploy

## Environment Variables to Set in Vercel:
- `NEXT_PUBLIC_AMOY_RPC`: `https://rpc-amoy.polygon.technology`
- `NEXT_PUBLIC_CONTRACT_ADDRESS`: `0x01d6C118f575F42EDB02A3e7d10dbD98B3786467`
- `NEXT_PUBLIC_WALLETCONNECT_ID`: (your WalletConnect project ID)
