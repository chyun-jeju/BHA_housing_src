import React, { useState, useEffect } from 'react';
import { User, ServiceRequest } from './types';
import { getCurrentUser, fetchRequests, logoutMockUser } from './services/mockService';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import CreateRequest from './pages/CreateRequest';
import RequestDetail from './pages/RequestDetail';
import UserManagement from './pages/UserManagement';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// Routing types
type ViewState = 'DASHBOARD' | 'CREATE' | 'DETAIL' | 'USER_MANAGE' | 'LOGIN' | 'REGISTER' | 'PROFILE';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState>('LOGIN'); // Default to LOGIN, will check auth in useEffect
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Initialize User
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setView('DASHBOARD');
    }
  }, []);

  // Fetch Requests when user is logged in
  useEffect(() => {
    if (user) {
      loadRequests();
    }
  }, [user]);

  const loadRequests = async () => {
    setLoadingData(true);
    const data = await fetchRequests();
    setRequests(data);
    setLoadingData(false);
  };

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    logoutMockUser();
    setUser(null);
    setView('LOGIN');
  };

  const handleRequestClick = (req: ServiceRequest) => {
    setSelectedRequest(req);
    setView('DETAIL');
  };

  const handleCreateSuccess = () => {
    loadRequests();
    setView('DASHBOARD');
  };

  const handleDetailUpdate = () => {
    loadRequests();
  };

  // Unauthenticated Views
  if (!user) {
    if (view === 'REGISTER') {
      return <Register onBack={() => setView('LOGIN')} />;
    }
    return <Login onLogin={handleLogin} onGoToRegister={() => setView('REGISTER')} />;
  }

  // Authenticated Views
  return (
    <div className="min-h-screen bg-slate-50 pb-10">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onNavigateHome={() => setView('DASHBOARD')} 
        onNavigateProfile={() => setView('PROFILE')}
      />
      
      <main>
        {view === 'DASHBOARD' && (
          <Dashboard 
            user={user} 
            requests={requests} 
            onCreateClick={() => setView('CREATE')}
            onRequestClick={handleRequestClick}
            onManageUsersClick={() => setView('USER_MANAGE')}
          />
        )}

        {view === 'CREATE' && (
          <CreateRequest 
            user={user} 
            onBack={() => setView('DASHBOARD')}
            onRequestCreated={handleCreateSuccess}
          />
        )}

        {view === 'DETAIL' && selectedRequest && (
          <RequestDetail 
            user={user} 
            request={requests.find(r => r.id === selectedRequest.id) || selectedRequest}
            onBack={() => setView('DASHBOARD')}
            onUpdate={handleDetailUpdate}
          />
        )}

        {view === 'USER_MANAGE' && (
          <UserManagement 
            currentUser={user}
            onBack={() => setView('DASHBOARD')}
          />
        )}

        {view === 'PROFILE' && (
          <Profile 
            user={user}
            onBack={() => setView('DASHBOARD')}
          />
        )}
      </main>
    </div>
  );
};

export default App;