import { Op, Sequelize } from "sequelize";

export class QueryValidationError extends Error {
  constructor(parameter) {
    super(`Parametru de interogare invalid: ${parameter}`);
    this.name = "QueryValidationError";
    this.code = "invalid_query";
  }
}

const ALLOWED_KEYS = new Set(["owner", "archived", "search", "sort", "fields"]);
const ALLOWED_FIELDS = new Set(["title", "body", "owner", "archived", "updatedAt", "createdAt"]);
const SORT_ORDERS = new Map([
  ["updated_desc", [["updatedAt", "DESC"], ["id", "ASC"]]],
  ["updated_asc", [["updatedAt", "ASC"], ["id", "ASC"]]],
  ["title_asc", [["title", "ASC"], ["id", "ASC"]]],
  ["title_desc", [["title", "DESC"], ["id", "ASC"]]],
]);

export function buildNoteQuery(query = {}) {
  if (!query || typeof query !== "object" || Array.isArray(query)) {
    throw new QueryValidationError("query");
  }

  for (const key of Object.keys(query)) {
    if (!ALLOWED_KEYS.has(key)) {
      throw new QueryValidationError(key);
    }
    if (typeof query[key] !== "string") {
      throw new QueryValidationError(key);
    }
  }

  const andClauses = [];

  if (Object.hasOwn(query, "owner")) {
    const owner = query.owner.trim();
    if (!owner) {
      throw new QueryValidationError("owner");
    }
    andClauses.push({ owner });
  }

  if (Object.hasOwn(query, "archived")) {
    if (query.archived !== "true" && query.archived !== "false") {
      throw new QueryValidationError("archived");
    }
    andClauses.push({ archived: query.archived === "true" });
  }

  if (Object.hasOwn(query, "search")) {
    const search = query.search.trim();
    if (!search) {
      throw new QueryValidationError("search");
    }
    andClauses.push(
      Sequelize.where(
        Sequelize.fn("INSTR", Sequelize.fn("LOWER", Sequelize.col("title")), search.toLowerCase()),
        { [Op.gt]: 0 },
      ),
    );
  }

  let order = SORT_ORDERS.get("updated_desc");
  if (Object.hasOwn(query, "sort")) {
    if (!SORT_ORDERS.has(query.sort)) {
      throw new QueryValidationError("sort");
    }
    order = SORT_ORDERS.get(query.sort);
  }

  const options = { order };

  if (andClauses.length > 0) {
    options.where = { [Op.and]: andClauses };
  }

  if (Object.hasOwn(query, "fields")) {
    const rawFields = query.fields.split(",").map((field) => field.trim());
    if (rawFields.length === 0 || rawFields.some((field) => !ALLOWED_FIELDS.has(field))) {
      throw new QueryValidationError("fields");
    }
    if (new Set(rawFields).size !== rawFields.length) {
      throw new QueryValidationError("fields");
    }
    options.attributes = ["id", ...rawFields];
  }

  return options;
}
