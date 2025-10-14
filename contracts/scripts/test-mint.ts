import { ethers } from "hardhat";

async function main() {
  const contractAddress = "0x01d6C118f575F42EDB02A3e7d10dbD98B3786467";
  const [deployer] = await ethers.getSigners();
  const recipient = deployer; // Use deployer as recipient for testing
  
  console.log("Deployer:", deployer.address);
  console.log("Recipient:", recipient.address);
  
  const contract = await ethers.getContractAt("CredentialSBT", contractAddress);
  
  // Mint a test certificate
  const testUri = "https://example.com/certificate/metadata.json";
  const expiresAt = 0; // No expiration
  
  console.log("Minting test certificate...");
  const tx = await contract.mint(recipient.address, testUri, expiresAt);
  const receipt = await tx.wait();
  
  // Get the token ID from the event
  const issuedEvent = receipt?.logs.find((log: any) => {
    try {
      const parsed = contract.interface.parseLog(log);
      return parsed?.name === "Issued";
    } catch {
      return false;
    }
  });
  
  if (issuedEvent) {
    const parsed = contract.interface.parseLog(issuedEvent);
    const tokenId = parsed?.args.tokenId;
    console.log(`✅ Certificate minted successfully!`);
    console.log(`Token ID: ${tokenId}`);
    console.log(`Recipient: ${recipient.address}`);
    console.log(`Metadata URI: ${testUri}`);
    
    // Check validity
    const isValid = await contract.isValid(tokenId);
    console.log(`Certificate valid: ${isValid}`);
    
    // Get credential details
    const [credential, owner] = await contract.getCredential(tokenId);
    console.log(`Owner: ${owner}`);
    console.log(`Issued at: ${new Date(Number(credential.issuedAt) * 1000)}`);
    console.log(`Expires at: ${credential.expiresAt === 0 ? "Never" : new Date(Number(credential.expiresAt) * 1000)}`);
    console.log(`Revoked: ${credential.revoked}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
