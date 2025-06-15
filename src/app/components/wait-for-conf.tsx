import { Connection, SignatureStatus, Commitment } from '@solana/web3.js';

export async function waitForConfirmation(
  connection: Connection,
  txSig: string,
  timeout = 30000,
  commitment: Commitment = 'confirmed'
): Promise<SignatureStatus | null> {
  const startTime = Date.now();
  let done = false;

  while (!done && Date.now() - startTime < timeout) {
    const res = await connection.getSignatureStatuses([txSig]);
    const status = res.value[0];
    if (status?.confirmationStatus === commitment || status?.err) {
      return status;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error('Transaction not confirmed within timeout');
}
