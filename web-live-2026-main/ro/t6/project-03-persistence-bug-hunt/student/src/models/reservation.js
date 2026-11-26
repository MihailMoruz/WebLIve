import { DataTypes } from "sequelize";

export function defineReservation(sequelize) {
  return sequelize.define("Reservation", {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    code: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      set(value) {
        this.setDataValue("code", typeof value === "string" ? value.trim() : value);
      },
      validate: {
        notEmpty: true,
        len: [3, 16],
        is: /^[A-Z0-9-]+$/,
      },
    },
    guestName: {
      type: DataTypes.STRING,
      allowNull: false,
      set(value) {
        this.setDataValue("guestName", typeof value === "string" ? value.trim() : value);
      },
      validate: {
        notEmpty: true,
      },
    },
    seats: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: true,
        min: 1,
        max: 8,
      },
    },
  });
}
