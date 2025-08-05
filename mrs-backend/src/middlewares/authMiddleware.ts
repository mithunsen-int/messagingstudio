import { NextFunction, Request, Response } from "express";

export interface AuthRequest extends Request {
  user?: any;
}

export interface AuthResponse extends Response {}

export const authMiddleware = (
  req: AuthRequest,
  res: AuthResponse,
  next: NextFunction
): void => {
  const token = req.headers["authorization"];

  if (!req.isAuthenticated()) {
    res.status(401).send("Unauthorized");
    return;
  }

  next();
};

export const swaggerAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const isProduction = process.env.NODE_ENV === "production";
  const isStage = process.env.NODE_ENV === "stage";
  const apiKey = req.query.apiKey as string;

  if (isProduction || isStage) {
    if (!apiKey || apiKey !== process.env.SWAGGER_API_KEY) {
      res.status(401).send("Unauthorized access to API documentation");
      return;
    }
  }

  next();
};
