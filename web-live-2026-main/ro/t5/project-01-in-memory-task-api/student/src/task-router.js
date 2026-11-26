import { Router } from "express";

export function createTaskRouter({ repository }) {
  const router = Router();

  const sendError = (res, status, code, message) =>
    res.status(status).json({ error: { code, message } });

  const isPlainObject = (value) =>
    Boolean(value) && typeof value === "object" && !Array.isArray(value);

  router.get("/", async (req, res, next) => {
    try {
      const tasks = await repository.list();
      res.status(200).json({ data: tasks });
    } catch (error) {
      next(error);
    }
  });

  router.post("/", async (req, res, next) => {
    try {
      if (!req.is("application/json")) {
        sendError(res, 415, "json_required", "Este necesar Content-Type: application/json");
        return;
      }

      const body = req.body;
      if (!isPlainObject(body)) {
        sendError(res, 400, "validation_failed", "Date invalide pentru sarcină");
        return;
      }

      const keys = Object.keys(body);
      if (keys.some((key) => key !== "title" && key !== "completed")) {
        sendError(res, 400, "validation_failed", "Câmpuri necunoscute");
        return;
      }

      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (!title) {
        sendError(res, 400, "validation_failed", "Titlul este obligatoriu");
        return;
      }

      if (Object.hasOwn(body, "completed") && typeof body.completed !== "boolean") {
        sendError(res, 400, "validation_failed", "Câmpul completed trebuie să fie boolean");
        return;
      }

      const created = await repository.create({
        title,
        completed: Object.hasOwn(body, "completed") ? body.completed : false,
      });
      res.status(201).location(`/api/tasks/${created.id}`).json({ data: created });
    } catch (error) {
      next(error);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const task = await repository.findById(req.params.id);
      if (!task) {
        sendError(res, 404, "task_not_found", "Sarcina nu a fost găsită");
        return;
      }
      res.status(200).json({ data: task });
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", async (req, res, next) => {
    try {
      if (!req.is("application/json")) {
        sendError(res, 415, "json_required", "Este necesar Content-Type: application/json");
        return;
      }

      const body = req.body;
      if (!isPlainObject(body)) {
        sendError(res, 400, "validation_failed", "Date invalide pentru actualizare");
        return;
      }

      const keys = Object.keys(body);
      if (keys.length === 0 || keys.some((key) => key !== "title" && key !== "completed")) {
        sendError(res, 400, "validation_failed", "Câmpuri invalide pentru actualizare");
        return;
      }

      const patch = {};
      if (Object.hasOwn(body, "title")) {
        const title = typeof body.title === "string" ? body.title.trim() : "";
        if (!title) {
          sendError(res, 400, "validation_failed", "Titlul este obligatoriu");
          return;
        }
        patch.title = title;
      }

      if (Object.hasOwn(body, "completed")) {
        if (typeof body.completed !== "boolean") {
          sendError(res, 400, "validation_failed", "Câmpul completed trebuie să fie boolean");
          return;
        }
        patch.completed = body.completed;
      }

      const updated = await repository.update(req.params.id, patch);
      if (!updated) {
        sendError(res, 404, "task_not_found", "Sarcina nu a fost găsită");
        return;
      }
      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const removed = await repository.remove(req.params.id);
      if (!removed) {
        sendError(res, 404, "task_not_found", "Sarcina nu a fost găsită");
        return;
      }
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
