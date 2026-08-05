import React, { useState } from 'react';
import { useAppStore } from '../store';
import { ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import Modal from '../components/Modal';

export const QcView: React.FC = () => {
  const { rework, resolveRework, jobs } = useAppStore();

  const [activeSubTab, setActiveSubTab] = useState<'rework' | 'history'>('rework');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRework, setSelectedRework] = useState<any>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRework || !resolutionNotes) return;

    await resolveRework(selectedRework.id, resolutionNotes);
    setModalOpen(false);
    setSelectedRework(null);
    setResolutionNotes('');
  };

  // Inspect history calculation: retrieve jobs that have QC audits
  const inspectHistoryJobs = jobs.filter(j => 
    j.departments?.code === 'QC' && j.status === 'completed'
  );

  return (
    <div className="flex-column gap-20">
      <div className="flex-between">
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>Quality Assurance & Rework</h2>
          <p className="page-subtitle">Track defect inspections, manage the rework queue, and check QA logs</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className={`btn ${activeSubTab === 'rework' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveSubTab('rework')}
          >
            Active Rework Queue ({rework.length})
          </button>
          <button
            className={`btn ${activeSubTab === 'history' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveSubTab('history')}
          >
            Inspections Log Ledger
          </button>
        </div>
      </div>

      {activeSubTab === 'rework' && (
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Pending Defect Reworks</h3>
            <span className="badge badge-danger">{rework.length} Pending</span>
          </div>

          <div className="table-container">
            {rework.length === 0 ? (
              <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
                No active rework logs. All items passed quality audit parameters!
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Item SKU</th>
                    <th>Product</th>
                    <th>Defect Reason</th>
                    <th>Supervisor Instructions</th>
                    <th>Date Logged</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rework.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>
                        {item.production_jobs?.order_items?.products?.sku}
                      </td>
                      <td style={{ fontWeight: '600' }}>
                        {item.production_jobs?.order_items?.products?.name}
                      </td>
                      <td>
                        <span className="badge badge-danger">
                          <AlertCircle size={10} /> {item.reason}
                        </span>
                      </td>
                      <td>{item.instructions || 'Inspect element and resolve base flaws'}</td>
                      <td>{new Date(item.created_at).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-primary btn-sm" onClick={() => {
                          setSelectedRework(item);
                          setResolutionNotes('');
                          setModalOpen(true);
                        }}>
                          Resolve Rework
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'history' && (
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Completed Quality Inspections</h3>
            <span className="badge badge-success">{inspectHistoryJobs.length} Audited</span>
          </div>

          <div className="table-container">
            {inspectHistoryJobs.length === 0 ? (
              <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
                No quality inspection logs recorded yet.
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Job Code</th>
                    <th>Item / Product</th>
                    <th>Outcome</th>
                    <th>Auditor Remarks</th>
                    <th>Duration Spent</th>
                    <th>Date Inspected</th>
                  </tr>
                </thead>
                <tbody>
                  {inspectHistoryJobs.map(job => (
                    <tr key={job.id}>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{job.id.substring(0, 6).toUpperCase()}</td>
                      <td style={{ fontWeight: '600' }}>{job.order_items?.products?.name}</td>
                      <td>
                        <span className="badge badge-success">
                          <ShieldCheck size={10} /> Passed
                        </span>
                      </td>
                      <td>{job.notes || 'Inspection details verified'}</td>
                      <td>{Math.floor(job.duration_seconds / 60)} mins</td>
                      <td>{new Date(job.completion_time).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Rework Resolution Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Log Rework Actions">
        <form onSubmit={handleResolveSubmit} className="flex-column gap-20">
          <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '14px', borderRadius: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Original Defect:</span>
            <div style={{ fontWeight: '700', color: 'var(--color-danger)', marginTop: '4px' }}>
              {selectedRework?.reason}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '6px' }}>
              Instructions: {selectedRework?.instructions}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Actions Performed to Resolve Defect</label>
            <textarea
              className="form-textarea"
              required
              placeholder="e.g. Grounded base metal nodes, buffed scratch off base, replated Gold to 2 microns..."
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <CheckCircle2 size={14} /> Clear Defect & Restart Stage Clock
          </button>
        </form>
      </Modal>
    </div>
  );
};
export default QcView;
