import { answer, requireAdmin } from "../../../../lib/server/http";
import { messagesPerDay } from "../../../../lib/server/support";

export const GET = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return { days: await messagesPerDay(30) };
  });
