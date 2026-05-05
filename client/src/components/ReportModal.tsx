import { useState, useEffect } from 'react';
import { reportsApi } from '../api';

interface ReportModalProps {
  isOpen: boolean;
  targetId: string;
  targetType: 'post' | 'comment';
  onClose: () => void;
  onSuccess: () => void;
  onError: (message: string) => void;
}

function ReportModal({
  isOpen,
  targetId,
  targetType,
  onClose,
  onSuccess,
  onError,
}: ReportModalProps) {
  const [reasons, setReasons] = useState<string[]>([]);
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const fetchReasons = async () => {
        try {
          const response = await reportsApi.getReasons();
          if (response.data.success) {
            setReasons(response.data.data!);
          }
        } catch (error) {
          console.error('Failed to fetch report reasons:', error);
        }
      };

      fetchReasons();
      setSelectedReason('');
      setDescription('');
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    if (!selectedReason) {
      onError('请选择举报原因');
      return;
    }

    setLoading(true);
    try {
      const response = await reportsApi.create({
        targetId,
        targetType,
        reason: selectedReason,
        description,
      });

      if (response.data.success) {
        onSuccess();
        onClose();
      } else {
        onError(response.data.error || '举报失败');
      }
    } catch (error) {
      onError('举报失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="report-modal" onClick={onClose}>
      <div className="report-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="report-modal-header">
          <h3 className="report-modal-title">举报{targetType === 'post' ? '帖子' : '评论'}</h3>
          <span className="report-modal-close" onClick={onClose}>
            ×
          </span>
        </div>

        <div className="report-modal-body">
          <label className="form-label">举报原因</label>
          <div className="report-reasons">
            {reasons.map((reason) => (
              <div
                key={reason}
                className={`report-reason ${selectedReason === reason ? 'selected' : ''}`}
                onClick={() => setSelectedReason(reason)}
              >
                {reason}
              </div>
            ))}
          </div>

          <label className="form-label">补充说明（可选）</label>
          <textarea
            className="report-description"
            placeholder="请详细描述您遇到的问题..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="report-modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>
            取消
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading || !selectedReason}
          >
            {loading ? '提交中...' : '提交举报'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportModal;
