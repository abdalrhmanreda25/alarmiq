import { answer, bearer, readJson } from "../../../lib/server/http";
import { deleteOwn, readOwn, sendFromUser, updatePushToken } from "../../../lib/server/support";

/** Called by the Alarmiq app. The bearer token is the installation's own key. */

export const GET = (request: Request) =>
  answer(async () => ({ messages: await readOwn(bearer(request)) }));

export const POST = (request: Request) =>
  answer(async () => ({ message: await sendFromUser(bearer(request), await readJson(request)) }));

export const PATCH = (request: Request) =>
  answer(async () => {
    await updatePushToken(bearer(request), await readJson(request));
    return { ok: true };
  });

export const DELETE = (request: Request) =>
  answer(async () => {
    await deleteOwn(bearer(request));
    return { ok: true };
  });
