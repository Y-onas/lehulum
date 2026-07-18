import { Request, Response, NextFunction } from 'express';
import { logger } from '../../config/logger.js';
import { ZodError } from 'zod';

export function errorHandler(err: any, req: Request, res: Response, next: NextFunction) {
  const statusCode = err?.statusCode || 500;

  if (statusCode >= 500) {
    if (err?.code) {
      logger.error('Database error:', {
        code: err.code,
        detail: err.detail,
        constraint: err.constraint,
        table: err.table,
        message: err.message,
        path: req.path,
        method: req.method,
      });
    } else {
      logger.error('Error:', {
        message: err?.message || err,
        path: req.path,
        method: req.method,
      });
    }
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: err.issues.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      })),
    });
  }

  // Custom API errors
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      error: err.message || 'An error occurred',
    });
  }

  // Default server error
  return res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
  });
}

export class ApiError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}
