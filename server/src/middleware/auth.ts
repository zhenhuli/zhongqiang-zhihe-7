import { Request, Response, NextFunction } from 'express';
import { users } from '../data/store';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const userId = req.headers['x-user-id'] as string;

  if (!userId) {
    return res.status(401).json({
      success: false,
      error: '未登录，请先登录',
    });
  }

  const user = users.find((u) => u.id === userId);
  if (!user) {
    return res.status(401).json({
      success: false,
      error: '用户不存在',
    });
  }

  req.userId = userId;
  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  const userId = req.headers['x-user-id'] as string;

  if (userId) {
    const user = users.find((u) => u.id === userId);
    if (user) {
      req.userId = userId;
    }
  }

  next();
}
