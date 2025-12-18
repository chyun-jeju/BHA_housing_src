import React from 'react';
import { RequestStatus } from '../types';
import { STATUS_LABELS, STATUS_COLORS } from '../constants';

interface StatusBadgeProps {
  status: RequestStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_COLORS[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
};

export default StatusBadge;