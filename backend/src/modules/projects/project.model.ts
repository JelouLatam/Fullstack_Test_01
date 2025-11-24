import { Schema, model, Types } from "mongoose";

const projectSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },

    owner: { type: Types.ObjectId, ref: "User", required: true },

    collaborators: [{ type: Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const ProjectModel = model("Project", projectSchema);
