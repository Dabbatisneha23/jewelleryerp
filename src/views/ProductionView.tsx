import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { Clock, Play, CheckCircle, FileText } from 'lucide-react';
import Modal from '../components/Modal';

// Component helper for active job timers
const JobTimer: React.FC<{ startTime: string }> = ({ startTime }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = new Date(startTime).getTime();
    setElapsed(Math.floor((Date.now() - start) / 1000));

    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return [
      h.toString().padStart(2, '0'),
      m.toString().padStart(2, '0'),
      s.toString().padStart(2, '0')
    ].join(':');
  };

  return <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{formatTime(elapsed)}</span>;
};

export const ProductionView: React.FC = () => {
  const { 
    jobs, employees, departments, workflows, advanceJob, recordInspection, loading,
    activeEmployeeId, activeDeptId, checkInEmployee, checkOutEmployee
  } = useAppStore();

  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  // Plating process weights
  const [weightBefore, setWeightBefore] = useState('');
  const [weightAfter, setWeightAfter] = useState('');
  const [microns, setMicrons] = useState('1.5');
  
  // Job Actions Dialogs
  const [completionNotes, setCompletionNotes] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); // 'complete', 'qc'

  // QC inspection form state
  const [qcResult, setQcResult] = useState('passed');
  const [qcDefects, setQcDefects] = useState('');
  const [qcRemarks, setQcRemarks] = useState('');
  const [reworkInstruct, setReworkInstruct] = useState('');
  const [selectedReworkStepId, setSelectedReworkStepId] = useState('');

  const employee = employees.find(e => e.id === activeEmployeeId);
  
  // Filter jobs based on selected employee/department
  const filteredJobs = jobs.filter(j => {
    if (activeDeptId) {
      return j.department_id === activeDeptId;
    }
    if (employee && employee.department_id) {
      return j.department_id === employee.department_id;
    }
    return true; // Show all if no worker or float selected
  });

  const pendingJobs = filteredJobs.filter(j => j.status === 'pending');
  const inProgressJobs = filteredJobs.filter(j => j.status === 'in_progress');
  const reworkJobs = filteredJobs.filter(j => j.status === 'rework');

  const handleStartJob = async (jobId: string) => {
    if (!activeEmployeeId) {
      alert('Please check in with an employee profile first.');
      return;
    }
    await advanceJob(jobId, 'in_progress', 'Started processing job', activeEmployeeId);
    const jobObj = jobs.find(j => j.id === jobId);
    setNotification({
      message: `Job ${jobObj?.order_items?.products?.sku || ''} started successfully! Active clock timer is now running.`,
      type: 'info'
    });
  };

  const handleOpenCompleteModal = (job: any) => {
    setSelectedJob(job);
    setCompletionNotes('');
    
    // Check if the current department is Quality Control (QC)
    const dept = departments.find(d => d.id === job.department_id);
    const isQc = dept?.code === 'QC' || dept?.name?.toLowerCase().includes('quality') || job.departments?.code === 'QC';
    
    if (isQc) {
      setModalType('qc');
      setQcResult('passed');
      setQcRemarks('');
      setQcDefects('');
      setReworkInstruct('');
      
      const item = job.order_items;
      const product = item?.products;
      const wf = product ? workflows.find(w => w.id === product.workflow_id) : null;
      const stepsList = wf?.workflow_steps || [];
      const currStep = stepsList.find((s: any) => s.id === job.workflow_step_id);
      if (currStep) {
        const priors = stepsList.filter((s: any) => s.step_number < currStep.step_number);
        const prev = priors[priors.length - 1];
        setSelectedReworkStepId(prev?.id || '');
      } else {
        setSelectedReworkStepId('');
      }
    } else {
      setModalType('complete');
      setWeightBefore('');
      setWeightAfter('');
      setMicrons('1.5');
    }
    setModalOpen(true);
  };

  const handleCompleteJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    const currentDeptName = selectedJob.departments?.name || 'Current department';

    // Calculate next department name dynamically before closing modal / resetting selectedJob
    const item = selectedJob.order_items;
    const product = item?.products;
    let nextDeptName = '';
    if (product && product.workflow_id) {
      const wf = workflows.find(w => w.id === product.workflow_id);
      if (wf && wf.workflow_steps) {
        const currentStep = wf.workflow_steps.find((s: any) => s.id === selectedJob.workflow_step_id);
        if (currentStep) {
          const nextStep = wf.workflow_steps.find((s: any) => s.step_number > currentStep.step_number);
          if (nextStep) {
            nextDeptName = nextStep.departments?.name || '';
          }
        }
      }
    }

    const dept = departments.find(d => d.id === selectedJob.department_id);
    const isPlating = dept?.code === 'PLATE' || selectedJob.departments?.code === 'PLATE';
    let platingDetails: any = undefined;

    if (isPlating) {
      const wb = parseFloat(weightBefore);
      const wa = parseFloat(weightAfter);
      const mic = parseFloat(microns);

      if (isNaN(wb) || wb <= 0 || wa <= 0 || isNaN(wa) || isNaN(mic) || mic <= 0) {
        alert('Please enter valid positive numbers for weights and coating thickness.');
        return;
      }
      if (wa < wb) {
        alert('Weight after plating cannot be less than weight before plating.');
        return;
      }
      platingDetails = { weightBefore: wb, weightAfter: wa, microns: mic };
    }

    await advanceJob(selectedJob.id, 'completed', completionNotes, activeEmployeeId, platingDetails);
    setModalOpen(false);
    setSelectedJob(null);

    if (isPlating && platingDetails) {
      const goldDeposit = Number((platingDetails.weightAfter - platingDetails.weightBefore).toFixed(3));
      setNotification({
        message: `Plating completed! Weight before: ${platingDetails.weightBefore}g | Weight after: ${platingDetails.weightAfter}g | Net gold deposited: ${goldDeposit}g. Automatically deducted from inventory!`,
        type: 'success'
      });
      return;
    }

    if (nextDeptName) {
      if (nextDeptName.toLowerCase().includes('quality') || nextDeptName.toLowerCase().includes('qc')) {
        setNotification({
          message: `${currentDeptName} step completed successfully! The job has been automatically routed to the "${nextDeptName}" department for verification. Please check in as Sanjay Sharma to audit.`,
          type: 'success'
        });
      } else {
        setNotification({
          message: `${currentDeptName} step completed successfully! The job has been automatically routed to the "${nextDeptName}" department. Please check in as a "${nextDeptName}" operator to continue.`,
          type: 'success'
        });
      }
    } else {
      setNotification({
        message: `${currentDeptName} step completed successfully! All workflow steps for this item have been completed.`,
        type: 'success'
      });
    }
  };

  const handleQcSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;

    // Calculate next department name before closing the modal / resetting selectedJob
    const item = selectedJob.order_items;
    const product = item?.products;
    let nextDeptName = 'Packing & Dispatch';
    if (product && product.workflow_id) {
      const wf = workflows.find(w => w.id === product.workflow_id);
      if (wf && wf.workflow_steps) {
        const currentStep = wf.workflow_steps.find((s: any) => s.id === selectedJob.workflow_step_id);
        if (currentStep) {
          const nextStep = wf.workflow_steps.find((s: any) => s.step_number > currentStep.step_number);
          if (nextStep) {
            nextDeptName = nextStep.departments?.name || 'the next department';
          }
        }
      }
    }

    const inspection = {
      production_job_id: selectedJob.id,
      inspector_id: activeEmployeeId,
      result: qcResult,
      defects_identified: qcResult === 'failed' ? [qcDefects] : [],
      remarks: qcRemarks,
      image_url: '' // mock image upload
    };

    await recordInspection(inspection, reworkInstruct, selectedReworkStepId);
    setModalOpen(false);
    setSelectedJob(null);
    
    if (qcResult === 'failed') {
      setNotification({
        message: `QC inspection FAILED! Job has been flagged and returned to the original operator's Rework Needed queue.`,
        type: 'warning'
      });
    } else {
      setNotification({
        message: `QC inspection PASSED! The job has been approved and successfully routed to the "${nextDeptName}" department. Please check in as a "${nextDeptName}" operator to continue.`,
        type: 'success'
      });
    }
  };

  return (
    <div className="flex-column gap-20">
      {notification && (
        <div className="glass-panel" style={{
          padding: '16px 20px', 
          backgroundColor: notification.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : notification.type === 'warning' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(99, 102, 241, 0.15)',
          borderColor: notification.type === 'success' ? 'var(--color-success)' : notification.type === 'warning' ? 'var(--color-danger)' : 'var(--color-primary)',
          color: '#fff',
          borderRadius: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          animation: 'fadeIn 0.3s ease',
          borderLeft: '4px solid'
        }}>
          <span style={{ fontSize: '13px', fontWeight: '600' }}>{notification.message}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setNotification(null)}>Dismiss</button>
        </div>
      )}
      {/* Floor Header & Employee Checkin */}
      <div className="flex-between">
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>Worker Floor Station</h2>
          <p className="page-subtitle">Track individual manufacturing steps, clock times, and quality validation</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <label className="form-label" style={{ marginBottom: '0' }}>Select Employee check-in:</label>
          <select 
            className="form-select" 
            style={{ width: '200px' }} 
            value={activeEmployeeId} 
            onChange={(e) => {
              if (e.target.value) {
                checkInEmployee(e.target.value);
              } else {
                checkOutEmployee();
              }
            }}
          >
            <option value="">-- Check In --</option>
            {employees.map(e => (
              <option key={e.id} value={e.id}>{e.name} ({e.departments?.name || 'Float'})</option>
            ))}
          </select>
        </div>
      </div>

      {employee && (
        <div className="glass-panel" style={{ padding: '12px 20px', borderLeft: '4px solid var(--color-primary)' }}>
          <div className="flex-between">
            <span style={{ fontSize: '14px', fontWeight: '600' }}>
              Checked in as: <strong style={{ color: 'var(--color-primary)' }}>{employee.name}</strong> ({employee.departments?.name || 'All Departments'})
            </span>
            <button className="btn btn-secondary btn-sm" onClick={checkOutEmployee}>
              Check Out
            </button>
          </div>
        </div>
      )}

      {/* Main floor queues */}
      <div className="grid-3">
        {/* PENDING QUEUE */}
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Pending Queue</h3>
            <span className="badge badge-primary">{pendingJobs.length}</span>
          </div>
          <div className="flex-column gap-10" style={{ marginTop: '16px' }}>
            {pendingJobs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '20px', textAlign: 'center' }}>
                No pending items waiting in queue.
              </div>
            ) : (
              pendingJobs.map(job => (
                <div key={job.id} style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
                  <div className="flex-between">
                    <span style={{ fontWeight: '700', fontSize: '13px' }}>{job.order_items?.products?.sku}</span>
                    <span className="badge badge-info">{job.departments?.name}</span>
                  </div>
                  <div style={{ fontSize: '13px' }}>
                    <strong>{job.order_items?.products?.name}</strong>
                    <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Specs: {Object.entries(job.order_items?.custom_specifications || {}).map(([k, v]) => `${k}:${v}`).join(', ')}
                    </div>
                  </div>
                  <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => handleStartJob(job.id)} disabled={loading}>
                    <Play size={12} /> Start Work (Clock-in)
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* IN PROGRESS QUEUE */}
        <div className="glass-panel" style={{ borderColor: 'rgba(99, 102, 241, 0.25)' }}>
          <div className="panel-title">
            <h3>In Progress</h3>
            <span className="badge badge-warning">{inProgressJobs.length}</span>
          </div>
          <div className="flex-column gap-10" style={{ marginTop: '16px' }}>
            {inProgressJobs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '20px', textAlign: 'center' }}>
                No active work items. Choose from pending queue.
              </div>
            ) : (
              inProgressJobs.map(job => (
                <div key={job.id} style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid rgba(99,102,241,0.3)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
                  <div className="flex-between">
                    <span style={{ fontWeight: '700', fontSize: '13px' }}>{job.order_items?.products?.sku}</span>
                    <span className="badge badge-warning">Active</span>
                  </div>
                  <div style={{ fontSize: '13px' }}>
                    <strong>{job.order_items?.products?.name}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--color-primary)', marginTop: '6px' }}>
                      <Clock size={12} />
                      <JobTimer startTime={job.start_time} />
                    </div>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', gap: '8px' }}>
                    <FileText size={10} /> CAD: {job.order_items?.products?.cad_file_url}
                  </div>
                  <button className="btn btn-success btn-sm" style={{ width: '100%', color: '#fff' }} onClick={() => handleOpenCompleteModal(job)} disabled={loading}>
                    <CheckCircle size={12} /> Finish Job Step
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* REWORK QUEUE */}
        <div className="glass-panel" style={{ borderColor: 'rgba(239, 68, 68, 0.25)' }}>
          <div className="panel-title">
            <h3>Rework Needed</h3>
            <span className="badge badge-danger">{reworkJobs.length}</span>
          </div>
          <div className="flex-column gap-10" style={{ marginTop: '16px' }}>
            {reworkJobs.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '20px', textAlign: 'center' }}>
                No defects flagged for rework. Excellent!
              </div>
            ) : (
              reworkJobs.map(job => (
                <div key={job.id} style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid rgba(239,68,68,0.2)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
                  <div className="flex-between">
                    <span style={{ fontWeight: '700', fontSize: '13px' }}>{job.order_items?.products?.sku}</span>
                    <span className="badge badge-danger">Rework</span>
                  </div>
                  <div style={{ fontSize: '13px' }}>
                    <strong>{job.order_items?.products?.name}</strong>
                    <div style={{ color: 'var(--color-danger)', fontSize: '11px', marginTop: '6px', fontWeight: '600' }}>
                      Defect: {job.notes || 'QC check failed'}
                    </div>
                  </div>
                  <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => handleStartJob(job.id)} disabled={loading}>
                    <Play size={12} /> Start Rework Action
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* MODAL WINDOWS FOR COMPLETION LOGS */}
      
      {/* Standard Step Complete */}
      <Modal isOpen={modalOpen && modalType === 'complete'} onClose={() => setModalOpen(false)} title="Log Completion Details">
        <form onSubmit={handleCompleteJob} className="flex-column gap-20">
          {(() => {
            const dept = selectedJob && departments.find(d => d.id === selectedJob.department_id);
            const isPlating = dept?.code === 'PLATE' || selectedJob?.departments?.code === 'PLATE';
            if (isPlating) {
              return (
                <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '16px' }} className="flex-column gap-15">
                  <div style={{ padding: '8px 12px', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: 'var(--color-primary)', borderRadius: '6px', fontSize: '12px', fontWeight: '600' }}>
                    ⚡ Electroplating Stage: Enter item weight measurements to calculate Gold plating deposit.
                  </div>
                  <div className="grid-3" style={{ gap: '10px' }}>
                    <div className="form-group">
                      <label className="form-label">Weight Before Plating (g) *</label>
                      <input 
                        type="number" 
                        step="0.001"
                        className="form-input" 
                        placeholder="e.g. 10.500" 
                        required
                        value={weightBefore}
                        onChange={(e) => setWeightBefore(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Weight After Plating (g) *</label>
                      <input 
                        type="number" 
                        step="0.001"
                        className="form-input" 
                        placeholder="e.g. 11.700" 
                        required
                        value={weightAfter}
                        onChange={(e) => setWeightAfter(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Coating Thickness (Microns) *</label>
                      <input 
                        type="number" 
                        step="0.1"
                        className="form-input" 
                        placeholder="e.g. 1.5" 
                        required
                        value={microns}
                        onChange={(e) => setMicrons(e.target.value)}
                      />
                    </div>
                  </div>
                  {weightBefore && weightAfter && (
                    <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-success)' }}>
                      Calculated Gold Deposit: {(() => {
                        const diff = parseFloat(weightAfter) - parseFloat(weightBefore);
                        return isNaN(diff) ? '0.000' : diff.toFixed(3);
                      })()} grams
                    </div>
                  )}
                </div>
              );
            }
            return null;
          })()}

          <div className="form-group">
            <label className="form-label">Production Remarks / Notes</label>
            <textarea 
              className="form-textarea" 
              placeholder="e.g. Base components completed, 1 Gram coating prepped..."
              value={completionNotes}
              onChange={(e) => setCompletionNotes(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">Complete Step & Route to Next Stage</button>
        </form>
      </Modal>

      {/* QC Audit Modal */}
      <Modal isOpen={modalOpen && modalType === 'qc'} onClose={() => setModalOpen(false)} title="Quality Control Inspection Audit">
        <form onSubmit={handleQcSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Inspection Outcome</label>
            <select className="form-select" value={qcResult} onChange={(e) => setQcResult(e.target.value)}>
              <option value="passed">PASSED (Approved for Packaging/Next Step)</option>
              <option value="failed">FAILED (Needs Rework)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">QC Remarks</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Visual inspection details..." 
              value={qcRemarks} 
              onChange={(e) => setQcRemarks(e.target.value)}
            />
          </div>

          {qcResult === 'failed' && (() => {
            const item = selectedJob?.order_items;
            const product = item?.products;
            const wf = product ? workflows.find(w => w.id === product.workflow_id) : null;
            const stepsList = wf?.workflow_steps || [];
            const currStep = stepsList.find((s: any) => s.id === selectedJob?.workflow_step_id);
            const priors = currStep 
              ? stepsList.filter((s: any) => s.step_number < currStep.step_number)
              : [];

            return (
              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }} className="flex-column gap-10">
                <div className="form-group">
                  <label className="form-label">Route Rework to Department *</label>
                  <select 
                    className="form-select"
                    value={selectedReworkStepId}
                    onChange={(e) => setSelectedReworkStepId(e.target.value)}
                    required
                  >
                    <option value="">-- Select Target Department --</option>
                    {priors.map((step: any) => (
                      <option key={step.id} value={step.id}>
                        {step.step_number}. {step.departments?.name || 'Department'}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Identify Defect Category</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Scratched Gold plating / Loose stone set"
                    value={qcDefects}
                    onChange={(e) => setQcDefects(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Rework Instructions</label>
                  <textarea 
                    className="form-textarea" 
                    placeholder="e.g. Send back to Polishing for buffing and plate again..."
                    value={reworkInstruct}
                    onChange={(e) => setReworkInstruct(e.target.value)}
                  />
                </div>
              </div>
            );
          })()}

          <button type="submit" className="btn btn-primary">Log QA Audit Record</button>
        </form>
      </Modal>

      {/* Gold Plating Ledger & Weight History Section */}
      {(() => {
        const platingJobs = jobs.filter(j => {
          const dept = departments.find(d => d.id === j.department_id);
          const isPlate = dept?.code === 'PLATE' || j.departments?.code === 'PLATE';
          const isCompleted = j.status === 'completed';
          const hasWeights = j.plating_weight_before !== undefined && j.plating_weight_before !== null;
          return isPlate && isCompleted && hasWeights;
        });

        if (platingJobs.length === 0) return null;

        return (
          <div className="glass-panel" style={{ marginTop: '24px' }}>
            <div className="panel-title">
              <div className="flex-align-center gap-10">
                <span style={{ fontSize: '20px' }}>⚖️</span>
                <h3>Gold Plating Ledger & Weight Logs</h3>
              </div>
              <span className="badge badge-success">Plating Complete</span>
            </div>
            
            <div className="table-container" style={{ marginTop: '16px' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Job SKU</th>
                    <th>Product Name</th>
                    <th>Operator</th>
                    <th>Weight Before (g)</th>
                    <th>Weight After (g)</th>
                    <th>Gold Plating Deposit (g)</th>
                    <th>Layer Thickness (µm)</th>
                    <th>Completion Date</th>
                  </tr>
                </thead>
                <tbody>
                  {platingJobs.map(job => {
                    const empName = employees.find(e => e.id === job.assigned_employee_id)?.name || 'System / Auto';
                    return (
                      <tr key={job.id}>
                        <td style={{ fontWeight: '700', fontFamily: 'var(--font-mono)' }}>{job.order_items?.products?.sku || 'SKU-UNKNOWN'}</td>
                        <td>{job.order_items?.products?.name || 'Unknown Product'}</td>
                        <td style={{ fontWeight: '600' }}>{empName}</td>
                        <td>{Number(job.plating_weight_before).toFixed(3)}g</td>
                        <td>{Number(job.plating_weight_after).toFixed(3)}g</td>
                        <td style={{ color: 'var(--color-primary)', fontWeight: '800' }}>+{Number(job.plating_gold_deposit).toFixed(3)}g</td>
                        <td><span className="badge badge-info">{Number(job.plating_microns).toFixed(1)} µm</span></td>
                        <td style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                          {job.completion_time ? new Date(job.completion_time).toLocaleDateString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
export default ProductionView;
