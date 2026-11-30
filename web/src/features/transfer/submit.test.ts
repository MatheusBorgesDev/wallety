import { describe, expect, it, vi } from "vitest";
import { submitTransfer, type Attempt, type TransferInput } from "./submit";

const input: TransferInput = { fromAccountId: "a", toAccountId: "b", amount: "1050" };

const created = (transferId: string): Attempt => ({ status: 201, replayed: false, transferId, errorCode: null });
const replayed = (transferId: string): Attempt => ({ status: 200, replayed: true, transferId, errorCode: null });

describe("submitTransfer", () => {
  it("sends one request with a fresh key", async () => {
    const post = vi.fn().mockResolvedValue(created("t1"));
    const result = await submitTransfer(post, input, { twice: false, newKey: () => "key-1" });
    expect(post).toHaveBeenCalledTimes(1);
    expect(post).toHaveBeenCalledWith("key-1", input);
    expect(result).toEqual({ idempotencyKey: "key-1", attempts: [created("t1")], transfersCreated: 1 });
  });

  it("sends two requests at once with the same key when asked to", async () => {
    const started: string[] = [];
    let answered = 0;
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const post = vi.fn(async (key: string) => {
      started.push(key);
      await gate;
      return answered++ === 0 ? created("t1") : replayed("t1");
    });
    // A key source that never repeats: only reusing the first key makes the two equal.
    let issued = 0;
    const pending = submitTransfer(post, input, { twice: true, newKey: () => `key-${++issued}` });
    await Promise.resolve();
    // Both are in flight before either answers: a real double click, not a retry.
    expect(started).toEqual(["key-1", "key-1"]);
    release();
    const result = await pending;
    expect(result.attempts).toHaveLength(2);
    expect(result.transfersCreated).toBe(1);
  });

  it("counts distinct transfers, so a server that ignored the key would show", async () => {
    const post = vi.fn().mockResolvedValueOnce(created("t1")).mockResolvedValueOnce(created("t2"));
    const result = await submitTransfer(post, input, { twice: true, newKey: () => "key-1" });
    expect(result.transfersCreated).toBe(2);
  });

  it("counts no transfer when every request was refused", async () => {
    const refused: Attempt = { status: 422, replayed: false, transferId: null, errorCode: "insufficient_funds" };
    const post = vi.fn().mockResolvedValue(refused);
    const result = await submitTransfer(post, input, { twice: true, newKey: () => "key-1" });
    expect(result.transfersCreated).toBe(0);
  });

  it("uses a new key for each submission", async () => {
    const post = vi.fn().mockResolvedValue(created("t1"));
    const keys = ["key-1", "key-2"];
    const newKey = () => keys.shift()!;
    await submitTransfer(post, input, { twice: false, newKey });
    await submitTransfer(post, input, { twice: false, newKey });
    expect(post.mock.calls.map((call) => call[0])).toEqual(["key-1", "key-2"]);
  });
});
