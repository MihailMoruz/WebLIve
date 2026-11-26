import { DataTypes, UniqueConstraintError } from "sequelize";
import {
  ConferenceEntityNotFoundError,
  RegistrationExistsError,
} from "./errors.js";

export function defineConferenceModel(sequelize) {
  const Conference = sequelize.define("Conference", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    slug: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  });

  const Session = sequelize.define("Session", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    startsAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    conferenceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  });

  const Attendee = sequelize.define("Attendee", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
  });

  const Registration = sequelize.define("Registration", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    sessionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    attendeeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    ticketType: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        isIn: [["standard", "student", "speaker"]],
      },
    },
    registeredAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  }, {
    indexes: [{
      unique: true,
      fields: ["sessionId", "attendeeId"],
    }],
  });

  Conference.hasMany(Session, {
    as: "sessions",
    foreignKey: "conferenceId",
    onDelete: "CASCADE",
  });
  Session.belongsTo(Conference, {
    as: "conference",
    foreignKey: "conferenceId",
  });

  Session.belongsToMany(Attendee, {
    as: "attendees",
    through: { model: Registration, unique: false },
    foreignKey: "sessionId",
    otherKey: "attendeeId",
  });
  Attendee.belongsToMany(Session, {
    as: "sessions",
    through: { model: Registration, unique: false },
    foreignKey: "attendeeId",
    otherKey: "sessionId",
  });

  Session.hasMany(Registration, {
    as: "registrations",
    foreignKey: "sessionId",
    onDelete: "CASCADE",
  });
  Attendee.hasMany(Registration, {
    as: "registrations",
    foreignKey: "attendeeId",
    onDelete: "CASCADE",
  });

  return { Conference, Session, Attendee, Registration };
}

export async function listSessionsWithRegistrations(models, { conferenceId }) {
  const { Session, Attendee } = models;
  return Session.findAll({
    where: { conferenceId },
    attributes: ["id", "title", "startsAt", "conferenceId"],
    include: [{
      model: Attendee,
      as: "attendees",
      attributes: ["id", "email"],
      through: {
        attributes: ["ticketType", "registeredAt"],
      },
    }],
    order: [
      ["startsAt", "ASC"],
      ["id", "ASC"],
      [{ model: Attendee, as: "attendees" }, "id", "ASC"],
    ],
  });
}

export async function registerAttendee(models, { sessionId, attendeeId, ticketType }) {
  const { Session, Attendee, Registration } = models;

  if (!await Session.findByPk(sessionId, { attributes: ["id"] })) {
    throw new ConferenceEntityNotFoundError("session");
  }
  if (!await Attendee.findByPk(attendeeId, { attributes: ["id"] })) {
    throw new ConferenceEntityNotFoundError("attendee");
  }

  try {
    const registration = await Registration.create({ sessionId, attendeeId, ticketType });
    return registration.get({ plain: true });
  } catch (error) {
    if (error instanceof UniqueConstraintError) {
      throw new RegistrationExistsError();
    }
    throw error;
  }
}
