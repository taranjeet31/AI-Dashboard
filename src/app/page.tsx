import { auth, signIn } from "@/auth";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";

export default async function LandingPage() {
  const session = await auth();
  if (session) redirect("/dashboard");

  return (
    <main className="min-h-screen bg-[#0a0a0f] flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-[#0a0a0f] to-slate-900" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-3xl" />

      <div className="relative z-10 text-center max-w-lg px-6">
        <div className="mx-auto mb-8 w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-semibold shadow-lg shadow-indigo-500/20">
          AI
        </div>

        <h1 className="text-4xl font-bold tracking-tight mb-3 bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
          AI Account Hub
        </h1>
        <p className="text-slate-400 mb-8 leading-relaxed">
          One dashboard to track all your Google identities across ChatGPT,
          Claude, and Gemini.
        </p>

        <div className="flex justify-center gap-3 mb-10">
          {[
            {
              label: "ChatGPT",
              color: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
            },
            {
              label: "Claude",
              color: "bg-amber-400/10 text-amber-400 border-amber-400/20",
            },
            {
              label: "Gemini",
              color: "bg-blue-400/10 text-blue-400 border-blue-400/20",
            },
          ].map((platform) => (
            <span
              key={platform.label}
              className={`px-3 py-1 rounded-full text-xs font-medium border ${platform.color}`}
            >
              {platform.label}
            </span>
          ))}
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
          }}
        >
          <Button
            type="submit"
            size="lg"
            className="w-full bg-white text-slate-900 hover:bg-slate-100 font-semibold gap-3 h-12"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </Button>
        </form>

        <p className="mt-4 text-xs text-slate-600">
          Chat history is simulated with mock data. No real AI service data is accessed.
        </p>
      </div>
    </main>
  );
}
