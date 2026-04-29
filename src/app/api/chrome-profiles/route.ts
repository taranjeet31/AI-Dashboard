import { NextResponse } from "next/server";
import { promises as fs } from "fs";

interface ChromeProfile {
  profileDir: string;
  name: string;
  email: string;
  isSignedIn: boolean;
}

const LOCAL_STATE_PATH =
  "/Users/taranjeetsingh/Library/Application Support/Google/Chrome/Local State";

export async function GET() {
  try {
    const raw = await fs.readFile(LOCAL_STATE_PATH, "utf-8");
    const localState = JSON.parse(raw) as {
      profile?: { info_cache?: Record<string, { name?: string; user_name?: string }> };
    };

    const infoCache = localState.profile?.info_cache ?? {};
    const profiles: ChromeProfile[] = Object.entries(infoCache).map(
      ([profileDir, profileData]) => {
        const email = profileData.user_name ?? "";
        return {
          profileDir,
          name: profileData.name ?? "Unknown Profile",
          email: email || "Local Profile (Not signed into a Google Account)",
          isSignedIn: Boolean(email),
        };
      }
    );

    return NextResponse.json({ profiles });
  } catch (error) {
    return NextResponse.json(
      { profiles: [], error: "Unable to read Chrome Local State." },
      { status: 200 }
    );
  }
}
