
import {createPublicClient, http, parseEther} from "viem";
import { monadTestnet as chain } from "viem/chains";
import {generatePrivateKey, privateKeyToAccount} from "viem/accounts";
import {Implementation, toMetaMaskSmartAccount} from "@metamask/delegation-toolkit";
import {createBundlerClient} from "viem/account-abstraction";

export const publicClient = createPublicClient({
    chain,
    transport: http(),
});

const bundlerClient = createBundlerClient({
    client: publicClient,
    transport: http('https://public.pimlico.io/v2/1/rpc')
});

export const useAccount=async ()=>{

    const account = privateKeyToAccount(generatePrivateKey());

    return  await toMetaMaskSmartAccount({
        client: publicClient,
        implementation: Implementation.Hybrid,
        deployParams: [account.address, [], [], []],
        deploySalt: "0x",
        signer: { account },
    });

}

export const useDeploy = async (smartAccount) => {


// Appropriate fee per gas must be determined for the specific bundler being used.
    const maxFeePerGas = 1n;
    const maxPriorityFeePerGas = 1n;

    const userOperationHash = await bundlerClient.sendUserOperation({
        account: smartAccount,
        calls: [
            {
                to: "0x1234567890123456789012345678901234567890",
                value: parseEther("0.001"),
            },
        ],
        maxFeePerGas,
        maxPriorityFeePerGas,
    });

    console.log({userOperationHash});
}