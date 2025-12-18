import { User, ServiceRequest, RequestStatus, UserRole, Comment } from '../types';

// Keys for LocalStorage
const USERS_KEY = 'bha_users';
const REQUESTS_KEY = 'bha_requests';
const CURRENT_USER_KEY = 'bha_current_user';

// Mock Data Initialization
const initMockData = () => {
  // Initialize Users if empty
  let users: User[] = [];
  const storedUsers = localStorage.getItem(USERS_KEY);
  
  if (storedUsers) {
    users = JSON.parse(storedUsers);
  }

  // Ensure Initial Admin Exists
  const adminEmail = 'chihoyun@branksome.asia';
  const adminExists = users.some(u => u.email === adminEmail);

  if (!adminExists) {
    const initialAdmin: User = {
      uid: 'admin_init',
      email: adminEmail,
      password: '12341234', // In a real app, this would be hashed
      displayName: '최고관리자',
      address: '관리 사무소',
      contact: '010-0000-0000',
      affiliation: 'Admin',
      role: UserRole.ADMIN,
      isApproved: true,
      createdAt: Date.now(),
      photoURL: 'https://ui-avatars.com/api/?name=Admin&background=random'
    };
    users.push(initialAdmin);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  // Initialize Requests if empty
  if (!localStorage.getItem(REQUESTS_KEY)) {
    // ... (Existing mock requests logic kept simple for brevity, logic remains same)
    localStorage.setItem(REQUESTS_KEY, JSON.stringify([]));
  }
};

initMockData();

// --- Auth Simulation ---

export const loginUser = async (email: string, password: string): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 600)); // Delay

  const storedUsers = localStorage.getItem(USERS_KEY);
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
  
  // Normalize email for login
  const normalizedEmail = email.trim().toLowerCase();
  const user = users.find(u => u.email.trim().toLowerCase() === normalizedEmail && u.password === password);

  if (!user) {
    throw new Error('ID(이메일) 또는 비밀번호가 올바르지 않습니다.');
  }

  if (!user.isApproved) {
    throw new Error('관리자의 승인이 대기 중입니다. 승인 후 이용 가능합니다.');
  }
  
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  return user;
};

// Check for duplicate email (True if exists, False if available)
export const checkEmailDuplicate = async (email: string): Promise<boolean> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  const storedUsers = localStorage.getItem(USERS_KEY);
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];
  
  const normalizedEmail = email.trim().toLowerCase();
  return users.some(u => u.email.trim().toLowerCase() === normalizedEmail);
};

export const registerUser = async (userData: Omit<User, 'uid' | 'role' | 'isApproved' | 'photoURL' | 'createdAt'>): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 800));

  const storedUsers = localStorage.getItem(USERS_KEY);
  const users: User[] = storedUsers ? JSON.parse(storedUsers) : [];

  const normalizedEmail = userData.email.trim().toLowerCase();

  if (users.some(u => u.email.trim().toLowerCase() === normalizedEmail)) {
    throw new Error('이미 등록된 이메일입니다.');
  }

  const newUser: User = {
    ...userData,
    email: normalizedEmail, // Save normalized email
    uid: `user_${Date.now()}`,
    role: UserRole.REQUESTER, // Default role
    isApproved: false, // Default pending approval
    createdAt: Date.now(),
    photoURL: `https://ui-avatars.com/api/?name=${userData.displayName}&background=random`
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const logoutMockUser = async (): Promise<void> => {
  localStorage.removeItem(CURRENT_USER_KEY);
};

export const getCurrentUser = (): User | null => {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  return stored ? JSON.parse(stored) : null;
};

// --- User Management (Admin & Profile) ---

export const fetchUsers = async (): Promise<User[]> => {
  await new Promise(resolve => setTimeout(resolve, 400));
  const stored = localStorage.getItem(USERS_KEY);
  return stored ? JSON.parse(stored) : [];
};

// Admin: Update Role or Approve
export const updateUserStatus = async (targetUid: string, updates: { role?: UserRole, isApproved?: boolean }): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 400));
  const stored = localStorage.getItem(USERS_KEY);
  let users: User[] = stored ? JSON.parse(stored) : [];
  
  // Create new array with updates
  users = users.map(user => 
    user.uid === targetUid ? { ...user, ...updates } : user
  );
  
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Admin: Delete User
export const deleteUser = async (targetUid: string): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  const stored = localStorage.getItem(USERS_KEY);
  let users: User[] = stored ? JSON.parse(stored) : [];
  
  // Filter out the deleted user
  const newUsers = users.filter(user => user.uid !== targetUid);
  
  localStorage.setItem(USERS_KEY, JSON.stringify(newUsers));
};

// User: Update Own Profile
export const updateUserProfile = async (uid: string, data: Partial<User>): Promise<User> => {
  await new Promise(resolve => setTimeout(resolve, 600));
  const stored = localStorage.getItem(USERS_KEY);
  let users: User[] = stored ? JSON.parse(stored) : [];
  
  let updatedUser: User | null = null;

  users = users.map(user => {
    if (user.uid === uid) {
      updatedUser = { ...user, ...data };
      return updatedUser;
    }
    return user;
  });
  
  if (!updatedUser) throw new Error('User not found');

  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(updatedUser)); // Update session
  return updatedUser;
};


// --- Database Simulation (Requests) ---

export const fetchRequests = async (): Promise<ServiceRequest[]> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  const stored = localStorage.getItem(REQUESTS_KEY);
  return stored ? JSON.parse(stored) : [];
};

export const createRequest = async (requestData: Omit<ServiceRequest, 'id' | 'createdAt' | 'updatedAt' | 'comments' | 'status'>): Promise<ServiceRequest> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const stored = localStorage.getItem(REQUESTS_KEY);
  const requests: ServiceRequest[] = stored ? JSON.parse(stored) : [];
  
  const newRequest: ServiceRequest = {
    ...requestData,
    id: `req_${Date.now()}`,
    status: RequestStatus.SUBMITTED,
    comments: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  requests.unshift(newRequest);
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
  return newRequest;
};

export const updateRequestStatus = async (requestId: string, status: RequestStatus): Promise<void> => {
  await new Promise(resolve => setTimeout(resolve, 500)); // Add delay to simulate network

  const stored = localStorage.getItem(REQUESTS_KEY);
  let requests: ServiceRequest[] = stored ? JSON.parse(stored) : [];
  
  requests = requests.map(req => 
    req.id === requestId ? { ...req, status, updatedAt: Date.now() } : req
  );
  
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
};

export const addComment = async (requestId: string, comment: Omit<Comment, 'id' | 'createdAt'>): Promise<void> => {
  const stored = localStorage.getItem(REQUESTS_KEY);
  let requests: ServiceRequest[] = stored ? JSON.parse(stored) : [];
  
  const newComment: Comment = {
    ...comment,
    id: `cmt_${Date.now()}`,
    createdAt: Date.now()
  };

  requests = requests.map(req => 
    req.id === requestId ? { ...req, comments: [...req.comments, newComment] } : req
  );
  
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
};

export const mockUploadImage = async (file: File): Promise<string> => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return URL.createObjectURL(file); 
};