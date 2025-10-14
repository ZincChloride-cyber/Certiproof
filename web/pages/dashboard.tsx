import Head from "next/head";
import { useAccount, useReadContract, useSignMessage } from "wagmi";
import { CREDENTIAL_ABI, CONTRACT_ADDRESS } from "../lib/contract";
import { useMemo, useState } from "react";
import QRCode from "qrcode";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Dashboard() {
  const { address, isConnected } = useAccount();
  const [tokenIdInput, setTokenIdInput] = useState("1");
  const [qr, setQr] = useState<string>("");
  const { signMessageAsync } = useSignMessage();

  // For demo: read a single token by id; in production you might index events or subgraph
  const { data, refetch } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CREDENTIAL_ABI,
    functionName: "getCredential",
    args: [BigInt(tokenIdInput || "1")],
    query: { 
      enabled: !!CONTRACT_ADDRESS && isConnected && typeof window !== 'undefined',
      retry: false
    }
  });

  const info = useMemo(() => {
    if (!data) return null as any;
    const [cred, owner] = data as any;
    return { uri: cred.uri as string, issuedAt: Number(cred.issuedAt), expiresAt: Number(cred.expiresAt), revoked: cred.revoked as boolean, owner: owner as string };
  }, [data]);

  async function generateQR() {
    const url = `${window.location.origin}/verify?tokenId=${tokenIdInput}`;
    const dataUrl = await QRCode.toDataURL(url);
    setQr(dataUrl);
  }

  async function signOwnership() {
    if (!address) return;
    const msg = `I attest I own credential #${tokenIdInput} at ${new Date().toISOString()}`;
    const sig = await signMessageAsync({ message: msg });
    const payload = { tokenId: tokenIdInput, owner: address, message: msg, signature: sig };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `credential-${tokenIdInput}-proof.json`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Head>
        <title>Dashboard | CertiProof</title>
      </Head>
      <div className="container space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">My Credentials</h1>
          <ConnectButton />
        </header>

        {!isConnected ? (
          <p>Connect wallet to view.</p>
        ) : (
          <div className="card space-y-3">
            <div>
              <label className="label">Token ID</label>
              <input className="input" value={tokenIdInput} onChange={(e) => setTokenIdInput(e.target.value)} />
              <button className="btn mt-2" onClick={() => refetch()}>Load</button>
            </div>
            {info && (
              <div>
                <div className="text-white/80">Owner: {info.owner}</div>
                <div className="text-white/80">URI: {info.uri}</div>
                <div className="text-white/80">Issued: {new Date(info.issuedAt * 1000).toLocaleString()}</div>
                <div className="text-white/80">Expires: {info.expiresAt ? new Date(info.expiresAt * 1000).toLocaleString() : "Never"}</div>
                <div className="text-white/80">Revoked: {info.revoked ? "Yes" : "No"}</div>
              </div>
            )}
            <div className="flex gap-3 items-center">
              <button className="btn" onClick={generateQR}>Generate Share QR</button>
              <button className="btn" onClick={signOwnership}>Sign Ownership</button>
              {qr && <img src={qr} alt="QR" className="h-32 w-32" />}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export async function getServerSideProps() {
  return { props: {} };
}
