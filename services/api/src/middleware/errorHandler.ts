import type { NextFunction, Request, Response } from 'express';

export function asyncHandler<TReq extends Request, TRes extends Response>(
  fn: (req: TReq, res: TRes, next: NextFunction) => Promise<void>
) {
  return (req: TReq, res: TRes, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
}

export function errorHandler(error: unknown, _req: Request, res: Response, next: NextFunction): void {
  void next;
  console.error(error);
  res.status(500).json({ error: 'Internal server error' });
}
