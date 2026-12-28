import { listBroadcasts, sendBroadcast } from "../../../../lib/server/broadcast";
import { answer, readJson, requireAdmin } from "../../../../lib/server/http";

export const GET = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return { broadcasts: await listBroadcasts() };
  });

export const POST = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return { broadcast: await sendBroadcast(await readJson(request)) };
  });
