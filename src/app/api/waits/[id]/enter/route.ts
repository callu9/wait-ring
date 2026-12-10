import type { Wait } from "@/features/waiting/api";
import { failure } from "@/server/failure";
import { sessionNickname } from "@/server/session";
import { enterWait } from "@/server/waits";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const owner = sessionNickname(request);
  if (!owner) return failure("unauthorized");

  const result = enterWait(owner, (await params).id);
  return "error" in result ? failure(result.error) : Response.json(result.ok satisfies Wait);
}
