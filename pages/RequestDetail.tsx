import React, { useState, useEffect } from 'react';
import { User, ServiceRequest, UserRole, RequestStatus } from '../types';
import { updateRequestStatus, addComment } from '../services/mockService';
import StatusBadge from '../components/StatusBadge';
import { STATUS_LABELS } from '../constants';
import { ArrowLeft, Send, User as UserIcon, Calendar, MapPin, XCircle } from 'lucide-react';

interface RequestDetailProps {
  user: User;
  request: ServiceRequest;
  onBack: () => void;
  onUpdate: () => void;
}

const RequestDetail: React.FC<RequestDetailProps> = ({ user, request, onBack, onUpdate }) => {
  const [newComment, setNewComment] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Local state for optimistic updates
  const [currentStatus, setCurrentStatus] = useState(request.status);

  // Sync local state when prop updates (from parent fetch)
  useEffect(() => {
    setCurrentStatus(request.status);
  }, [request.status]);

  // Can the user update the status via dropdown? (Receiver or Admin)
  const canUpdateStatus = user.role === UserRole.RECEIVER || user.role === UserRole.ADMIN;

  // Can the user cancel the request? (Owner or Admin) AND (Not completed or already cancelled)
  const isOwner = user.uid === request.requesterId;
  const canCancel = (isOwner || user.role === UserRole.ADMIN) && 
                    currentStatus !== RequestStatus.COMPLETED && 
                    currentStatus !== RequestStatus.CANCELLED;

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const status = e.target.value as RequestStatus;
    if (status === currentStatus) return;
    
    // Optimistic Update
    setCurrentStatus(status);
    
    setIsUpdating(true);
    await updateRequestStatus(request.id, status);
    setIsUpdating(false);
    onUpdate();
  };

  const handleCancelRequest = async () => {
    // Removed confirm for immediate responsiveness, consistent with User Management
    
    // Optimistic Update
    setCurrentStatus(RequestStatus.CANCELLED);

    setIsUpdating(true);
    await updateRequestStatus(request.id, RequestStatus.CANCELLED);
    setIsUpdating(false);
    onUpdate();
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    await addComment(request.id, {
      userId: user.uid,
      userName: user.displayName,
      content: newComment,
    });
    setNewComment('');
    onUpdate();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('ko-KR');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 bg-white min-h-screen sm:min-h-0 sm:rounded-xl sm:shadow-sm sm:my-6">
      <div className="flex items-center justify-between mb-6">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        {canUpdateStatus ? (
          <select
            value={currentStatus}
            onChange={handleStatusChange}
            disabled={isUpdating}
            className="block w-32 pl-3 pr-8 py-1.5 text-sm border-gray-300 focus:outline-none focus:ring-[#005841] focus:border-[#005841] rounded-md bg-gray-50"
          >
            {Object.values(RequestStatus).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        ) : (
          <StatusBadge status={currentStatus} />
        )}
      </div>

      <div className="space-y-6">
        {/* Header Info */}
        <div className="border-b border-gray-100 pb-4">
          <div className="flex items-center text-sm text-gray-500 mb-2">
            <span className="font-medium text-gray-900 mr-2">{request.requesterName}</span>
            <span className="mx-2">•</span>
            <span>{formatDate(request.createdAt)}</span>
          </div>
          <div className="flex items-center text-gray-700 font-medium text-lg">
             <MapPin className="w-5 h-5 mr-2 text-[#005841]" />
             {request.location}
          </div>
        </div>

        {/* Description */}
        <div>
           <h3 className="text-sm font-bold text-gray-900 mb-2">요청 내용</h3>
           <p className="text-gray-800 whitespace-pre-wrap leading-relaxed p-4 bg-gray-50 rounded-xl">
             {request.description}
           </p>
        </div>

        {/* Images */}
        {request.imageUrls.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2">첨부 사진</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {request.imageUrls.map((url, idx) => (
                <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    <img src={url} alt={`Attachment ${idx}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cancel Button (Visible for Owner or Admin if not completed) */}
        {canCancel && (
          <div className="flex justify-end pt-2">
            <button
              onClick={handleCancelRequest}
              disabled={isUpdating}
              className="flex items-center px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-red-100"
            >
              <XCircle className="w-4 h-4 mr-1.5" />
              요청 취소하기
            </button>
          </div>
        )}

        {/* Comments Section */}
        <div className="pt-6 border-t border-gray-200">
          <h3 className="text-lg font-bold text-gray-900 mb-4">처리 내역 및 댓글</h3>
          
          <div className="space-y-4 mb-6">
            {request.comments.length === 0 ? (
              <p className="text-center text-gray-400 py-4 text-sm">아직 작성된 댓글이 없습니다.</p>
            ) : (
              request.comments.map((comment) => (
                <div key={comment.id} className="flex space-x-3">
                  <div className="flex-shrink-0 h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-[#005841] text-xs font-bold">
                    {comment.userName.charAt(0)}
                  </div>
                  <div className="flex-grow bg-gray-50 rounded-2xl rounded-tl-none px-4 py-3">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="text-sm font-bold text-gray-900">{comment.userName}</span>
                      <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-800">{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleCommentSubmit} className="relative">
             <input
               type="text"
               value={newComment}
               onChange={(e) => setNewComment(e.target.value)}
               placeholder="댓글을 입력하세요..."
               disabled={currentStatus === RequestStatus.CANCELLED}
               className="w-full pl-4 pr-12 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-[#005841] focus:border-[#005841] outline-none shadow-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
             />
             <button
               type="submit"
               disabled={!newComment.trim() || currentStatus === RequestStatus.CANCELLED}
               className="absolute right-2 top-1.5 p-1.5 bg-[#005841] text-white rounded-full hover:bg-[#004533] disabled:bg-gray-300 transition-colors"
             >
               <Send className="w-4 h-4" />
             </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestDetail;