import { answer, readJson, requireAdmin } from "../../../../../lib/server/http";
import { deleteConversation, openConversation, reply, setClosed } from "../../../../../lib/server/support";

type Context = RouteContext<"/api/admin/conversations/[id]">;

export const GET = (request: Request, { params }: Context) =>
  answer(async () => {
    await requireAdmin(request);
    return { messages: await openConversation((await params).id) };
  });

export const POST = (request: Request, { params }: Context) =>
  answer(async () => {
    await requireAdmin(request);
    return reply((await params).id, await readJson(request));
  });

export const PATCH = (request: Request, { params }: Context) =>
  answer(async () => {
    await requireAdmin(request);
    await setClosed((await params).id, await readJson(request));
    return { ok: true };
  });

export const DELETE = (request: Request, { params }: Context) =>
  answer(async () => {
    await requireAdmin(request);
    await deleteConversation((await params).id);
    return { ok: true };
  });
