"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/layout/StoreProvider";
import { useExperiment } from "./ExperimentFlow";

/**
 * Redirects user to the correct category if they navigate to the wrong one during a task.
 * Works for both real users and simulations.
 */
export function CategoryGuard({ currentSlug }: { currentSlug: string }) {
  const { session } = useStore();
  const { phase } = useExperiment();
  const router = useRouter();

  useEffect(() => {
    if (phase !== "browsing") return;

    // In sim mode, read task index from sessionStorage since React state may not be updated
    let taskIdx = session.session?.currentTaskIndex ?? 0;
    if (typeof window !== "undefined" && sessionStorage.getItem("sim_mode") === "true") {
      taskIdx = parseInt(sessionStorage.getItem("sim_task_index") || "0", 10);
    }

    const currentTask = session.tasks[taskIdx];
    const activeCategory = currentTask?.category;

    if (activeCategory && currentSlug !== activeCategory) {
      router.replace(`/category/${activeCategory}`);
    }
  }, [phase, session.session?.currentTaskIndex, session.tasks, currentSlug, router]);

  return null;
}
