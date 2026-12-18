import { execSync } from "node:child_process";
import { CLOUDWISE_CONFIG } from "@/config/cloudwise.config";
import { ok } from "@/lib/utils/api-response";
import type { HealthResponse } from "@/types/cloudwise";

export const dynamic = "force-dynamic";

function resolveCommitIdentifier(): string {
  const vercelSha = process.env.VERCEL_GIT_COMMIT_SHA?.trim();
  if (vercelSha) {
    return vercelSha.slice(0, 7);
  }

  const envSha = process.env.GIT_COMMIT_SHA?.trim();
  if (envSha) {
    return envSha.slice(0, 7);
  }

  try {
    const localSha = execSync("git rev-parse --short HEAD", {
      stdio: ["ignore", "pipe", "ignore"],
      timeout: 1500,
    })
      .toString()
      .trim();
    if (localSha) {
      return localSha;
    }
  } catch {
    // Git CLI unavailable or not inside a git worktree
  }

  return "local-dev";
}

export async function GET() {
  const payload: HealthResponse = {
    roll_no: CLOUDWISE_CONFIG.student.rollNo,
    problem: CLOUDWISE_CONFIG.student.problemId,
    commit: resolveCommitIdentifier(),
  };

  return ok(payload);
}
