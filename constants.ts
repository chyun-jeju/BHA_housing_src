import { RequestStatus, UserRole } from './types';

export const STATUS_LABELS: Record<RequestStatus, string> = {
  [RequestStatus.SUBMITTED]: '접수중',
  [RequestStatus.IN_PROGRESS]: '진행중',
  [RequestStatus.ON_HOLD]: '보류중',
  [RequestStatus.COMPLETED]: '완료됨',
  [RequestStatus.CANCELLED]: '취소됨',
};

export const STATUS_COLORS: Record<RequestStatus, string> = {
  [RequestStatus.SUBMITTED]: 'bg-blue-100 text-blue-800 border-blue-200',
  [RequestStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  [RequestStatus.ON_HOLD]: 'bg-gray-100 text-gray-800 border-gray-200',
  [RequestStatus.COMPLETED]: 'bg-green-100 text-green-800 border-green-200',
  [RequestStatus.CANCELLED]: 'bg-red-100 text-red-800 border-red-200',
};

export const ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.REQUESTER]: '요청자',
  [UserRole.RECEIVER]: '접수자',
  [UserRole.ADMIN]: '관리자',
};