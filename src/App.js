import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import Footer from './components/Footer';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Posts from './pages/Posts';
import Polls from './pages/Polls';
import Backup from './pages/Backup';

// Добавим импорты
import UserManagement from './pages/UserManagement';
import Organization from './pages/Organization';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
// В компоненте App добавим новые маршруты:
function App() {
  return (
    <Router>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/posts" element={<Posts />} />
            <Route path="/polls" element={<Polls />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/organization" element={<Organization />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/backup" element={<Backup />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Layout>
        <Footer></Footer>
      </AuthProvider>
    </Router>
  );
}

export default App;
