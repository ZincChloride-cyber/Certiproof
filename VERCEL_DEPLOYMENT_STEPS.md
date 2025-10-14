# 🚀 Vercel Deployment Steps

## Quick Fix: Manual Configuration

Since the automated configuration is causing issues, here's the manual approach:

### Step 1: Go to Vercel Dashboard
1. Go to [vercel.com](https://vercel.com)
2. Find your CertiProof project
3. Go to **Settings** → **General**

### Step 2: Configure Root Directory
1. Find **"Root Directory"** setting
2. Change from `.` to `web`
3. Click **Save**

### Step 3: Set Environment Variables
Go to **Settings** → **Environment Variables** and add:

```
NEXT_PUBLIC_AMOY_RPC = https://rpc-amoy.polygon.technology
NEXT_PUBLIC_CONTRACT_ADDRESS = 0x01d6C118f575F42EDB02A3e7d10dbD98B3786467
NEXT_PUBLIC_WALLETCONNECT_ID = (your walletconnect project id)
```

### Step 4: Redeploy
1. Go to **Deployments** tab
2. Click **"Redeploy"** on the latest deployment
3. Or push a new commit to trigger deployment

## Alternative: Deploy from Web Directory Only

If you want to create a separate deployment:

1. Create a new GitHub repository
2. Copy only the `web` directory contents
3. Push to the new repository
4. Deploy from that repository

## Why This Works

- **Root Directory = "web"**: Tells Vercel to treat `web/` as the project root
- **No vercel.json needed**: Vercel auto-detects Next.js in the web directory
- **Environment variables**: Properly configured for the app
- **No contracts build**: Vercel ignores the contracts directory completely

## Expected Result

After these steps:
- ✅ Build will succeed
- ✅ Frontend will be accessible
- ✅ Smart contract integration will work
- ✅ Ready for hackathon demo
