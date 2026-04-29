import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LinkedAccount {
  id: string;
  email: string;
  name: string;
  image: string;
  linkedAt: string;
}

interface AccountStore {
  accounts: LinkedAccount[];
  addAccount: (account: LinkedAccount) => void;
  removeAccount: (id: string) => void;
  hasAccount: (email: string) => boolean;
}

export const useAccountStore = create<AccountStore>()(
  persist(
    (set, get) => ({
      accounts: [],
      addAccount: (account) =>
        set((state) => ({
          accounts: state.accounts.some((a) => a.id === account.id)
            ? state.accounts
            : [...state.accounts, account],
        })),
      removeAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((a) => a.id !== id),
        })),
      hasAccount: (email) => get().accounts.some((a) => a.email === email),
    }),
    { name: "ai-hub-accounts" }
  )
);
