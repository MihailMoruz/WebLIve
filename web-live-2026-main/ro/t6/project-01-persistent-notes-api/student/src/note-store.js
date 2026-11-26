import { DataTypes, Sequelize } from "sequelize";

export function createUnavailableStore() {
  const unavailable = async () => {
    throw new Error("depozitul de notițe nu este implementat");
  };
  return {
    initialize: unavailable,
    list: unavailable,
    findById: unavailable,
    create: unavailable,
    update: unavailable,
    remove: unavailable,
    close: async () => {},
  };
}

export function createNoteStore({ storage, logging = false }) {
  const sequelize = new Sequelize({
    dialect: "sqlite",
    storage,
    logging,
  });

  const Note = sequelize.define("Note", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      set(value) {
        this.setDataValue("title", typeof value === "string" ? value.trim() : value);
      },
      validate: {
        notEmpty: true,
      },
    },
    body: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: "",
    },
    archived: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  });

  const toPlain = (note) => note.get({ plain: true });

  return {
    Note,

    async initialize({ reset = false, seed = [] } = {}) {
      await sequelize.sync({ force: reset });
      if (seed.length > 0 && (await Note.count()) === 0) {
        await Note.bulkCreate(seed, { validate: true });
      }
    },

    async list() {
      const rows = await Note.findAll({ order: [["id", "ASC"]] });
      return rows.map(toPlain);
    },

    async findById(id) {
      const row = await Note.findByPk(id);
      return row ? toPlain(row) : null;
    },

    async create(values) {
      const row = await Note.create(values);
      return toPlain(row);
    },

    async update(id, changes) {
      const row = await Note.findByPk(id);
      if (!row) return null;
      await row.update(changes);
      return toPlain(row);
    },

    async remove(id) {
      const deleted = await Note.destroy({ where: { id } });
      return deleted > 0;
    },

    async close() {
      await sequelize.close();
    },
  };
}
