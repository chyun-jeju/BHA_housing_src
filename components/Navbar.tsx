import React from 'react';
import { User } from '../types';
import { LogOut, Home, Settings } from 'lucide-react';

interface NavbarProps {
  user: User;
  onLogout: () => void;
  onNavigateHome: () => void;
  onNavigateProfile: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onNavigateHome, onNavigateProfile }) => {
  return (
    <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={onNavigateHome}>
            <Home className="h-6 w-6 text-[#005841] mr-2" />
            <h1 className="text-xl font-bold text-gray-900">BHA 사택관리</h1>
          </div>
          <div className="flex items-center space-x-2">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-sm font-medium text-gray-900">{user.displayName}</span>
              <span className="text-xs text-gray-500">{user.affiliation}</span>
            </div>
            
            <button
              onClick={onNavigateProfile}
              className="p-2 rounded-full text-gray-500 hover:text-[#005841] hover:bg-green-50 transition-colors"
              title="내 정보 수정"
            >
              <Settings className="h-5 w-5" />
            </button>

            <button
              onClick={onLogout}
              className="p-2 rounded-full text-gray-500 hover:text-red-600 hover:bg-gray-100 transition-colors"
              title="로그아웃"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;