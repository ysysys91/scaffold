"use client";

import { useMemo } from "react";
import type { Address } from "viem";
import { useAccount, useChainId, useReadContract, useWaitForTransactionReceipt, useWriteContract } from "wagmi";
import { sepolia } from "wagmi/chains";
import deployedContracts from "~~/contracts/deployedContracts";

function shortAddress(address?: string) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export default function CounterPage() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();

  const contractInfo = useMemo(() => {
    const networkContracts = deployedContracts[chainId as keyof typeof deployedContracts];
    return networkContracts?.Counter;
  }, [chainId]);

  const contractAddress = contractInfo?.address as Address | undefined;
  const contractAbi = contractInfo?.abi;

  const { data: counterValue, refetch: refetchCounter } = useReadContract({
    address: contractAddress,
    abi: contractAbi,
    functionName: "getCounter",
    query: {
      enabled: !!contractAddress && !!contractAbi,
    },
  });

  const { data: ownerAddress, refetch: refetchOwner } = useReadContract({
    address: contractAddress,
    abi: contractAbi,
    functionName: "owner",
    query: {
      enabled: !!contractAddress && !!contractAbi,
    },
  });

  const { writeContract, data: hash, isPending: isWritePending, error: writeError } = useWriteContract();

  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash,
    query: {
      enabled: !!hash,
    },
  });

  const isOwner = address && ownerAddress && address.toLowerCase() === (ownerAddress as string).toLowerCase();

  const refreshAll = async () => {
    await refetchCounter();
    await refetchOwner();
  };

  const handleIncrement = async () => {
    if (!contractAddress || !contractAbi) return;
    writeContract(
      {
        address: contractAddress,
        abi: contractAbi,
        functionName: "incrementCounter",
      },
      {
        onSuccess: async () => {
          setTimeout(() => {
            refreshAll();
          }, 2000);
        },
      },
    );
  };

  const handleDecrement = async () => {
    if (!contractAddress || !contractAbi) return;
    writeContract(
      {
        address: contractAddress,
        abi: contractAbi,
        functionName: "decrementCounter",
      },
      {
        onSuccess: async () => {
          setTimeout(() => {
            refreshAll();
          }, 2000);
        },
      },
    );
  };

  const handleReset = async () => {
    if (!contractAddress || !contractAbi) return;
    writeContract(
      {
        address: contractAddress,
        abi: contractAbi,
        functionName: "resetCounter",
      },
      {
        onSuccess: async () => {
          setTimeout(() => {
            refreshAll();
          }, 2000);
        },
      },
    );
  };

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-4xl rounded-[28px] bg-white p-8 shadow-sm">
        <div className="mb-10">
          <h1 className="text-5xl font-extrabold tracking-tight text-slate-900">카운터</h1>
          <p className="mt-4 text-3xl text-slate-500">
            {chainId === sepolia.id ? "Sepolia" : "Unknown"} (Chain ID: {chainId})
          </p>
        </div>

        <div className="mb-12 flex items-center justify-center gap-6">
          <button
            onClick={handleDecrement}
            disabled={!isConnected || isWritePending || isConfirming}
            className="flex h-16 w-32 items-center justify-center rounded-full bg-blue-300 text-5xl font-bold text-slate-900 shadow transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            -
          </button>

          <div className="flex h-44 w-56 flex-col items-center justify-center rounded-[28px] bg-slate-50 shadow-inner">
            <span className="mb-3 text-2xl text-slate-500">현재값</span>
            <span className="text-8xl font-extrabold text-slate-900">{counterValue ? Number(counterValue) : 0}</span>
          </div>

          <button
            onClick={handleIncrement}
            disabled={!isConnected || isWritePending || isConfirming}
            className="flex h-16 w-32 items-center justify-center rounded-full bg-blue-300 text-5xl font-bold text-slate-900 shadow transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            +
          </button>
        </div>

        <div className="mb-10 flex justify-end">
          <button
            onClick={handleReset}
            disabled={!isOwner || isWritePending || isConfirming}
            className="rounded-full border border-slate-400 px-8 py-4 text-3xl font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Reset (Owner)
          </button>
        </div>

        <div className="space-y-8 text-3xl">
          <div>
            <p className="mb-2 text-slate-500">Connected</p>
            <p className="font-medium text-slate-900">
              {isConnected && address ? shortAddress(address) : "지갑이 연결되지 않음"}
            </p>
          </div>

          <div>
            <p className="mb-2 text-slate-500">Owner</p>
            <p className="font-medium text-slate-900">{ownerAddress ? shortAddress(ownerAddress as string) : "-"}</p>
          </div>

          <div>
            <p className="mb-2 text-slate-500">Contract</p>
            <p className="font-medium text-slate-900">{contractAddress ? shortAddress(contractAddress) : "-"}</p>
          </div>
        </div>

        {(isWritePending || isConfirming) && <p className="mt-8 text-xl text-blue-600">트랜잭션 처리 중...</p>}

        {writeError && <p className="mt-4 break-all text-lg text-red-500">{writeError.message}</p>}
      </div>
    </main>
  );
}
