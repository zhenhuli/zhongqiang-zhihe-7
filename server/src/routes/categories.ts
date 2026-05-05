import { Router, Request, Response } from 'express';
import { categories } from '../data/store';
import { ApiResponse } from '../types';

const router = Router();

router.get('/', (req: Request, res: Response<ApiResponse<typeof categories>>) => {
  res.json({
    success: true,
    data: categories,
  });
});

router.get('/:id', (req: Request, res: Response<ApiResponse<typeof categories[0] | null>>) => {
  const category = categories.find(c => c.id === req.params.id);
  
  if (!category) {
    return res.status(404).json({
      success: false,
      error: '板块不存在',
    });
  }
  
  res.json({
    success: true,
    data: category,
  });
});

export default router;
