import { Response } from "express";

interface ResponseData {
  success: boolean;
  data?: any;
  message?: string;
  error?: any;
}

export const sendResponse = (
  res: Response,
  statusCode: number,
  data: any = null,
  message: string = "Request successfully",
  error: any = null
): void => {
  const response: ResponseData = {
    success: statusCode >= 200 && statusCode < 300,
    data,
    message,
    error,
  };

  // Remove undefined or null fields from response
  Object.keys(response).forEach((key) => {
    if (response[key as keyof ResponseData] == null) {
      delete response[key as keyof ResponseData];
    }
  });

  res.status(statusCode).json(response);
};
