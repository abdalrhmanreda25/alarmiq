import {
  publishBanner,
  readAppControl,
  removeBanner,
  restore,
  saveAssistant,
  saveFeature,
  saveSuhoor,
  saveUpdate,
} from "../../../../lib/server/app-control";
import { Refused, answer, readJson, requireAdmin } from "../../../../lib/server/http";

export const GET = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    return readAppControl();
  });

export const POST = (request: Request) =>
  answer(async () => {
    await requireAdmin(request);
    const body = await readJson(request);
    switch (body.change) {
      case "update":
        return { rule: await saveUpdate(body) };
      case "assistant":
        await saveAssistant(body);
        break;
      case "feature":
        return { features: await saveFeature(body) };
      case "banner":
        return { banner: await publishBanner(body) };
      case "suhoor":
        return { suhoor: await saveSuhoor(body) };
      case "restore":
        await restore(body);
        break;
      case "remove-banner":
        await removeBanner();
        break;
      default:
        throw new Refused(400, "bad-request");
    }
    return { ok: true };
  });
