import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import FileUpload from './FileUpload';
import ChartGenerator from './ChartGenerator';
import AdminPanel from './AdminPanel';
import AnalysisHistory from './AnalysisHistory';
import './Dashboard.css';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');
  const [uploadHistory, setUploadHistory] = useState([]);
  const history = useHistory();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      history.push('/login');
      return;
    }

    // Fetch user data and upload history
    fetchUserData();
    fetchUploadHistory();
  }, [history]);

  const fetchUserData = async () => {
    try {
      const response = await fetch('/api/user/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchUploadHistory = async () => {
    try {
      const response = await fetch('/api/user/upload-history', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const history = await response.json();
        setUploadHistory(history);
      }
    } catch (error) {
      console.error('Error fetching upload history:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    history.push('/login');
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'upload':
        return <FileUpload onUploadSuccess={fetchUploadHistory} />;
      case 'charts':
        return <ChartGenerator />;
      case 'history':
        return <AnalysisHistory history={uploadHistory} />;
      case 'admin':
        return user?.role === 'admin' ? <AdminPanel /> : <div className="access-denied">Access Denied</div>;
      default:
        return <FileUpload onUploadSuccess={fetchUploadHistory} />;
    }
  };

  if (!user) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1 className="dashboard-title">
            📊 Excel Analytics Platform
          </h1>
                     <div className="user-info">
             <span className="welcome-text">
               Welcome, {user.name}! 
               <span className="user-role">({user.role === 'admin' ? '👑 Admin' : '👤 User'})</span>
             </span>
             <button className="logout-btn" onClick={handleLogout}>
               Logout
             </button>
           </div>
        </div>
      </header>

             <nav className="dashboard-nav">
         <button
           className={`nav-tab ${activeTab === 'upload' ? 'active' : ''}`}
           onClick={() => setActiveTab('upload')}
         >
           📁 Upload Files
         </button>
         <button
           className={`nav-tab ${activeTab === 'charts' ? 'active' : ''}`}
           onClick={() => setActiveTab('charts')}
         >
           📈 Generate Charts
         </button>
         <button
           className={`nav-tab ${activeTab === 'history' ? 'active' : ''}`}
           onClick={() => setActiveTab('history')}
         >
           📋 Analysis History
         </button>
         {user?.role === 'admin' && (
           <button
             className={`nav-tab ${activeTab === 'admin' ? 'active' : ''}`}
             onClick={() => setActiveTab('admin')}
           >
             👑 Admin Panel
           </button>
         )}
       </nav>

      <main className="dashboard-main">
        {renderTabContent()}
      </main>
    </div>
  );
};

export default Dashboard;
