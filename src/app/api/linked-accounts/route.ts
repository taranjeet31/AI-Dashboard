import { NextResponse } from "next/server";
import {
  addLinkedAccount,
  readLinkedAccounts,
  removeLinkedAccountByIdOrEmail,
  type LinkedAccount,
} from "@/lib/server/linked-accounts";

export async function GET() {
  const accounts = await readLinkedAccounts();
  return NextResponse.json({ accounts });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<LinkedAccount>;

  if (!body.email) {
    return NextResponse.json(
      { error: "Email is required." },
      { status: 400 }
    );
  }

  const account: LinkedAccount = {
    id: body.id ?? body.email,
    email: body.email,
    name: body.name ?? body.email,
    image: body.image ?? "",
    linkedAt: body.linkedAt ?? new Date().toISOString(),
  };

  const accounts = await addLinkedAccount(account);
  return NextResponse.json({ accounts });
}

export async function DELETE(request: Request) {
  const body = (await request.json()) as { id?: string; email?: string };

  if (!body.id && !body.email) {
    return NextResponse.json(
      { error: "id or email is required." },
      { status: 400 }
    );
  }

  const accounts = await removeLinkedAccountByIdOrEmail({
    id: body.id,
    email: body.email,
  });
  return NextResponse.json({ accounts });
}
