
import mongoose from "mongoose";
import User from "./User.js";

// Та же структура полей, но отдельная коллекция MongoDB: admin.
const Admin =
  mongoose.models.Admin ||
  mongoose.model("Admin", User.schema, "admin");

export default Admin;
