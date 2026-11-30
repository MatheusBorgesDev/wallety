export type TransferInput = { fromAccountId: string; toAccountId: string; amount: string };

// What one request came back with.
export type Attempt = {
  status: number;
  replayed: boolean;
  transferId: string | null;
  errorCode: string | null;
};

export type Submission = {
  idempotencyKey: string;
  attempts: Attempt[];
  // Distinct transfers among the answers: 1 after a double send, if the key did its job.
  transfersCreated: number;
};

type Options = { twice: boolean; newKey: () => string };

// One submission is one intended transfer, so it gets one key. With `twice`, the same
// request goes out two times at once with that key, which is what a double click does.
export async function submitTransfer(
  post: (idempotencyKey: string, input: TransferInput) => Promise<Attempt>,
  input: TransferInput,
  options: Options,
): Promise<Submission> {
  const idempotencyKey = options.newKey();
  const requests = Array.from({ length: options.twice ? 2 : 1 }, () => post(idempotencyKey, input));
  const attempts = await Promise.all(requests);
  const transferIds = new Set(attempts.map((attempt) => attempt.transferId).filter((id) => id !== null));
  return { idempotencyKey, attempts, transfersCreated: transferIds.size };
}
