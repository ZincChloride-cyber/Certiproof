# CertiProof - Polygon Testnet Setup Guide

## Project Overview
CertiProof is a certificate tokenization platform built on Polygon blockchain. It uses Soulbound Tokens (SBTs) to create non-transferable, verifiable digital certificates that can be issued, verified, and managed on the blockchain.

## Key Features
- **Soulbound Tokens (SBTs)**: Non-transferable ERC-721 tokens for certificates
- **Issuer Role Management**: Role-based access control for certificate issuance
- **Certificate Lifecycle**: Issue, revoke, expire, and burn certificates
- **Metadata Support**: IPFS or HTTPS URIs for certificate metadata
- **Expiry Management**: Optional expiration dates for certificates
- **Verification System**: On-chain validation of certificate status

## Architecture

### Smart Contract: CredentialSBT
- **Standard**: ERC-721 with Soulbound functionality
- **Access Control**: OpenZeppelin AccessControl for issuer roles
- **Functions**:
  - `mint()`: Issue new certificates (issuer only)
  - `revoke()`: Revoke existing certificates
  - `burn()`: Destroy certificates (owner or admin)
  - `isValid()`: Check certificate validity
  - `getCredential()`: Retrieve certificate data

### Frontend: Next.js + RainbowKit
- **Wallet Integration**: RainbowKit for wallet connectivity
- **Blockchain Interaction**: Wagmi + Viem for contract interactions
- **Network**: Polygon Amoy Testnet
- **Pages**:
  - Issue certificates
  - View dashboard
  - Verify certificates

## Setup Instructions

### 1. Environment Configuration

#### Backend (Smart Contracts)
1. Copy `contracts/.env.example` to `contracts/.env`
2. Fill in the required values:
   ```env
   AMOY_RPC_URL=https://rpc-amoy.polygon.technology
   PRIVATE_KEY=your_private_key_here
   NAME=CertiProof Credentials
   SYMBOL=CPCR
   ADMIN=your_admin_address_here
   ```

#### Frontend (Web App)
1. Copy `web/.env.example` to `web/.env.local`
2. Fill in the required values:
   ```env
   NEXT_PUBLIC_AMOY_RPC=https://rpc-amoy.polygon.technology
   NEXT_PUBLIC_CONTRACT_ADDRESS=your_deployed_contract_address_here
   NEXT_PUBLIC_WALLETCONNECT_ID=your_walletconnect_project_id_here
   ```

### 2. Polygon Amoy Testnet Setup

#### MetaMask Configuration
Add the Amoy testnet to MetaMask:
- **Network Name**: Polygon Amoy
- **RPC URL**: `https://rpc-amoy.polygon.technology`
- **Chain ID**: `80002`
- **Currency Symbol**: `POL`
- **Block Explorer**: `https://amoy.polygonscan.com/`

#### Get Test POL Tokens
1. Visit [Polygon Faucet](https://faucet.polygon.technology/)
2. Connect your wallet
3. Authenticate via Discord
4. Request test POL tokens

### 3. Deployment Steps

#### Deploy Smart Contract
```bash
cd contracts
npm install
npm run build
npm run deploy:amoy
```

#### Start Frontend
```bash
cd web
npm install
npm run dev
```

### 4. Certificate Tokenization Process

#### For Issuers:
1. Connect wallet to the web app
2. Navigate to "Issue Credential"
3. Enter recipient address and certificate metadata URI
4. Set optional expiration date
5. Mint the certificate as an SBT

#### For Recipients:
1. Connect wallet to view certificates
2. Navigate to "My Credentials" dashboard
3. View issued certificates with metadata
4. Generate verification links for sharing

#### For Verifiers:
1. Navigate to "Verify" page
2. Enter certificate ID or scan QR code
3. View certificate validity, expiration, and revocation status
4. Access metadata and issuer information

### 5. Smart Contract Functions

#### Core Functions:
- `mint(address to, string uri, uint64 expiresAt)`: Issue new certificate
- `revoke(uint256 tokenId)`: Revoke certificate
- `burn(uint256 tokenId)`: Destroy certificate
- `isValid(uint256 tokenId)`: Check validity
- `getCredential(uint256 tokenId)`: Get certificate data

#### Access Control:
- `DEFAULT_ADMIN_ROLE`: Full administrative access
- `ISSUER_ROLE`: Can mint and revoke certificates

### 6. Testing

#### Run Tests:
```bash
cd contracts
npm test
```

#### Test Coverage:
- ✅ Certificate minting and ownership
- ✅ Transfer prevention (Soulbound functionality)
- ✅ Revocation and validity checks
- ✅ Expiration handling
- ✅ Burn functionality

### 7. Security Features

- **Non-transferable**: Certificates cannot be transferred between addresses
- **Role-based Access**: Only authorized issuers can mint certificates
- **Revocation**: Certificates can be revoked by issuers or admins
- **Expiration**: Optional time-based expiration
- **Metadata Integrity**: IPFS or HTTPS URIs for certificate data

### 8. Network Configuration

#### Polygon Amoy Testnet Details:
- **Chain ID**: 80002
- **RPC URL**: https://rpc-amoy.polygon.technology
- **Explorer**: https://amoy.polygonscan.com/
- **Currency**: POL (testnet token)

#### Gas Optimization:
- Solidity version 0.8.24 with optimizer enabled
- ViaIR compilation for better gas efficiency
- OpenZeppelin contracts for security and efficiency

### 9. Troubleshooting

#### Common Issues:
1. **Insufficient Gas**: Ensure you have enough POL tokens
2. **Wrong Network**: Verify MetaMask is connected to Amoy testnet
3. **Invalid Private Key**: Check your .env file configuration
4. **Contract Not Deployed**: Run deployment script and update frontend address

#### Support Resources:
- [Polygon Documentation](https://docs.polygon.technology/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [RainbowKit Documentation](https://www.rainbowkit.com/docs/introduction)

## Next Steps

1. Deploy to Polygon Amoy testnet
2. Test all functionality thoroughly
3. Set up IPFS for metadata storage
4. Implement additional verification features
5. Consider mainnet deployment after testing

## Project Structure
```
certiproof/
├── contracts/          # Smart contract code
├── web/               # Frontend application
├── README.md          # Project documentation
└── POLYGON_SETUP_GUIDE.md  # This setup guide
```
