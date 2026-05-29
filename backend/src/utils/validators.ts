import { body } from "express-validator";

export const dateValidator = (fieldName: string = "dueDate") => {
  return body(fieldName)
    .optional({ nullable: true, checkFalsy: true })
    .custom((value) => {
      if (value === null || value === undefined || value === "") {
        return true;
      }
      if (typeof value === "string") {
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (dateRegex.test(value)) {
          const date = new Date(value);
          if (!isNaN(date.getTime())) {
            const [year, month, day] = value.split("-").map(Number);
            const constructedDate = new Date(year, month - 1, day);
            return (
              constructedDate.getFullYear() === year &&
              constructedDate.getMonth() === month - 1 &&
              constructedDate.getDate() === day
            );
          }
        }
        const iso8601Regex =
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
        if (iso8601Regex.test(value)) {
          const date = new Date(value);
          return !isNaN(date.getTime());
        }
      }
      return false;
    })
    .withMessage(
      `La fecha límite debe ser una fecha válida en formato YYYY-MM-DD (ej: 2024-12-31) o puede estar vacía`
    );
};
