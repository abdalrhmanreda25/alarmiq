import { readHistory } from "../../../../lib/server/app-control";
import { answer, requireAdmin } from "../../../../lib/server/http";

export const GET = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return { editions: await readHistory() };
  });
