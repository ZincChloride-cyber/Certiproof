import { expect } from "chai";
import { ethers } from "hardhat";

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

describe("CredentialSBT", function () {
  async function deployFixture() {
    const [admin, issuer, alice] = await ethers.getSigners();
    const Factory = await ethers.getContractFactory("CredentialSBT");
    const c = await Factory.deploy("Cred", "CRED", admin.address);
    await c.waitForDeployment();

    await c.grantRole(await c.ISSUER_ROLE(), issuer.address);

    return { c, admin, issuer, alice };
  }

  it("mints by issuer and prevents transfer", async () => {
    const { c, issuer, alice } = await deployFixture();
    const tx = await c.connect(issuer).mint(alice.address, "ipfs://meta/1", 0);
    const receipt = await tx.wait();
    const issuedLog = receipt!.logs.find((l: any) => (l as any).fragment?.name === "Issued");
    const tokenId = (issuedLog as any).args.tokenId as bigint;
    expect(await c.ownerOf(tokenId)).to.equal(alice.address);

    await expect(
      (c.connect(alice) as any)["safeTransferFrom(address,address,uint256)"](alice.address, issuer.address, tokenId)
    ).to.be.reverted;
  });

  it("revoke and validity checks", async () => {
    const { c, issuer, alice } = await deployFixture();
  const r = await (await c.connect(issuer).mint(alice.address, "ipfs://meta/1", 0)).wait();
  const tokenId = (r!.logs[0] as any).args.tokenId as bigint;

    expect(await c.isValid(tokenId)).to.equal(true);
    await c.connect(issuer).revoke(tokenId);
    expect(await c.isValid(tokenId)).to.equal(false);
  });

  it("expiry invalidates after time", async () => {
    const { c, issuer, alice } = await deployFixture();
  const now = (await ethers.provider.getBlock("latest"))!.timestamp;
  const r = await (await c.connect(issuer).mint(alice.address, "ipfs://meta/1", BigInt(now + 1000))).wait();
  const tokenId = (r!.logs[0] as any).args.tokenId as bigint;

    expect(await c.isValid(tokenId)).to.equal(true);
  await ethers.provider.send("evm_increaseTime", [2000]);
  await ethers.provider.send("evm_mine", []);
    expect(await c.isValid(tokenId)).to.equal(false);
  });

  it("owner can burn", async () => {
    const { c, issuer, alice } = await deployFixture();
  const r = await (await c.connect(issuer).mint(alice.address, "ipfs://meta/1", 0)).wait();
  const tokenId = (r!.logs[0] as any).args.tokenId as bigint;

    await c.connect(alice).burn(tokenId);
    await expect(c.ownerOf(tokenId)).to.be.reverted;
  });
});
