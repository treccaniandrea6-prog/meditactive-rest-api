// src/app.js
import express from "express";

import healthRouter from "./routes/health.routes.js";
import usersRouter from "./routes/users.routes.js";
import objectivesRouter from "./routes/objectives.routes.js";
import intervalsRouter from "./routes/intervals.routes.js";

import notFound from "./middlewares/notFound.js";
import errorHandler from "./middlewares/errorHandler.js";

const app = express();

app.use(express.json());

app.use("/health", healthRouter);
app.use("/users", usersRouter);
app.use("/objectives", objectivesRouter);
app.use("/intervals", intervalsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;