"use client";

import { useEffect, useMemo, useState } from "react";
import type { Session } from "next-auth";
import { signIn } from "next-auth/react";
import {
  generateMockDataForAccount,
  PLATFORM_META,
  type AiPlatform,
} from "@/lib/mock-data";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";
import {
  Plus,
  MessageSquare,
  Trash2,
  ArrowLeft,
  Pin,
  Archive,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LinkedAccount {
  id: string;
  email: string;
  name: string;
  image: string;
  linkedAt: string;
}

interface ChromeProfile {
  profileDir: string;
  name: string;
  email: string;
  isSignedIn: boolean;
}

export default function DashboardClient({
  primarySession,
}: {
  primarySession: Session | null;
}) {
  const [linkedAccounts, setLinkedAccounts] = useState<LinkedAccount[]>([]);
  const [chromeProfiles, setChromeProfiles] = useState<ChromeProfile[]>([]);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const linkedEmails = useMemo(
    () => new Set(linkedAccounts.map((account) => account.email)),
    [linkedAccounts]
  );

  useEffect(() => {
    const load = async () => {
      try {
        const [accountsRes, profilesRes] = await Promise.all([
          fetch("/api/linked-accounts", { cache: "no-store" }),
          fetch("/api/chrome-profiles", { cache: "no-store" }),
        ]);

        const accountsData = (await accountsRes.json()) as {
          accounts?: LinkedAccount[];
        };
        const profilesData = (await profilesRes.json()) as {
          profiles?: ChromeProfile[];
        };

        setLinkedAccounts(accountsData.accounts ?? []);
        setChromeProfiles(profilesData.profiles ?? []);
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  useEffect(() => {
    const upsertPrimary = async () => {
      if (!primarySession?.user?.email) return;

      const user = primarySession.user;
      const response = await fetch("/api/linked-accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user.id ?? user.email ?? "primary",
          email: user.email ?? "",
          name: user.name ?? "",
          image: user.image ?? "",
          linkedAt: new Date().toISOString(),
        }),
      });

      const data = (await response.json()) as { accounts?: LinkedAccount[] };
      if (data.accounts) setLinkedAccounts(data.accounts);
    };

    upsertPrimary();
  }, [primarySession]);

  const removeLinkedAccount = async (account: LinkedAccount) => {
    const response = await fetch("/api/linked-accounts", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: account.id, email: account.email }),
    });
    const data = (await response.json()) as { accounts?: LinkedAccount[] };
    if (data.accounts) setLinkedAccounts(data.accounts);
    if (selectedEmail === account.email) setSelectedEmail(null);
  };

  const handleLinkProfile = (profile: ChromeProfile) => {
    const hint = profile.isSignedIn ? { login_hint: profile.email } : {};
    void signIn("google", { prompt: "select_account", ...hint });
  };

  if (selectedEmail) {
    const data = generateMockDataForAccount(selectedEmail);
    const account = linkedAccounts.find((a) => a.email === selectedEmail);

    return (
      <div className="p-8">
        <button
          onClick={() => setSelectedEmail(null)}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Overview
        </button>

        <div className="flex items-center gap-4 mb-8">
          <Avatar className="w-14 h-14 ring-2 ring-white/10">
            <AvatarImage src={account?.image} />
            <AvatarFallback className="bg-indigo-600 text-xl">
              {account?.name?.[0] ?? "A"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-xl font-bold">{account?.name}</h1>
            <p className="text-slate-400 text-sm">{selectedEmail}</p>
            <div className="flex gap-2 mt-2">
              {data.activePlatforms.map((platform) => (
                <span
                  key={platform}
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-xs font-medium border",
                    PLATFORM_META[platform].bgColor,
                    PLATFORM_META[platform].color
                  )}
                >
                  {PLATFORM_META[platform].icon} {platform}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: "Total Chats", value: data.chats.length },
            {
              label: "Active",
              value: data.chats.filter((c) => c.status === "active").length,
            },
            { label: "Platforms Used", value: data.activePlatforms.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-4"
            >
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.06]">
            <h2 className="font-semibold text-sm">Recent AI Conversations</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-white/[0.06] hover:bg-transparent">
                <TableHead className="text-slate-500 text-xs font-medium">
                  Title
                </TableHead>
                <TableHead className="text-slate-500 text-xs font-medium">
                  Platform
                </TableHead>
                <TableHead className="text-slate-500 text-xs font-medium">
                  Date
                </TableHead>
                <TableHead className="text-slate-500 text-xs font-medium">
                  Messages
                </TableHead>
                <TableHead className="text-slate-500 text-xs font-medium">
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.chats.map((chat) => (
                <TableRow
                  key={chat.id}
                  className="border-white/[0.04] hover:bg-white/[0.02]"
                >
                  <TableCell className="max-w-xs">
                    <p className="font-medium text-sm text-white truncate">
                      {chat.title}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {chat.preview}
                    </p>
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border",
                        PLATFORM_META[chat.platform].bgColor,
                        PLATFORM_META[chat.platform].color
                      )}
                    >
                      {PLATFORM_META[chat.platform].icon} {chat.platform}
                    </span>
                  </TableCell>
                  <TableCell className="text-slate-400 text-sm">
                    {format(chat.date, "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5 text-sm text-slate-400">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {chat.messageCount}
                    </span>
                  </TableCell>
                  <TableCell>
                    {chat.status === "pinned" && (
                      <span className="flex items-center gap-1 text-xs text-amber-400">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                    {chat.status === "archived" && (
                      <span className="flex items-center gap-1 text-xs text-slate-500">
                        <Archive className="w-3 h-3" /> Archived
                      </span>
                    )}
                    {chat.status === "active" && (
                      <span className="flex items-center gap-1 text-xs text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                        Active
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  const allPlatforms: AiPlatform[] = ["ChatGPT", "Claude", "Gemini"];
  const totalChats = linkedAccounts.reduce(
    (acc, account) => acc + generateMockDataForAccount(account.email).chats.length,
    0
  );

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-slate-400 text-sm mt-1">
            {linkedAccounts.length} account
            {linkedAccounts.length !== 1 ? "s" : ""} ·
            {" "}{totalChats} tracked conversations
          </p>
        </div>
        <Button
          onClick={() => signIn("google", { prompt: "select_account" })}
          variant="outline"
          size="sm"
          className="gap-2 border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-white"
        >
          <Plus className="w-4 h-4" /> Add Account
        </Button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-5">
          <p className="text-3xl font-bold">{linkedAccounts.length}</p>
          <p className="text-xs text-slate-500 mt-1">Linked Accounts</p>
        </div>
        {allPlatforms.map((platform) => {
          const count = linkedAccounts.filter((account) =>
            generateMockDataForAccount(account.email).activePlatforms.includes(
              platform
            )
          ).length;
          return (
            <div
              key={platform}
              className={cn("border rounded-xl p-5", PLATFORM_META[platform].bgColor)}
            >
              <p className={cn("text-3xl font-bold", PLATFORM_META[platform].color)}>
                {count}
              </p>
              <p className="text-xs text-slate-500 mt-1">{platform} accounts</p>
            </div>
          );
        })}
      </div>

      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
        Chrome Profiles
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
        {isLoading && (
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5 text-sm text-slate-500">
            Loading profiles...
          </div>
        )}
        {!isLoading && chromeProfiles.length === 0 && (
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5 text-sm text-slate-500">
            No Chrome profiles found on this machine.
          </div>
        )}
        {chromeProfiles.map((profile) => {
          const alreadyLinked = linkedEmails.has(profile.email);
          return (
            <div
              key={profile.profileDir}
              className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">{profile.name}</p>
                <p className="text-xs text-slate-500 truncate">{profile.email}</p>
              </div>
              <Button
                size="sm"
                variant={alreadyLinked ? "secondary" : "outline"}
                disabled={!profile.isSignedIn || alreadyLinked}
                className={cn(
                  "shrink-0",
                  alreadyLinked
                    ? "bg-white/[0.08] text-slate-300 border-white/10"
                    : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08] text-white"
                )}
                onClick={() => handleLinkProfile(profile)}
              >
                {alreadyLinked ? "Linked" : "Link"}
              </Button>
            </div>
          );
        })}
      </div>

      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">
        Linked Google Accounts
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {linkedAccounts.map((account) => {
          const data = generateMockDataForAccount(account.email);
          return (
            <Card
              key={account.id}
              className="bg-white/[0.03] border-white/[0.06] hover:border-white/[0.12] hover:bg-white/[0.05] transition-all duration-200 cursor-pointer group"
              onClick={() => setSelectedEmail(account.email)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-11 h-11 ring-2 ring-white/[0.08]">
                      <AvatarImage src={account.image} />
                      <AvatarFallback className="bg-indigo-600">
                        {account.name?.[0] ?? "A"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">{account.name}</p>
                      <p className="text-xs text-slate-500">{account.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={(event) => {
                      event.stopPropagation();
                      void removeLinkedAccount(account);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all p-1 rounded"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {allPlatforms.map((platform) => {
                    const active = data.activePlatforms.includes(platform);
                    return (
                      <span
                        key={platform}
                        className={cn(
                          "px-2.5 py-0.5 rounded-full text-xs font-medium border transition-opacity",
                          active
                            ? `${PLATFORM_META[platform].bgColor} ${PLATFORM_META[platform].color}`
                            : "bg-white/[0.03] border-white/[0.06] text-slate-600"
                        )}
                      >
                        {PLATFORM_META[platform].icon} {platform}
                      </span>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {data.chats.length} conversations
                  </span>
                  <span className="text-indigo-400 group-hover:text-indigo-300 transition-colors">
                    View details &rarr;
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}

        <div
          onClick={() => signIn("google", { prompt: "select_account" })}
          className="border border-dashed border-white/[0.08] rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-white/[0.16] hover:bg-white/[0.02] transition-all min-h-[180px]"
        >
          <div className="w-10 h-10 rounded-full bg-white/[0.06] flex items-center justify-center">
            <Plus className="w-5 h-5 text-slate-400" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-slate-400">Add Google Account</p>
            <p className="text-xs text-slate-600 mt-1">Link another identity</p>
          </div>
        </div>
      </div>
    </div>
  );
}
