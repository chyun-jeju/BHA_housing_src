import React, { useState, useMemo } from 'react';
import { User, ServiceRequest, UserRole, RequestStatus } from '../types';
import StatusBadge from '../components/StatusBadge';
import { STATUS_LABELS } from '../constants';
import { Plus, Search, MapPin, Calendar, Clock, Users } from 'lucide-react';

interface DashboardProps {
  user: User;
  requests: ServiceRequest[];
  onCreateClick: () => void;
  onRequestClick: (req: ServiceRequest) => void;
  onManageUsersClick: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, requests, onCreateClick, onRequestClick, onManageUsersClick }) => {
  const [filterStatus, setFilterStatus] = useState<RequestStatus | 'ALL'>('ALL');

  const filteredRequests = useMemo(() => {
    let filtered = requests;

    // Filter by Role
    if (user.role === UserRole.REQUESTER) {
      filtered = filtered.filter(r => r.requesterId === user.uid);
    }

    // Filter by Status Tab
    if (filterStatus !== 'ALL') {
      filtered = filtered.filter(r => r.status === filterStatus);
    }

    // Sort by Date (Newest first)
    return filtered.sort((a, b) => b.createdAt - a.createdAt);
  }, [requests, user, filterStatus]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('ko-KR', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {user.role === UserRole.REQUESTER ? '나의 요청 내역' : '전체 요청 관리'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {user.role === UserRole.REQUESTER 
              ? '접수된 민원 처리 현황을 확인하세요.' 
              : '새로운 민원을 확인하고 처리하세요.'}
          </p>
        </div>
        
        <div className="flex space-x-2">
          {/* Admin: Manage Users Button */}
          {user.role === UserRole.ADMIN && (
            <button
              onClick={onManageUsersClick}
              className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 shadow-md transition-colors text-sm"
            >
              <Users className="w-4 h-4 mr-1.5" />
              <span className="font-medium">사용자 관리</span>
            </button>
          )}

          {/* Requester OR Admin: New Request Button */}
          {(user.role === UserRole.REQUESTER || user.role === UserRole.ADMIN) && (
            <button
              onClick={onCreateClick}
              className="flex items-center px-4 py-2 bg-[#005841] text-white rounded-lg hover:bg-[#004533] shadow-md transition-colors"
            >
              <Plus className="w-5 h-5 mr-1" />
              <span className="font-medium">새 요청</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex overflow-x-auto pb-4 mb-4 gap-2 no-scrollbar">
        <button
          onClick={() => setFilterStatus('ALL')}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
            filterStatus === 'ALL' 
              ? 'bg-gray-800 text-white' 
              : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
          }`}
        >
          전체 보기
        </button>
        {Object.values(RequestStatus).map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filterStatus === status 
                ? 'bg-[#005841] text-white shadow-md' 
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {STATUS_LABELS[status]}
          </button>
        ))}
      </div>

      {/* Request List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
              <Search className="h-6 w-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">요청 내역이 없습니다</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filterStatus !== 'ALL' ? '해당 상태의 요청이 없습니다.' : '새로운 요청을 등록해보세요.'}
            </p>
          </div>
        ) : (
          filteredRequests.map((req) => (
            <div 
              key={req.id} 
              onClick={() => onRequestClick(req)}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 cursor-pointer hover:shadow-md transition-shadow active:bg-gray-50"
            >
              <div className="flex justify-between items-start mb-2">
                <StatusBadge status={req.status} />
                <span className="text-xs text-gray-400 flex items-center">
                  <Clock className="w-3 h-3 mr-1" />
                  {formatDate(req.createdAt)}
                </span>
              </div>
              
              <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{req.description}</h3>
              
              <div className="flex items-center text-sm text-gray-600 mb-3">
                <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                {req.location}
              </div>

              {req.imageUrls.length > 0 && (
                 <div className="flex gap-2 overflow-hidden mb-3">
                   {req.imageUrls.slice(0, 3).map((url, idx) => (
                     <div key={idx} className="h-16 w-16 rounded-lg bg-gray-100 bg-cover bg-center border border-gray-100" style={{ backgroundImage: `url(${url})` }} />
                   ))}
                   {req.imageUrls.length > 3 && (
                     <div className="h-16 w-16 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-xs text-gray-500">
                       +{req.imageUrls.length - 3}
                     </div>
                   )}
                 </div>
              )}

              <div className="flex justify-between items-center border-t border-gray-50 pt-3 mt-1">
                 <span className="text-xs text-gray-500 font-medium">{req.requesterName}</span>
                 {req.comments.length > 0 && (
                   <span className="text-xs text-[#005841] bg-green-50 px-2 py-0.5 rounded-full">
                     댓글 {req.comments.length}
                   </span>
                 )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Dashboard;