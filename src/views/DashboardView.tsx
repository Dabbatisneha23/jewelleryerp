import React from 'react';
import { useAppStore } from '../store';
import { AlertTriangle, User, RefreshCw } from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { 
    orders, jobs, materials, departments, rework, refreshCache, loading, employees
  } = useAppStore();

  // Metrics Calculations
  const activeOrdersCount = orders.filter(o => o.statuses?.name === 'In Production').length;
  const activeJobs = jobs.filter(j => j.status === 'in_progress');
  const floorLoadCount = employees.filter(e => e.is_checked_in).length;
  const criticalMaterialsCount = materials.filter(m => Number(m.stock_quantity) <= Number(m.reorder_level)).length;
  const openReworksCount = rework.length;

  // Department bottlenecks calculation
  const getDeptLoad = (deptId: string) => {
    return jobs.filter(j => j.department_id === deptId && (j.status === 'in_progress' || j.status === 'pending')).length;
  };

  const maxLoad = Math.max(...departments.map(d => getDeptLoad(d.id)), 1);

  return (
    <div className="flex-column gap-20">
      {/* Top Banner & Refresh */}
      <div className="flex-between">
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>Operations Dashboard</h2>
          <p className="page-subtitle">Real-time status of orders, departments, and inventory</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={refreshCache} disabled={loading}>
          <RefreshCw className={`spinner-icon ${loading ? 'spinner' : ''}`} style={{ width: '16px', height: '16px' }} />
          Refresh Data
        </button>
      </div>

      {/* Grid of Key Stats */}
      <div className="dashboard-stats">
        <div className="glass-panel stat-card stat-primary">
          <div className="stat-icon">
            <RefreshCw style={{ width: '22px', height: '22px' }} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Orders in Production</span>
            <span className="stat-value">{activeOrdersCount}</span>
          </div>
        </div>

        <div className="glass-panel stat-card stat-info">
          <div className="stat-icon">
            <User style={{ width: '22px', height: '22px' }} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Active Floor Staff Clocked In</span>
            <span className="stat-value">{floorLoadCount}</span>
          </div>
        </div>

        <div className="glass-panel stat-card stat-warning">
          <div className="stat-icon">
            <AlertTriangle style={{ width: '22px', height: '22px' }} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Material Shortages</span>
            <span className="stat-value">{criticalMaterialsCount}</span>
          </div>
        </div>

        <div className="glass-panel stat-card stat-danger">
          <div className="stat-icon">
            <AlertTriangle style={{ width: '22px', height: '22px' }} />
          </div>
          <div className="stat-details">
            <span className="stat-label">Active Rework Requests</span>
            <span className="stat-value">{openReworksCount}</span>
          </div>
        </div>
      </div>

      {/* Analytics Rows */}
      <div className="grid-2">
        {/* Department Workloads (Bottlenecks) */}
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Department Load & Bottlenecks</h3>
            <span className="page-subtitle">Total pending & active jobs</span>
          </div>
          <div className="flex-column gap-10" style={{ marginTop: '16px' }}>
            {departments.map(dept => {
              const count = getDeptLoad(dept.id);
              const pct = (count / maxLoad) * 100;
              return (
                <div key={dept.id} className="flex-column gap-10">
                  <div className="flex-between">
                    <span style={{ fontSize: '13px', fontWeight: '600' }}>
                      {dept.name} ({dept.code})
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: '700', color: count > 0 ? 'var(--color-primary)' : 'var(--text-muted)' }}>
                      {count} Jobs
                    </span>
                  </div>
                  <div style={{
                    width: '100%', 
                    height: '8px', 
                    backgroundColor: 'var(--bg-tertiary)', 
                    borderRadius: '4px',
                    overflow: 'hidden',
                    position: 'relative'
                  }}>
                    <div style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: count > 4 ? 'linear-gradient(90deg, var(--color-warning), var(--color-danger))' : 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                      borderRadius: '4px',
                      transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Inventory Warning & Quick Status */}
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Material Stock Alert Levels</h3>
            <span className="badge badge-warning">{criticalMaterialsCount} Warning(s)</span>
          </div>
          <div className="table-container" style={{ border: 'none', marginTop: '10px' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th>Stock</th>
                  <th>Limit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {materials.slice(0, 6).map(mat => {
                  const isShortage = Number(mat.stock_quantity) <= Number(mat.reorder_level);
                  return (
                    <tr key={mat.id}>
                      <td style={{ fontWeight: '600' }}>{mat.name}</td>
                      <td>{mat.stock_quantity} {mat.unit}</td>
                      <td>{mat.reorder_level} {mat.unit}</td>
                      <td>
                        <span className={`badge ${isShortage ? 'badge-danger' : 'badge-success'}`}>
                          {isShortage ? 'Reorder' : 'Healthy'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Active Jobs Floor Stream */}
      <div className="glass-panel">
        <div className="panel-title">
          <h3>Active Production Floor Stream</h3>
          <span className="badge badge-info">{activeJobs.length} Processing</span>
        </div>
        <div className="table-container">
          {activeJobs.length === 0 ? (
            <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
              No production jobs currently active. Use the worker panel to check in.
            </div>
          ) : (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Job Code</th>
                  <th>Item / Product</th>
                  <th>Department</th>
                  <th>Assigned Employee</th>
                  <th>Status</th>
                  <th>Elapsed Time</th>
                </tr>
              </thead>
              <tbody>
                {activeJobs.map(job => {
                  const startTime = new Date(job.start_time).toLocaleTimeString();
                  return (
                    <tr key={job.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600' }}>
                        {job.id.substring(0, 6).toUpperCase()}
                      </td>
                      <td>{job.order_items?.products?.name || 'Jewellery Item'}</td>
                      <td>
                        <span className="badge badge-primary">{job.departments?.name}</span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="user-avatar" style={{ width: '24px', height: '24px', fontSize: '10px' }}>
                            {job.profiles?.name?.substring(0, 2).toUpperCase() || 'UN'}
                          </div>
                          <span>{job.profiles?.name || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-warning" style={{ animation: 'pulse-opacity 2s infinite' }}>
                          {job.status}
                        </span>
                      </td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>
                        Started {startTime}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
export default DashboardView;
