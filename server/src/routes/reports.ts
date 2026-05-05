import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { reports, posts, comments, currentUserId } from '../data/store';
import { Report, ApiResponse } from '../types';

const router = Router();

const reportReasons = [
  '垃圾广告',
  '色情低俗',
  '政治敏感',
  '暴力违法',
  '侵犯他人权益',
  '其他',
];

router.get('/reasons', (req: Request, res: Response<ApiResponse<string[]>>) => {
  res.json({
    success: true,
    data: reportReasons,
  });
});

router.post('/', (req: Request, res: Response<ApiResponse<Report>>) => {
  const { targetId, targetType, reason, description = '' } = req.body;
  
  if (!targetId || !targetType || !reason) {
    return res.status(400).json({
      success: false,
      error: '目标ID、类型和举报原因不能为空',
    });
  }
  
  if (!reportReasons.includes(reason)) {
    return res.status(400).json({
      success: false,
      error: '无效的举报原因',
    });
  }
  
  if (targetType === 'post') {
    const post = posts.find(p => p.id === targetId);
    if (!post) {
      return res.status(404).json({
        success: false,
        error: '帖子不存在',
      });
    }
  } else if (targetType === 'comment') {
    const comment = comments.find(c => c.id === targetId);
    if (!comment) {
      return res.status(404).json({
        success: false,
        error: '评论不存在',
      });
    }
  } else {
    return res.status(400).json({
      success: false,
      error: '无效的目标类型',
    });
  }
  
  const newReport: Report = {
    id: uuidv4(),
    reporterId: currentUserId,
    targetId,
    targetType,
    reason,
    description,
    status: 'pending',
    createdAt: new Date(),
  };
  
  reports.push(newReport);
  
  res.status(201).json({
    success: true,
    data: newReport,
    message: '举报提交成功，我们会尽快处理',
  });
});

export default router;
