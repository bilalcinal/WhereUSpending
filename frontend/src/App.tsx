import { BrowserRouter, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import './App.css';
import { useEffect, useState } from 'react';
import Dashboard from './pages/Dashboard';
import Accounts from './pages/Accounts';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Recurring from './pages/Recurring';
import Tags from './pages/Tags';
import Login from './pages/Login';
import { useAuth } from './store/auth';
import { 
  ChartBarIcon, 
  BanknotesIcon, 
  CreditCardIcon, 
  CalendarIcon, 
  TagIcon, 
  ArrowRightOnRectangleIcon,
  Bars3Icon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const auth = useAuth();
  const location = useLocation();
  
  const navItems = [
    { path: '/dashboard', name: 'Dashboard', icon: ChartBarIcon },
    { path: '/accounts', name: 'Hesaplar', icon: BanknotesIcon },
    { path: '/transactions', name: 'İşlemler', icon: CreditCardIcon },
    { path: '/budgets', name: 'Bütçeler', icon: CalendarIcon },
    { path: '/recurring', name: 'Tekrarlayan', icon: CalendarIcon },
    { path: '/tags', name: 'Kategoriler', icon: TagIcon },
  ];

  const handleLogout = () => {
    auth.logout();
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <motion.div
        className={`sidebar ${isOpen ? 'open' : ''}`}
        initial={{ x: -280 }}
        animate={{ x: isOpen ? 0 : -280 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="sidebar-header">
          <h2>Finans Takip</h2>
          <p>Harcamalarınızı yönetin</p>
        </div>
        
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <Icon />
                {item.name}
              </Link>
            );
          })}
        </nav>
        
        <div style={{ padding: '16px 24px', flexShrink: 0 }}>
          <button
            onClick={handleLogout}
            className="nav-item"
            style={{ width: '100%', justifyContent: 'flex-start' }}
          >
            <ArrowRightOnRectangleIcon />
            Çıkış Yap
          </button>
        </div>
      </motion.div>
    </>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app">
      {/* Mobile menu button */}
      <button
        className="mobile-menu-button"
        onClick={() => setSidebarOpen(true)}
      >
        <Bars3Icon width={24} height={24} />
      </button>

      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <div className="main-content">
        {children}
      </div>
    </div>
  );
}

function AppRoutes() {
  const [isAuthed, setIsAuthed] = useState(false);
  const auth = useAuth();
  const location = useLocation();

  useEffect(() => {
    auth.hydrate();
    if (auth.accessToken) setIsAuthed(true);
  }, []);

  useEffect(() => {
    if (location.pathname !== '/login') auth.setLastRoute(location.pathname);
  }, [location.pathname]);

  if (!isAuthed) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLoggedIn={() => setIsAuthed(true)} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/budgets" element={<Budgets />} />
        <Route path="/recurring" element={<Recurring />} />
        <Route path="/tags" element={<Tags />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
