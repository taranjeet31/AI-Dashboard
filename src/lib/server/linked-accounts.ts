import { promises as fs } from "fs";
import path from "path";

export interface LinkedAccount {
  id: string;
  email: string;
  name: string;
  image: string;
  linkedAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "linked-accounts.json");

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf-8");
  }
}

export async function readLinkedAccounts(): Promise<LinkedAccount[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    const parsed = JSON.parse(raw) as LinkedAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function writeLinkedAccounts(accounts: LinkedAccount[]) {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(accounts, null, 2), "utf-8");
}

export async function addLinkedAccount(account: LinkedAccount) {
  const accounts = await readLinkedAccounts();
  const exists = accounts.some(
    (item) => item.id === account.id || item.email === account.email
  );
  if (exists) return accounts;
  const next = [...accounts, account];
  await writeLinkedAccounts(next);
  return next;
}

export async function removeLinkedAccountByIdOrEmail(params: {
  id?: string;
  email?: string;
}) {
  const accounts = await readLinkedAccounts();
  const next = accounts.filter((item) => {
    if (params.id && item.id === params.id) return false;
    if (params.email && item.email === params.email) return false;
    return true;
  });
  await writeLinkedAccounts(next);
  return next;
}
