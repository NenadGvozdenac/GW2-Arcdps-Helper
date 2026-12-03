import { safeStorage } from "electron";
import type { Credentials, StoredCredentials } from "../types/storage.types";
import { createJsonStore } from "./jsonStore";

const store = createJsonStore<StoredCredentials | null>("credentials.json", () => null);

/** Writes run one after another, so a sign-out is never overwritten by an earlier save that finished later. */
let pending: Promise<unknown> = Promise.resolve();
function serialize<T>(task: () => Promise<T>): Promise<T> {
  const run = pending.then(task, task);
  pending = run.catch(() => undefined);
  return run;
}

export const credentialsRepository = {
  async load(): Promise<Credentials | null> {
    const stored = store.read();
    if (!stored) return null;
    try {
      let token = stored.token;
      let reEncrypt = false;
      if (stored.encrypted) {
        const decrypted = await safeStorage.decryptStringAsync(Buffer.from(stored.token, "base64"));
        token = decrypted.result;
        reEncrypt = decrypted.shouldReEncrypt;
      }
      const credentials: Credentials = { apiUrl: stored.apiUrl, user: stored.user, token };
      // The OS key was rotated or a stronger one is available: store the token again with it.
      if (reEncrypt) void credentialsRepository.save(credentials).catch(() => undefined);
      return credentials;
    } catch {
      return null; // e.g. copied to another Windows account — sign in again
    }
  },

  save(credentials: Credentials): Promise<void> {
    return serialize(async () => {
      const encrypted = await safeStorage.isAsyncEncryptionAvailable();
      const token = encrypted
        ? (await safeStorage.encryptStringAsync(credentials.token)).toString("base64")
        : credentials.token;
      store.write({ apiUrl: credentials.apiUrl, user: credentials.user, token, encrypted });
    });
  },

  clear(): Promise<void> {
    return serialize(async () => store.write(null));
  },
};
