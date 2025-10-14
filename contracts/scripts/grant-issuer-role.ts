import { ethers } from "hardhat";

async function main() {
  const contractAddress = "0x01d6C118f575F42EDB02A3e7d10dbD98B3786467";
  const [deployer] = await ethers.getSigners();
  
  console.log("Deployer:", deployer.address);
  
  const contract = await ethers.getContractAt("CredentialSBT", contractAddress);
  
  // Get the ISSUER_ROLE
  const ISSUER_ROLE = await contract.ISSUER_ROLE();
  console.log("ISSUER_ROLE:", ISSUER_ROLE);
  
  // Grant issuer role to the deployer
  console.log("Granting issuer role to deployer...");
  const tx = await contract.grantRole(ISSUER_ROLE, deployer.address);
  await tx.wait();
  
  console.log("✅ Issuer role granted successfully!");
  
  // Verify the role
  const hasRole = await contract.hasRole(ISSUER_ROLE, deployer.address);
  console.log(`Has issuer role: ${hasRole}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
