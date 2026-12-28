import { answer, requireAdmin } from "../../../../lib/server/http";
import { listConversations } from "../../../../lib/server/support";

export const GET = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    const since = Number(new URL(request.url).searchParams.get("since")) || 0;
    return { conversations: await listConversations(since) };
  });
