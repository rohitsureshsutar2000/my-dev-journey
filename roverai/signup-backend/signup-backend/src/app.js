const express = require("express");
const cors = require("cors");
const env = require("./config/environment");
const authRoutes = require("./modules/auth/auth.routes");
const errorHandler = require("./middlewares/errorHandler");
const ApiError = require("./utils/ApiError");
const app = express();
app.disable("x-powered-by");
app.use(
  cors({
    origin: env.frontendUrl.split(",").map((item) => item.trim()),
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "16kb" }));
app.get("/health", (req, res) =>
  res.status(200).json({ success: true, message: "Signup API is healthy" }),
);
app.use("/api/auth", authRoutes);
app.use((req, res, next) => next(new ApiError(404, "Route not found")));
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error)
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON request" });
  next(error);
});
app.use(errorHandler);
module.exports = app;
