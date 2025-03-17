import { Dashboard } from "@/components/dashboard";
import { Suspense } from "react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col py-8 px-4">
      <Suspense fallback={<div className="text-center p-8">Loading...</div>}>
        <Dashboard />
      </Suspense>
    </main>
  );
} 