import Head from "next/head";
import { useState, useRef, useEffect } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CREDENTIAL_ABI, CONTRACT_ADDRESS } from "../lib/contract";

export default function Issue() {
  const { isConnected } = useAccount();
  const [to, setTo] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [image, setImage] = useState("");
  const [imagePreview, setImagePreview] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [expiresInDays, setExpiresInDays] = useState<number>(0);
  const [status, setStatus] = useState<string>("");

  const { data: hash, isPending, writeContract, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed, error: receiptError } = useWaitForTransactionReceipt({ hash });

  // Reset status when transaction state changes
  useEffect(() => {
    if (isPending) setStatus("Waiting for wallet confirmation...");
    else if (isConfirming) setStatus("Transaction confirming...");
    else if (isConfirmed) setStatus("Credential issued successfully!");
    else if (error) setStatus(`Error: ${error.message}`);
    else if (receiptError) setStatus(`Receipt error: ${receiptError.message}`);
  }, [isPending, isConfirming, isConfirmed, error, receiptError]);

  function handleImageDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target?.result as string);
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target?.result as string);
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!CONTRACT_ADDRESS) return setStatus("Contract not configured");

    // Optionally upload metadata to IPFS via Web3.Storage
    let uri = "";
    const token = process.env.NEXT_PUBLIC_WEB3_STORAGE_TOKEN;
    const metadata = {
      name: title,
      description: desc,
      image: image || "",
    };
    if (token) {
      try {
        const res = await fetch("https://api.web3.storage/upload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify(metadata)
        });
        if (!res.ok) throw new Error("Upload failed");
        const data = await res.json();
        uri = `ipfs://${data.cid}`;
      } catch (err) {
        console.error(err);
        setStatus("IPFS upload failed, using data URI");
      }
    }
    if (!uri) {
      uri = `data:application/json,${encodeURIComponent(JSON.stringify(metadata))}`;
    }

    const expiresAt = expiresInDays > 0 ? BigInt(Math.floor(Date.now() / 1000) + expiresInDays * 86400) : 0n;

    try {
      setStatus("Preparing transaction...");
      writeContract({
        address: CONTRACT_ADDRESS as `0x${string}`,
        abi: CREDENTIAL_ABI,
        functionName: "mint",
        args: [to as `0x${string}`, uri, expiresAt]
      });
    } catch (e: any) {
      console.error(e);
      setStatus(`Transaction failed: ${e?.message || 'Unknown error'}`);
    }
  }

  return (
    <>
      <Head>
        <title>Issue | CertiProof</title>
      </Head>
      <div className="container space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Issue Credential</h1>
          <ConnectButton />
        </header>

        {!isConnected ? (
          <p>Connect wallet to issue.</p>
        ) : (
          <form onSubmit={handleSubmit} className="card space-y-3">
            <div>
              <label className="label">Recipient Address</label>
              <input className="input" value={to} onChange={(e) => setTo(e.target.value)} placeholder="0x..." required />
            </div>
            <div>
              <label className="label">Title</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="AI Course Certificate" />
            </div>
            <div>
              <label className="label">Description</label>
              <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
            </div>
            <div>
              <label className="label">Certificate Image (optional)</label>
              <div
                className="input flex flex-col items-center justify-center border-dashed border-2 border-purple-400 py-6 cursor-pointer mb-2"
                onDrop={handleImageDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                style={{ minHeight: "120px" }}
              >
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="max-h-32 mb-2" />
                ) : (
                  <span className="text-white/60">Drag & drop or click to select image</span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  style={{ display: "none" }}
                  onChange={handleImageSelect}
                />
              </div>
              {imagePreview && <span className="text-white/70">Image selected</span>}
            </div>
            <div>
              <label className="label">Expires in days (0 = never)</label>
              <input className="input" type="number" value={expiresInDays} onChange={(e) => setExpiresInDays(parseInt(e.target.value || "0"))} />
            </div>
            <div className="flex items-center gap-3">
              <button className="btn" type="submit" disabled={isPending || isConfirming}>Mint</button>
              {isPending && <span>Waiting for wallet...</span>}
              {isConfirming && <span>Confirming...</span>}
              {isConfirmed && <span>Issued!</span>}
              {status && <span className="text-white/70">{status}</span>}
            </div>
          </form>
        )}
      </div>
    </>
  );
}
