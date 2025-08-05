import { Response } from "express";

export const success = (res: Response, data = {}, message = "Success", status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
};

export const error = (res: Response, error = {}, message = "Error", status = 500) => {
  return res.status(status).json({
    success: false,
    message,
    error,
  });
};
