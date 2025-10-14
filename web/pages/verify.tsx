import Head from "next/head";
import { useState } from "react";
import { useReadContract } from "wagmi";
import { CREDENTIAL_ABI, CONTRACT_ADDRESS } from "../lib/contract";

export default function Verify() {
  const [tokenId, setTokenId] = useState<string>("1");
  const [isVerifying, setIsVerifying] = useState(false);

  const { data, refetch, isLoading, error } = useReadContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CREDENTIAL_ABI,
    functionName: "getCredential",
    args: [BigInt(tokenId)],
    query: { 
      enabled: !!CONTRACT_ADDRESS && !!tokenId && isVerifying,
      retry: false
    }
  });

  const handleVerify = async () => {
    if (!tokenId) return;
    setIsVerifying(true);
    await refetch();
  };

  const status = data ? (() => {
    const [cred, owner] = data as any;
    const now = Math.floor(Date.now() / 1000);
    const expired = Number(cred.expiresAt) !== 0 && now > Number(cred.expiresAt);
    const valid = !cred.revoked && !expired;
    return { owner, valid, revoked: cred.revoked as boolean, expired, uri: cred.uri as string };
  })() : null;

  return (
    <>
      <Head>
        <title>Verify | CertiProof</title>
      </Head>
      <div className="container space-y-6">
        <h1 className="text-xl font-semibold">Verify Credential</h1>
        
        <div className="card space-y-4">
          <div>
            <label className="label">Token ID</label>
            <input 
              className="input" 
              value={tokenId} 
              onChange={(e) => setTokenId(e.target.value)} 
              placeholder="Enter certificate token ID"
              type="number"
            />
          </div>
          
          <button 
            className="btn" 
            onClick={handleVerify}
            disabled={isLoading || !tokenId}
          >
            {isLoading ? "Verifying..." : "Verify Credential"}
          </button>
        </div>

        {error && (
          <div className="card bg-red-900/20 border-red-500">
            <p className="text-red-400">Error: {error.message}</p>
          </div>
        )}

        {status && (
          <div className="card space-y-3">
            <div className="text-lg font-medium">Credential #{tokenId}</div>
            <div className={`text-lg font-semibold ${status.valid ? "text-green-400" : "text-red-400"}`}>
              {status.valid ? "✅ Credential Verified" : "❌ Credential Invalid"}
            </div>
            <div className="space-y-2 text-sm">
              <div className="text-white/80">
                <span className="font-medium">Owner:</span> {status.owner}
              </div>
              <div className="text-white/80">
                <span className="font-medium">Revoked:</span> {status.revoked ? "Yes" : "No"}
              </div>
              <div className="text-white/80">
                <span className="font-medium">Expired:</span> {status.expired ? "Yes" : "No"}
              </div>
              <div className="text-white/80">
                <span className="font-medium">Metadata URI:</span> 
                <br />
                <span className="text-xs break-all">{status.uri}</span>
              </div>
            </div>
          </div>
        )}

        {!CONTRACT_ADDRESS && (
          <div className="card bg-yellow-900/20 border-yellow-500">
            <p className="text-yellow-400">Contract not configured. Please check environment variables.</p>
          </div>
        )}
      </div>
    </>
  );
}

export async function getServerSideProps() {
  return { props: {} };
}
