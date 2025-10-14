import Head from "next/head";
import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";

export default function Home() {
  return (
    <>
      <Head>
        <title>CertiProof</title>
      </Head>
      <div className="container space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">CertiProof</h1>
          <ConnectButton />
        </header>
        <div className="grid md:grid-cols-3 gap-4">
          <Link href="/issue" className="card">
            <h3 className="text-lg font-medium mb-1">Issue Credential</h3>
            <p className="text-white/70">Mint a new credential SBT to a recipient wallet.</p>
          </Link>
          <Link href="/dashboard" className="card">
            <h3 className="text-lg font-medium mb-1">My Credentials</h3>
            <p className="text-white/70">View your credentials and share verification links.</p>
          </Link>
          <Link href="/verify" className="card">
            <h3 className="text-lg font-medium mb-1">Verify</h3>
            <p className="text-white/70">Check if a credential is valid, revoked, or expired.</p>
          </Link>
        </div>
      </div>
    </>
  );
}
