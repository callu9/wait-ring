import type { Wait } from "@/features/waiting/api";
import { failure } from "@/server/failure";
import { sessionNickname } from "@/server/session";
import { cancelWait } from "@/server/waits";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const owner = sessionNickname(request);
  if (!owner) return failure("unauthorized");

  const result = cancelWait(owner, (await params).id);
  return "error" in result ? failure(result.error) : Response.json(result.ok satisfies Wait);
}
