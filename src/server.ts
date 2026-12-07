import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { Request, Response } from "express";
import { isTesting } from "./env.ts";
import authRoute from "./routes/business.route/auth.route.ts";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev", { skip: () => isTesting() }));

app.get("/health", (req: Request, res: Response) => {
  console.log("Good");
  res.json({
    message: "Is Good",
  });
});

app.use(authRoute);

export default app;
