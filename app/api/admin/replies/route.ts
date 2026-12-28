import { answer, readJson, requireAdmin } from "../../../../lib/server/http";
import { readSavedReplies, saveSavedReplies } from "../../../../lib/server/support";

export const GET = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return { items: await readSavedReplies() };
  });

export const PUT = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return { items: await saveSavedReplies(await readJson(request, 250_000)) };
  });
