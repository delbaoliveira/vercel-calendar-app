import { auth } from "@clerk/nextjs/server";
import { Calendar } from "@/components/calendar";
import { UpgradeButton } from "@/components/upgrade-button";
import { getSubscriptionStatus } from "@/app/actions/stripe";

export default async function Home() {
  const { userId } = await auth();

  if (!userId) {
    return (
      <main className="flex flex-col items-center justify-center min-h-[80vh] px-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-9 h-9 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3">
            Your Calendar, Organized
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Create events, set reminders, and manage your schedule. Sign in to
            get started.
          </p>
        </div>
      </main>
    );
  }

  const subscription = await getSubscriptionStatus();

  return (
    <main className="px-6 py-8">
      <div className="max-w-5xl mx-auto mb-6 flex items-center justify-between">
        <div>
          {subscription.plan === "pro" ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30 px-3 py-1 rounded-full">
              Pro Plan
            </span>
          ) : (
            <span className="text-sm text-gray-500">Free Plan</span>
          )}
        </div>
        {subscription.plan !== "pro" && <UpgradeButton />}
      </div>
      <Calendar />
    </main>
  );
}
