import React, { useEffect } from 'react';
import { useAppStore } from './store';
import DashboardView from './views/DashboardView';
import OrderView from './views/OrderView';
import ProductionView from './views/ProductionView';
import InventoryView from './views/InventoryView';
import QcView from './views/QcView';
import DispatchView from './views/DispatchView';
import AdminView from './views/AdminView';
import SettingsView from './views/SettingsView';
import EmployeesView from './views/EmployeesView';
import LoginView from './views/LoginView';
import EmployeeDashboardView from './views/EmployeeDashboardView';

import {
  LayoutDashboard,
  ShoppingCart,
  Hammer,
  Package,
  ShieldCheck,
  Truck,
  Users,
  Sliders,
  Settings,
  Wifi,
  WifiOff,
  Sun,
  Moon,
  AlertTriangle,
  User,
  Bell,
  ClipboardList,
  Menu,
  X
} from 'lucide-react';

const App: React.FC = () => {
  const {
    currentTab,
    setCurrentTab,
    theme,
    toggleTheme,
    isOnline,
    setOnlineStatus,
    syncQueue,
    initialize,
    loading,
    error,
    isLoggedIn,
    loggedInUser,
    logout,
    orders,
    jobs,
    departments,
    notifications,
    unreadNotificationsCount,
    markNotificationsRead,
    attendance,
    advanceJob
  } = useAppStore();

  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [sidebarTab, setSidebarTab] = React.useState<'tasks' | 'notifs'>('tasks');
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  useEffect(() => {
    initialize();

    // Online/offline handlers
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [initialize, setOnlineStatus]);

  const navigateTo = (tab: string) => {
    setCurrentTab(tab);
    setMobileMenuOpen(false);
  };

  // View routing switcher
  const renderCurrentView = () => {
    switch (currentTab) {
      case 'dashboard': return <DashboardView />;
      case 'personal_dashboard': return <EmployeeDashboardView />;
      case 'orders': return <OrderView />;
      case 'production': return <ProductionView />;
      case 'inventory': return <InventoryView />;
      case 'qc': return <QcView />;
      case 'dispatch': return <DispatchView />;
      case 'employees': return <EmployeesView />;
      case 'admin': return <AdminView />;
      case 'settings': return <SettingsView />;
      default: return <DashboardView />;
    }
  };

  const getPageTitle = () => {
    switch (currentTab) {
      case 'dashboard': return { title: 'Operations Dashboard', desc: 'Real-time overview of manufacturing metrics' };
      case 'personal_dashboard': return { title: 'Personal Dashboard', desc: 'Welcome back, view workbench & shift status' };
      case 'orders': return { title: 'Orders & Catalog', desc: 'Inward customer orders & product templates' };
      case 'production': return { title: 'Worker Floor Station', desc: 'Active department jobs and clock timers' };
      case 'inventory': return { title: 'Inventory Ledger', desc: 'Procurement list, suppliers, and transactions' };
      case 'qc': return { title: 'Quality Assurance Portal', desc: 'Defect logging and rework loops' };
      case 'dispatch': return { title: 'Fulfillment & Dispatch', desc: 'Box packing and shipping tracking info' };
      case 'employees': return { title: 'Employees & Workforce', desc: 'Staff directory, permissions matrix, shifts' };
      case 'admin': return { title: 'Admin Setup Control', desc: 'Dynamic categories schema, workflow sequencer' };
      case 'settings': return { title: 'Database Config', desc: 'Toggle offline sandbox or live Supabase' };
      default: return { title: 'Jewellery ERP', desc: 'Enterprise Resource Planning' };
    }
  };

  const pageInfo = getPageTitle();

  const activeRole = loggedInUser?.role || 'Super Admin';

  const checkAccess = (tab: string) => {
    if (tab === 'personal_dashboard') return true;
    if (activeRole === 'Super Admin') return true;
    switch (tab) {
      case 'dashboard':
        return ['Super Admin', 'Production Manager'].includes(activeRole);
      case 'orders':
        return ['Super Admin', 'Production Manager', 'Store Executive'].includes(activeRole);
      case 'production':
        return ['Super Admin', 'Production Manager', 'Operator'].includes(activeRole);
      case 'inventory':
        return ['Super Admin', 'Production Manager', 'Inventory Manager'].includes(activeRole);
      case 'qc':
        return ['Super Admin', 'Production Manager', 'QC Inspector'].includes(activeRole);
      case 'dispatch':
        return ['Super Admin', 'Production Manager', 'Store Executive'].includes(activeRole);
      case 'employees':
        return ['Super Admin', 'HR Manager'].includes(activeRole);
      case 'admin':
      case 'settings':
        return ['Super Admin'].includes(activeRole);
      default:
        return false;
    }
  };

  // Badge calculations
  const heldOrdersCount = orders.filter(o => o.status_id === 's-5').length;
  const qcDeptId = departments.find(d => d.name.toLowerCase().includes('quality'))?.id || 'd-5';
  const qcPendingCount = jobs.filter(j => j.status === 'pending' && j.department_id === qcDeptId).length;
  const readyDispatchCount = orders.filter(o => o.status_id === 's-4').length;

  if (!isLoggedIn) {
    return <LoginView />;
  }

  return (
    <div className="app-container">
      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && (
        <div className="mobile-menu-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar Navigation */}
      <aside className={`app-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="logo-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="logo-icon">J</div>
            <div className="logo-text">JewelFlow ERP</div>
          </div>
          {/* Close Menu Button on Mobile Drawer */}
          <button 
            type="button" 
            className="mobile-only-hamburger btn btn-secondary btn-icon-only" 
            style={{ width: '30px', height: '30px', padding: 0 }}
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={14} style={{ color: 'var(--text-primary)' }} />
          </button>
        </div>

        <nav className="nav-links">
          {checkAccess('personal_dashboard') && (
            <button className={`nav-link ${currentTab === 'personal_dashboard' ? 'active' : ''}`} onClick={() => navigateTo('personal_dashboard')}>
              <User /> My Dashboard
            </button>
          )}
          {checkAccess('dashboard') && (
            <button className={`nav-link ${currentTab === 'dashboard' ? 'active' : ''}`} onClick={() => navigateTo('dashboard')}>
              <LayoutDashboard /> Dashboard
            </button>
          )}
          {checkAccess('orders') && (
            <button className={`nav-link ${currentTab === 'orders' ? 'active' : ''}`} onClick={() => navigateTo('orders')}>
              <ShoppingCart /> Orders & Catalog
              {heldOrdersCount > 0 && (
                <span style={{ 
                  marginLeft: 'auto', 
                  backgroundColor: 'rgba(245, 158, 11, 0.15)', 
                  color: '#f59e0b', 
                  border: '1px solid #f59e0b', 
                  fontSize: '10px', 
                  fontWeight: '700', 
                  padding: '2px 6px', 
                  borderRadius: '4px' 
                }}>
                  {heldOrdersCount} Hold
                </span>
              )}
            </button>
          )}
          {checkAccess('production') && (
            <button className={`nav-link ${currentTab === 'production' ? 'active' : ''}`} onClick={() => navigateTo('production')}>
              <Hammer /> Worker Floor
            </button>
          )}
          {checkAccess('inventory') && (
            <button className={`nav-link ${currentTab === 'inventory' ? 'active' : ''}`} onClick={() => navigateTo('inventory')}>
              <Package /> Material Inventory
            </button>
          )}
          {checkAccess('qc') && (
            <button className={`nav-link ${currentTab === 'qc' ? 'active' : ''}`} onClick={() => navigateTo('qc')}>
              <ShieldCheck /> QA & Rework
              {qcPendingCount > 0 && (
                <span style={{ 
                  marginLeft: 'auto', 
                  backgroundColor: 'rgba(239, 68, 68, 0.15)', 
                  color: '#ef4444', 
                  border: '1px solid #ef4444', 
                  fontSize: '10px', 
                  fontWeight: '700', 
                  padding: '2px 6px', 
                  borderRadius: '4px' 
                }}>
                  {qcPendingCount} QC
                </span>
              )}
            </button>
          )}
          {checkAccess('dispatch') && (
            <button className={`nav-link ${currentTab === 'dispatch' ? 'active' : ''}`} onClick={() => navigateTo('dispatch')}>
              <Truck /> Packing & Dispatch
              {readyDispatchCount > 0 && (
                <span style={{ 
                  marginLeft: 'auto', 
                  backgroundColor: 'rgba(59, 130, 246, 0.15)', 
                  color: '#3b82f6', 
                  border: '1px solid #3b82f6', 
                  fontSize: '10px', 
                  fontWeight: '700', 
                  padding: '2px 6px', 
                  borderRadius: '4px' 
                }}>
                  {readyDispatchCount} Ready
                </span>
              )}
            </button>
          )}
          {checkAccess('employees') && (
            <button className={`nav-link ${currentTab === 'employees' ? 'active' : ''}`} onClick={() => navigateTo('employees')}>
              <Users /> Employees
            </button>
          )}
          {checkAccess('admin') && (
            <button className={`nav-link ${currentTab === 'admin' ? 'active' : ''}`} onClick={() => navigateTo('admin')}>
              <Sliders /> Admin Setup
            </button>
          )}
          {checkAccess('settings') && (
            <button className={`nav-link ${currentTab === 'settings' ? 'active' : ''}`} onClick={() => navigateTo('settings')}>
              <Settings /> Database Config
            </button>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="flex-between">
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Theme</span>
            <button className="btn btn-secondary btn-icon-only btn-sm" onClick={toggleTheme} title="Toggle light/dark theme">
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
          <div className="user-badge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <div className="user-avatar" style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {loggedInUser?.name?.split(' ').map((n: any) => n[0]).join('').substring(0, 2).toUpperCase() || 'AD'}
              </div>
              <div className="user-info">
                <span className="user-name" style={{ fontSize: '13px', fontWeight: '600', color: '#fff' }}>{loggedInUser?.name || 'ERP Admin'}</span>
                <span className="user-role" style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{loggedInUser?.role || 'Administrator'}</span>
              </div>
            </div>
            <button 
              className="btn btn-secondary btn-sm" 
              style={{ padding: '4px 8px', fontSize: '10px', minWidth: 'auto', border: '1px solid rgba(255,255,255,0.08)' }}
              onClick={logout}
              title="Log out from session"
            >
              Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Main Panel View */}
      <main className="main-content">
        <header className="app-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button 
              type="button"
              className="btn btn-secondary btn-icon-only mobile-only-hamburger" 
              onClick={() => setMobileMenuOpen(true)}
              style={{ padding: '6px', alignItems: 'center', justifyContent: 'center' }}
            >
              <Menu size={18} style={{ color: 'var(--text-primary)' }} />
            </button>
            <div className="page-title-section">
              <h1 className="page-title" style={{ fontSize: '20px', margin: 0 }}>{pageInfo.title}</h1>
              <span className="page-subtitle">{pageInfo.desc}</span>
            </div>
          </div>

          <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            {/* Authenticated User Profile Badge */}
            <div className="header-user-badge" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 12px', borderRadius: '20px', border: '1px solid var(--border-color)', backgroundColor: 'var(--bg-secondary)' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }}></div>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-primary)' }}>
                {loggedInUser?.name || 'Jewel Admin'}
              </span>
              <span style={{ fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '12px', backgroundColor: 'rgba(255, 255, 255, 0.08)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {loggedInUser?.role || 'Super Admin'}
              </span>
            </div>

            {/* Tasks toggle indicator */}
            <button 
              type="button" 
              className="btn btn-secondary btn-icon-only" 
              style={{ position: 'relative', width: '32px', height: '32px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => {
                if (activeRole === 'Super Admin') {
                  setSidebarTab('tasks');
                  setSidebarOpen(true);
                } else {
                  setCurrentTab('personal_dashboard');
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('employee-dashboard-tab-switch', { detail: { tab: 'tasks' } }));
                  }, 50);
                }
              }}
              title="My Assigned Tasks"
            >
              <ClipboardList size={15} style={{ color: 'var(--text-primary)' }} />
              {jobs.filter(j => j.assigned_employee_id === (loggedInUser?.employee_id || loggedInUser?.id) && j.status !== 'completed').length > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  backgroundColor: 'var(--color-primary)',
                  color: '#000',
                  fontSize: '8px',
                  fontWeight: '800',
                  padding: '2px 4px',
                  borderRadius: '50%',
                  lineHeight: 1
                }}>
                  {jobs.filter(j => j.assigned_employee_id === (loggedInUser?.employee_id || loggedInUser?.id) && j.status !== 'completed').length}
                </span>
              )}
            </button>

            {/* Notifications toggle indicator */}
            <button 
              type="button" 
              className="btn btn-secondary btn-icon-only" 
              style={{ position: 'relative', width: '32px', height: '32px', borderRadius: '50%', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              onClick={() => {
                if (activeRole === 'Super Admin') {
                  setSidebarTab('notifs');
                  setSidebarOpen(true);
                  markNotificationsRead();
                } else {
                  setCurrentTab('personal_dashboard');
                  setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('employee-dashboard-tab-switch', { detail: { tab: 'notifications' } }));
                  }, 50);
                }
              }}
              title="Notifications Panel"
            >
              <Bell size={15} style={{ color: 'var(--text-primary)' }} />
              {unreadNotificationsCount > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-4px',
                  right: '-4px',
                  backgroundColor: 'var(--color-warning)',
                  color: '#000',
                  fontSize: '8px',
                  fontWeight: '800',
                  padding: '2px 4px',
                  borderRadius: '50%',
                  lineHeight: 1
                }}>
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Offline sync alert */}
            {syncQueue.length > 0 && (
              <div className="sync-badge">
                <AlertTriangle size={12} />
                <span>{syncQueue.length} Logs Queued Offline</span>
              </div>
            )}

            {/* Online Indicator */}
            <div className={`network-indicator ${isOnline ? 'network-online' : 'network-offline'}`}>
              {isOnline ? (
                <>
                  <Wifi size={14} /> Online
                </>
              ) : (
                <>
                  <WifiOff size={14} /> Offline Mode
                </>
              )}
            </div>
          </div>
        </header>

        {/* Global Error Banner */}
        {error && (
          <div style={{
            backgroundColor: 'var(--color-danger-glow)',
            color: 'var(--color-danger)',
            padding: '12px 32px',
            borderBottom: '1px solid var(--color-danger)',
            fontSize: '13px',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="content-body">
          {loading && (
            <div style={{
              position: 'fixed',
              top: '74px',
              right: '32px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'var(--bg-secondary)',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid var(--border-color)',
              fontSize: '12px',
              zIndex: 99
            }}>
              <div className="spinner" /> Loading cache...
            </div>
          )}

          {renderCurrentView()}
        </div>

        {/* Sliding Sidebar Drawer */}
        {sidebarOpen && (
          <>
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(0,0,0,0.5)',
                backdropFilter: 'blur(2.8px)',
                zIndex: 999
              }}
              onClick={() => setSidebarOpen(false)}
            />
            <div 
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                width: '380px',
                height: '100vh',
                backgroundColor: 'var(--bg-secondary)',
                borderLeft: '1px solid var(--border-color)',
                boxShadow: '-4px 0 25px rgba(0,0,0,0.3)',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                padding: '24px',
                animation: 'slideIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '800', fontFamily: 'var(--font-heading)' }}>
                  {sidebarTab === 'tasks' ? '📋 My Active Tasks' : '🔔 Notifications'}
                </h3>
                <button 
                  className="btn btn-secondary btn-sm" 
                  onClick={() => setSidebarOpen(false)}
                  style={{ padding: '4px 10px', fontSize: '11px' }}
                >
                  Close
                </button>
              </div>

              {/* Sidebar Tabs Switcher */}
              <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', marginBottom: '18px' }}>
                <button 
                  type="button"
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderBottom: sidebarTab === 'tasks' ? '2px solid var(--color-primary)' : 'none',
                    color: sidebarTab === 'tasks' ? 'var(--color-primary)' : 'var(--text-muted)',
                    fontWeight: '800',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                  onClick={() => setSidebarTab('tasks')}
                >
                  My Tasks
                </button>
                <button 
                  type="button"
                  style={{
                    flex: 1,
                    padding: '10px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    borderBottom: sidebarTab === 'notifs' ? '2px solid var(--color-primary)' : 'none',
                    color: sidebarTab === 'notifs' ? 'var(--color-primary)' : 'var(--text-muted)',
                    fontWeight: '800',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                  onClick={() => {
                    setSidebarTab('notifs');
                    markNotificationsRead();
                  }}
                >
                  Notifications
                </button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {sidebarTab === 'tasks' ? (
                  <>
                    {jobs.filter(j => j.assigned_employee_id === (loggedInUser?.employee_id || loggedInUser?.id) && j.status !== 'completed').length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 20px', fontSize: '13px' }}>
                        No pending tasks assigned to your workbench today.
                      </div>
                    ) : (
                      jobs.filter(j => j.assigned_employee_id === (loggedInUser?.employee_id || loggedInUser?.id) && j.status !== 'completed').map(job => (
                        <div key={job.id} style={{ padding: '14px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                          <div style={{ fontWeight: '800', fontSize: '13px', color: 'var(--text-primary)' }}>{job.order_items?.products?.name || 'Custom Jewel Design'}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                            Step: <strong>{job.workflow_steps?.name}</strong> | Status: <span className={`badge ${job.status === 'in_progress' ? 'badge-info' : 'badge-warning'}`} style={{ fontSize: '9px', padding: '2px 6px', marginLeft: '6px' }}>{job.status}</span>
                          </div>
                          
                          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                            {job.status === 'pending' && (
                              <button 
                                className="btn btn-primary btn-sm" 
                                style={{ padding: '4px 10px', fontSize: '11px', flex: 1 }}
                                onClick={async () => {
                                  const todayStr = new Date().toISOString().split('T')[0];
                                  const hasClockedIn = attendance.some(a => a.employee_id === (loggedInUser?.employee_id || loggedInUser?.id) && a.date === todayStr && a.clock_in);
                                  if (!hasClockedIn) {
                                    alert('⚠️ Check-In Required: Please clock in today before starting workbench tasks.');
                                    return;
                                  }
                                  await advanceJob(job.id, 'in_progress', 'Started job from sidebar', loggedInUser?.employee_id || loggedInUser?.id);
                                }}
                              >
                                Clock In
                              </button>
                            )}
                            {job.status === 'in_progress' && (
                              <button 
                                className="btn btn-success btn-sm" 
                                style={{ padding: '4px 10px', fontSize: '11px', flex: 1 }}
                                onClick={async () => {
                                  await advanceJob(job.id, 'completed', 'Completed task from sidebar', loggedInUser?.employee_id || loggedInUser?.id);
                                }}
                              >
                                Complete Task
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </>
                ) : (
                  <>
                    {notifications.length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px 20px', fontSize: '13px' }}>
                        No recent system alerts.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div key={n.id} style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)', borderLeft: `3px solid ${n.type === 'task' ? 'var(--color-primary)' : 'var(--color-warning)'}` }}>
                          <div style={{ fontWeight: '800', fontSize: '12px', color: 'var(--text-primary)' }}>{n.title}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px', lineHeight: 1.4 }}>{n.desc}</div>
                          <div style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: '6px', textAlign: 'right' }}>
                            {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      ))
                    )}
                  </>
                )}
              </div>
            </div>
            
            <style>{`
              @keyframes slideIn {
                from { transform: translateX(100%); }
                to { transform: translateX(0); }
              }
            `}</style>
          </>
        )}
      </main>
    </div>
  );
};

export default App;
