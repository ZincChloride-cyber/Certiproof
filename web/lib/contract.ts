import abi from "./abi/CredentialSBT.abi.json";

export const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "";
export const CREDENTIAL_ABI = abi as any;
