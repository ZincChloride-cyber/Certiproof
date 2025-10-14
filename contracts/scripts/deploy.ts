import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const name = process.env.NAME || "CertiProof Credentials";
  const symbol = process.env.SYMBOL || "CPCR";
  const admin = process.env.ADMIN || deployer.address;

  const Factory = await ethers.getContractFactory("CredentialSBT");
  const contract = await Factory.deploy(name, symbol, admin);
  // ethers v6 style - ensure deployment is mined
  await contract.waitForDeployment();
  const addr = await contract.getAddress();

  console.log("CredentialSBT deployed to:", addr);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
