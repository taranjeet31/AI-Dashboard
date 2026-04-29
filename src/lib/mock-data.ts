import { subDays, subHours } from "date-fns";

export type AiPlatform = "ChatGPT" | "Claude" | "Gemini";
export type ChatStatus = "active" | "archived" | "pinned";

export interface MockChat {
  id: string;
  title: string;
  platform: AiPlatform;
  date: Date;
  status: ChatStatus;
  messageCount: number;
  preview: string;
}

export interface AccountAiProfile {
  email: string;
  activePlatforms: AiPlatform[];
  chats: MockChat[];
}

const CHAT_TEMPLATES: Record<AiPlatform, string[]> = {
  ChatGPT: [
    "Refactor Python Flask API to FastAPI",
    "Marketing copy for SaaS landing page",
    "Explain quantum entanglement simply",
    "SQL query optimization strategies",
    "Write unit tests for React components",
    "Meal prep plan for the week",
    "Draft investor pitch deck outline",
    "Debug TypeScript generic constraints",
    "Summarize quarterly earnings report",
    "Book recommendations: sci-fi 2024",
  ],
  Claude: [
    "Analyze competitor pricing strategies",
    "Legal contract clause review",
    "Architecture for event-driven system",
    "Proofread academic research paper",
    "Brand voice guidelines document",
    "Postgres schema design for multi-tenant app",
    "Write Terraform module for AWS ECS",
    "Debate: tabs vs spaces (final answer)",
    "Product roadmap Q3 prioritization",
    "Explain RLHF and constitutional AI",
  ],
  Gemini: [
    "Summarize this PDF: Annual Report 2024",
    "Generate image prompts for brand assets",
    "Code review: authentication middleware",
    "Travel itinerary: Tokyo 10 days",
    "Gemini API integration guide",
    "Analyze spreadsheet: sales data Q2",
    "Draft email: partnership proposal",
    "Explain multimodal AI capabilities",
    "Create presentation outline: AI trends",
    "Home renovation cost estimator",
  ],
};

const PREVIEWS: Record<AiPlatform, string[]> = {
  ChatGPT: [
    "Sure. Here is a refactored version using dependency injection...",
    "Here are 5 headline variations that focus on your core value prop...",
    "Think of it like two coins that share a soul, no matter the distance...",
  ],
  Claude: [
    "I recommend an event bus pattern here. Let me walk through the trade-offs...",
    "I noticed three clauses that could create ambiguity in Section 4.2...",
    "Based on your constraints, here is a prioritized roadmap for Q3...",
  ],
  Gemini: [
    "I analyzed the PDF. Key findings from page 12 suggest...",
    "Here is a 10-day itinerary balancing culture, food, and day trips...",
    "The spreadsheet shows a 23 percent dip in week 6. Likely correlated with...",
  ],
};

function seededRandom(seed: string, index: number): number {
  let hash = 0;
  const str = seed + index;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash % 1000) / 1000;
}

function pickSeeded<T>(arr: T[], seed: string, idx: number): T {
  return arr[Math.floor(seededRandom(seed, idx) * arr.length)];
}

function assignPlatforms(email: string): AiPlatform[] {
  const all: AiPlatform[] = ["ChatGPT", "Claude", "Gemini"];
  const r = seededRandom(email, 0);
  if (r < 0.2) return [all[0]];
  if (r < 0.4) return [all[1]];
  if (r < 0.6) return [all[0], all[2]];
  if (r < 0.8) return [all[1], all[2]];
  return all;
}

export function generateMockDataForAccount(email: string): AccountAiProfile {
  const platforms = assignPlatforms(email);
  const chats: MockChat[] = [];
  const now = new Date();

  platforms.forEach((platform, pIdx) => {
    const count = 3 + Math.floor(seededRandom(email, pIdx + 10) * 5);
    const titles = CHAT_TEMPLATES[platform];
    const previews = PREVIEWS[platform];

    for (let i = 0; i < count; i++) {
      const seedKey = `${email}-${platform}-${i}`;
      const daysAgo = Math.floor(seededRandom(seedKey, 1) * 30);
      const hoursAgo = Math.floor(seededRandom(seedKey, 2) * 23);
      const statusRoll = seededRandom(seedKey, 3);

      chats.push({
        id: `${platform.toLowerCase()}-${email.split("@")[0]}-${i}`,
        title: pickSeeded(titles, seedKey, 4),
        platform,
        date: subHours(subDays(now, daysAgo), hoursAgo),
        status:
          statusRoll < 0.6 ? "active" : statusRoll < 0.85 ? "archived" : "pinned",
        messageCount: 2 + Math.floor(seededRandom(seedKey, 5) * 48),
        preview: pickSeeded(previews, seedKey, 6),
      });
    }
  });

  chats.sort((a, b) => b.date.getTime() - a.date.getTime());

  return { email, activePlatforms: platforms, chats };
}

export const PLATFORM_META: Record<
  AiPlatform,
  { color: string; bgColor: string; icon: string }
> = {
  ChatGPT: {
    color: "text-emerald-400",
    bgColor: "bg-emerald-400/10 border-emerald-400/20",
    icon: "GPT",
  },
  Claude: {
    color: "text-amber-400",
    bgColor: "bg-amber-400/10 border-amber-400/20",
    icon: "CL",
  },
  Gemini: {
    color: "text-blue-400",
    bgColor: "bg-blue-400/10 border-blue-400/20",
    icon: "GM",
  },
};
