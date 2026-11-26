import { Router } from "express";
import { InvalidQueryError, JsonRequiredError, RegistrationBodyError } from "./errors.js";

// Păstrează erorile furnizate: ruterul final trebuie să respingă datele invalide
// înaintea apelului serviciului și să lase middleware-ul centralizat să serializeze erorile.
void [InvalidQueryError, JsonRequiredError, RegistrationBodyError];

const ALLOWED_QUERY_KEYS = new Set(["ticketType", "limit", "offset"]);
const ALLOWED_TICKET_TYPES = new Set(["standard", "student", "speaker"]);
const LIMIT_PATTERN = /^(?:[1-9]|[1-4]\d|50)$/;
const OFFSET_PATTERN = /^(?:0|[1-9]\d*)$/;

export function createRegistrationRouter({ service }) {
  const router = Router({ mergeParams: true });

  router.get("/", async (req, res, next) => {
    try {
      const query = req.query;
      for (const key of Object.keys(query)) {
        if (!ALLOWED_QUERY_KEYS.has(key) || typeof query[key] !== "string") {
          throw new InvalidQueryError(key);
        }
      }

      let ticketType;
      if (Object.hasOwn(query, "ticketType")) {
        if (!ALLOWED_TICKET_TYPES.has(query.ticketType)) {
          throw new InvalidQueryError("ticketType");
        }
        ticketType = query.ticketType;
      }

      let limit = 20;
      if (Object.hasOwn(query, "limit")) {
        if (!LIMIT_PATTERN.test(query.limit)) {
          throw new InvalidQueryError("limit");
        }
        limit = Number(query.limit);
      }

      let offset = 0;
      if (Object.hasOwn(query, "offset")) {
        if (!OFFSET_PATTERN.test(query.offset)) {
          throw new InvalidQueryError("offset");
        }
        offset = Number(query.offset);
      }

      const { data, count } = await service.list({
        sessionId: req.params.sessionId,
        ...(ticketType ? { ticketType } : {}),
        limit,
        offset,
      });

      res.status(200).json({ data, page: { limit, offset, count } });
    } catch (error) {
      next(error);
    }
  });

  router.put("/:attendeeId", async (req, res, next) => {
    try {
      if (!req.is("application/json")) {
        throw new JsonRequiredError();
      }

      const body = req.body;
      if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new RegistrationBodyError("Corpul cererii trebuie să fie un obiect");
      }

      const keys = Object.keys(body);
      if (keys.length !== 1 || keys[0] !== "ticketType" || !ALLOWED_TICKET_TYPES.has(body.ticketType)) {
        throw new RegistrationBodyError("Este permis doar câmpul valid ticketType");
      }

      const { sessionId, attendeeId } = req.params;
      const result = await service.put({
        sessionId,
        attendeeId,
        ticketType: body.ticketType,
      });

      if (result.outcome === "created") {
        res
          .status(201)
          .location(`/api/sessions/${sessionId}/registrations/${attendeeId}`)
          .json({ data: result.registration });
        return;
      }

      res.status(200).json({ data: result.registration });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:attendeeId", async (req, res, next) => {
    try {
      const { sessionId, attendeeId } = req.params;
      await service.remove({ sessionId, attendeeId });
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
