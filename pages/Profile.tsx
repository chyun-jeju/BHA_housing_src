import React, { useState } from 'react';
import { User } from '../types';
import { updateUserProfile } from '../services/mockService';
import { ArrowLeft, Save } from 'lucide-react';

interface ProfileProps {
  user: User;
  onBack: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onBack }) => {
  const [formData, setFormData] = useState({
    displayName: user.displayName,
    address: user.address,
    contact: user.contact,
    affiliation: user.affiliation
  });
  const [passwords, setPasswords] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  
  const [loading, setLoading] = useState(false);

  const handleInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswords({ ...passwords, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updates: any = { ...formData };
      
      if (passwords.newPassword) {
        if (passwords.newPassword.length < 6) {
          alert('비밀번호는 6자 이상이어야 합니다.');
          setLoading(false);
          return;
        }
        if (passwords.newPassword !== passwords.confirmPassword) {
          alert('비밀번호가 일치하지 않습니다.');
          setLoading(false);
          return;
        }
        updates.password = passwords.newPassword;
      }

      await updateUserProfile(user.uid, updates);
      alert('회원 정보가 수정되었습니다.');
      // Passwords clear
      setPasswords({ newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error(error);
      alert('수정 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 bg-white min-h-screen sm:min-h-0 sm:rounded-xl sm:shadow-sm sm:my-6">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold ml-2">내 정보 관리</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
           <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">기본 정보</h3>
           <div className="grid grid-cols-1 gap-y-4 gap-x-4 sm:grid-cols-6">
             <div className="sm:col-span-4">
               <label className="block text-sm font-medium text-gray-700">이메일 (ID)</label>
               <input type="text" disabled value={user.email} className="mt-1 block w-full bg-gray-100 border border-gray-300 rounded-md shadow-sm py-2 px-3 text-gray-500 sm:text-sm" />
             </div>
             
             <div className="sm:col-span-3">
               <label className="block text-sm font-medium text-gray-700">이름</label>
               <input type="text" name="displayName" value={formData.displayName} onChange={handleInfoChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
             </div>

             <div className="sm:col-span-3">
               <label className="block text-sm font-medium text-gray-700">소속</label>
               <input type="text" name="affiliation" value={formData.affiliation} onChange={handleInfoChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
             </div>

             <div className="sm:col-span-6">
               <label className="block text-sm font-medium text-gray-700">주소</label>
               <input type="text" name="address" value={formData.address} onChange={handleInfoChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
             </div>

             <div className="sm:col-span-6">
               <label className="block text-sm font-medium text-gray-700">연락처</label>
               <input type="text" name="contact" value={formData.contact} onChange={handleInfoChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
             </div>
           </div>
        </div>

        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
          <h3 className="text-sm font-bold text-gray-900 mb-4 uppercase tracking-wide">비밀번호 변경</h3>
          <p className="text-xs text-gray-500 mb-4">변경을 원하실 경우에만 입력하세요.</p>
          <div className="space-y-4">
            <div>
               <label className="block text-sm font-medium text-gray-700">새 비밀번호</label>
               <input type="password" name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
               <label className="block text-sm font-medium text-gray-700">새 비밀번호 확인</label>
               <input type="password" name="confirmPassword" value={passwords.confirmPassword} onChange={handlePasswordChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <Save className="w-5 h-5 mr-2" />
            {loading ? '저장 중...' : '저장하기'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Profile;