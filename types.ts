export enum UserRole {
  REQUESTER = 'REQUESTER', // 요청자
  RECEIVER = 'RECEIVER',   // 접수자
  ADMIN = 'ADMIN'          // 관리자
}

export enum RequestStatus {
  SUBMITTED = 'SUBMITTED',     // 접수중
  IN_PROGRESS = 'IN_PROGRESS', // 진행중
  ON_HOLD = 'ON_HOLD',         // 보류중
  COMPLETED = 'COMPLETED',     // 완료됨
  CANCELLED = 'CANCELLED'      // 취소됨
}

export interface User {
  uid: string;
  email: string; // Used as ID
  password?: string; // Only for mock auth simulation
  displayName: string; // Name
  role: UserRole;
  photoURL?: string;
  
  // New Fields
  address: string;
  contact: string;
  affiliation: string; // e.g., BHA, Cannons
  isApproved: boolean;
  createdAt?: number; // Registration Date
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: number; // Timestamp
}

export interface ServiceRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  location: string;
  description: string;
  imageUrls: string[];
  status: RequestStatus;
  comments: Comment[];
  createdAt: number; // Timestamp
  updatedAt: number;
}