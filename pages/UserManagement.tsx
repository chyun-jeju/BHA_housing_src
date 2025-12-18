import React, { useEffect, useState } from 'react';
import { User, UserRole } from '../types';
import { fetchUsers, updateUserStatus, deleteUser } from '../services/mockService';
import { ArrowLeft, CheckCircle, Trash2, Calendar, ShieldCheck, Loader2 } from 'lucide-react';

interface UserManagementProps {
  currentUser: User;
  onBack: () => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ currentUser, onBack }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await fetchUsers();
      // Sort: Pending approval first, then by date (newest first)
      const sorted = data.sort((a, b) => {
        if (a.isApproved === b.isApproved) {
          return (b.createdAt || 0) - (a.createdAt || 0);
        }
        return a.isApproved ? 1 : -1;
      });
      setUsers(sorted);
    } catch (error) {
      console.error("Failed to load users", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (e: React.ChangeEvent<HTMLSelectElement>, uid: string) => {
    const newRole = e.target.value as UserRole;
    
    // Immediate UI update (Optimistic)
    // Removed window.confirm to prevent event blocking issues on select change
    setUsers(prev => prev.map(user => 
      user.uid === uid ? { ...user, role: newRole } : user
    ));
    
    setProcessingId(uid);
    try {
      await updateUserStatus(uid, { role: newRole });
    } catch (error) {
      console.error(error);
      alert('권한 변경 중 오류가 발생했습니다.');
      // Revert state by reloading from "server"
      loadUsers();
    } finally {
      setProcessingId(null);
    }
  };

  const handleApprove = async (e: React.MouseEvent, uid: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Immediate approval without confirm dialog for better UX
    setProcessingId(uid);
    
    // Optimistic update
    setUsers(prev => prev.map(user => 
      user.uid === uid ? { ...user, isApproved: true } : user
    ));

    try {
      await updateUserStatus(uid, { isApproved: true });
    } catch (error) {
      console.error(error);
      alert('승인 처리 중 오류가 발생했습니다.');
      loadUsers(); // Revert
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (e: React.MouseEvent, user: User) => {
    e.preventDefault();
    e.stopPropagation();

    if (!window.confirm(`정말 '${user.displayName}' 님을 삭제하시겠습니까?\n삭제된 사용자는 복구할 수 없습니다.`)) return;
    
    setProcessingId(user.uid);
    try {
      await deleteUser(user.uid);
      
      // Optimistic update
      setUsers(prev => prev.filter(u => u.uid !== user.uid));
    } catch (error) {
      console.error(error);
      alert('삭제 처리 중 오류가 발생했습니다.');
    } finally {
      setProcessingId(null);
    }
  };

  if (currentUser.role !== UserRole.ADMIN) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-red-600">접근 권한이 없습니다.</h2>
        <button onClick={onBack} className="mt-4 text-gray-600 underline">돌아가기</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 bg-white min-h-screen sm:min-h-0 sm:rounded-xl sm:shadow-sm sm:my-6">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold ml-2">사용자 및 권한 관리</h2>
      </div>

      {loading ? (
        <div className="text-center py-10">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-500">데이터를 불러오는 중...</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">사용자 정보</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">소속/주소/연락처</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가입일</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">승인 상태</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">권한 설정</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">관리</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.uid} className={user.isApproved ? '' : 'bg-red-50'}>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img className="h-10 w-10 rounded-full bg-gray-200" src={user.photoURL} alt="" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.displayName}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                     <div className="text-sm text-gray-900 font-bold">{user.affiliation}</div>
                     <div className="text-xs text-gray-500">{user.address}</div>
                     <div className="text-xs text-gray-500">{user.contact}</div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center">
                       <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                       {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    {user.isApproved ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" /> 승인됨
                      </span>
                    ) : (
                      <button 
                        onClick={(e) => handleApprove(e, user.uid)}
                        disabled={processingId === user.uid}
                        className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                         {processingId === user.uid ? (
                           <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                         ) : (
                           <ShieldCheck className="w-3 h-3 mr-1" />
                         )}
                         {processingId === user.uid ? '처리중...' : '승인하기'}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="relative">
                      <select
                        value={user.role}
                        onChange={(e) => handleRoleChange(e, user.uid)}
                        disabled={user.uid === currentUser.uid || !user.isApproved || processingId === user.uid}
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md border disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer bg-white"
                      >
                        <option value={UserRole.REQUESTER}>요청자</option>
                        <option value={UserRole.RECEIVER}>접수자</option>
                        <option value={UserRole.ADMIN}>관리자</option>
                      </select>
                      {processingId === user.uid && (
                        <div className="absolute inset-y-0 right-8 flex items-center pointer-events-none">
                          <Loader2 className="w-4 h-4 text-indigo-500 animate-spin" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                     {user.uid !== currentUser.uid && (
                       <button
                         onClick={(e) => handleDelete(e, user)}
                         disabled={processingId === user.uid}
                         className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-50 transition-colors disabled:opacity-50"
                         title="사용자 삭제"
                       >
                         {processingId === user.uid ? (
                           <Loader2 className="w-4 h-4 animate-spin" />
                         ) : (
                           <Trash2 className="w-4 h-4" />
                         )}
                       </button>
                     )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UserManagement;