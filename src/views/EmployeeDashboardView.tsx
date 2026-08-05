import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { Hammer, Play, Pause, Check, Bell, Calendar, ClipboardList, Info, CheckCircle2 } from 'lucide-react';
import Modal from '../components/Modal';

export const EmployeeDashboardView: React.FC = () => {
  const { 
    loggedInUser, employees, departments, shifts, attendance, 
    jobs, advanceJob, saveAttendance, notifications, markNotificationsRead,
    workflows, recordInspection
  } = useAppStore();

  const [activeSubTab, setActiveSubTab] = useState<'tasks' | 'notifications' | 'attendance'>('tasks');
  const [selectedTaskSpec, setSelectedTaskSpec] = useState<any | null>(null);
  
  const [scrapWeight, setScrapWeight] = useState('');
  const [jobNotes, setJobNotes] = useState('');
  const [activeCompletingJob, setActiveCompletingJob] = useState<any | null>(null);
  
  const [qcResult, setQcResult] = useState('passed');
  const [qcDefects, setQcDefects] = useState('');
  const [qcRemarks, setQcRemarks] = useState('');
  const [reworkInstruct, setReworkInstruct] = useState('');
  const [selectedReworkStepId, setSelectedReworkStepId] = useState('');

  const [expandedTaskIds, setExpandedTaskIds] = useState<string[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const toggleTaskExpand = (taskId: string) => {
    setExpandedTaskIds(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId) 
        : [...prev, taskId]
    );
  };

  // Sync active dashboard tab with global actions (e.g. clicking header bell redirects to notifs tab)
  useEffect(() => {
    // We can hook a window event listener to switch tabs dynamically
    const handleTabSwitch = (e: Event & { detail?: { tab: 'tasks' | 'notifications' } }) => {
      if (e.detail?.tab) {
        setActiveSubTab(e.detail.tab);
      }
    };
    window.addEventListener('employee-dashboard-tab-switch', handleTabSwitch as EventListener);
    return () => window.removeEventListener('employee-dashboard-tab-switch', handleTabSwitch as EventListener);
  }, []);

  // Get matching employee record
  const employee = employees.find(e => e.id === loggedInUser?.employee_id || e.email === loggedInUser?.email) || 
    (loggedInUser?.role === 'Super Admin' ? employees.find(e => e.role === 'Super Admin') : null) || 
    employees[0];
  
  if (!employee) {
    return (
      <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
        <h3>Error: Employee profile not associated with this session account.</h3>
      </div>
    );
  }

  const deptObj = departments.find(d => d.id === employee.department_id);
  const shiftObj = shifts.find(s => s.id === employee.shift_id);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayRecord = attendance.find(a => a.employee_id === employee.id && a.date === todayStr);
  
  const getElapsedTimeString = () => {
    if (!todayRecord || !todayRecord.clock_in) return '';
    const [inH, inM, inS] = todayRecord.clock_in.split(':').map(Number);
    const inTime = new Date();
    inTime.setHours(inH, inM, inS || 0, 0);
    
    const diffMs = currentTime.getTime() - inTime.getTime();
    if (diffMs < 0) return '0h 0m';
    
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHrs}h ${diffMins}m active`;
  };
  
  const formatHoursToHuman = (hoursVal: number) => {
    if (!hoursVal || hoursVal <= 0) return '0 min';
    const totalMinutes = Math.round(hoursVal * 60);
    if (totalMinutes < 60) {
      return `${totalMinutes} min`;
    }
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}h ${m}min`;
  };

  const getLiveShiftWorkingHours = () => {
    if (!todayRecord || !todayRecord.clock_in) return '0 min';
    if (todayRecord.working_hours !== null && todayRecord.working_hours !== undefined && todayRecord.clock_out) {
      return formatHoursToHuman(Number(todayRecord.working_hours));
    }
    
    // Parse check-in time string
    const [inH, inM, inS] = todayRecord.clock_in.split(':').map(Number);
    const inTime = new Date();
    inTime.setHours(inH, inM, inS || 0, 0);
    
    const diffMs = currentTime.getTime() - inTime.getTime();
    if (diffMs < 0) return '0 min';
    
    // Calculate total hours (as decimal)
    const hours = diffMs / (1000 * 60 * 60);
    return formatHoursToHuman(hours);
  };
  
  // Filter and sort jobs assigned to me (newest to oldest based on assignment time)
  const myJobs = [...jobs]
    .filter(j => j.assigned_employee_id === employee.id)
    .sort((a, b) => {
      const timeA = new Date(a.assigned_at || a.created_at || a.start_time || 0).getTime();
      const timeB = new Date(b.assigned_at || b.created_at || b.start_time || 0).getTime();
      return timeB - timeA;
    });

  const handleClockIn = async () => {
    const now = new Date();
    const punchTimeStr = now.toTimeString().split(' ')[0];
    let punchStatus = 'Present';

    if (shiftObj) {
      const [shiftH, shiftM] = shiftObj.start_time.split(':').map(Number);
      const gracePeriodMins = Number(shiftObj.grace_period_mins || 15);
      const shiftStartWithGrace = new Date();
      shiftStartWithGrace.setHours(shiftH, shiftM + gracePeriodMins, 0, 0);

      if (now.getTime() > shiftStartWithGrace.getTime()) {
        punchStatus = 'Late';
      }
    }

    const newPunch = {
      id: `att-${Math.floor(1000 + Math.random() * 9000)}`,
      employee_id: employee.id,
      date: todayStr,
      clock_in: punchTimeStr,
      clock_out: null,
      status: punchStatus,
      working_hours: null
    };

    await saveAttendance(newPunch);
    alert(`Clocked In successfully today at ${punchTimeStr}!`);
  };

  const handleClockOut = async () => {
    if (!todayRecord) return;
    const now = new Date();
    const punchTimeStr = now.toTimeString().split(' ')[0];
    let workingHours = 8.0;

    if (todayRecord.clock_in) {
      const [inH, inM, inS] = todayRecord.clock_in.split(':').map(Number);
      const inTimeDate = new Date();
      inTimeDate.setHours(inH, inM, inS || 0, 0);
      const diffMs = now.getTime() - inTimeDate.getTime();
      workingHours = diffMs / (1000 * 60 * 60);
    }

    const updatedPunch = {
      ...todayRecord,
      clock_out: punchTimeStr,
      working_hours: Math.max(0.1, Number(workingHours.toFixed(2)))
    };

    await saveAttendance(updatedPunch);
    alert(`Clocked Out successfully today at ${punchTimeStr}. Hours: ${updatedPunch.working_hours} hrs.`);
  };

  const handleStartJob = async (jobId: string) => {
    if (!todayRecord?.clock_in) {
      alert('⚠️ Check-In Required: You must Clock In for your shift before starting production bench work.');
      return;
    }
    await advanceJob(jobId, 'in_progress', 'Started job on employee workbench', employee.id);
  };

  const handlePauseJob = async (jobId: string) => {
    await advanceJob(jobId, 'pending', 'Paused job temporary', employee.id);
  };

  const handleOpenComplete = (job: any) => {
    setActiveCompletingJob(job);
    setScrapWeight('');
    setJobNotes('');
    
    const isQc = job.departments?.code === 'QC' || 
                 departments.find(d => d.id === job.department_id)?.code === 'QC';
                 
    if (isQc) {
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
    }
  };

  const handleCompleteJobSubmit = async () => {
    if (!activeCompletingJob) return;
    
    const isQc = activeCompletingJob.departments?.code === 'QC' || 
                 departments.find(d => d.id === activeCompletingJob.department_id)?.code === 'QC';
                 
    if (isQc) {
      const inspection = {
        production_job_id: activeCompletingJob.id,
        inspector_id: employee.id,
        result: qcResult,
        defects_identified: qcResult === 'failed' ? [qcDefects] : [],
        remarks: qcRemarks,
        image_url: ''
      };
      await recordInspection(inspection, reworkInstruct, selectedReworkStepId);
      alert(qcResult === 'failed' 
        ? 'QC inspection FAILED! Job returned to target department rework queue.' 
        : 'QC inspection PASSED! Job approved and routed to next stage.'
      );
    } else {
      const finalNotes = `Completed. Scrap filings loss: ${scrapWeight || '0'} grams. Notes: ${jobNotes || 'None'}`;
      await advanceJob(activeCompletingJob.id, 'completed', finalNotes, employee.id);
    }
    
    setActiveCompletingJob(null);
    setScrapWeight('');
    setJobNotes('');
    if (selectedTaskSpec?.id === activeCompletingJob.id) {
      setSelectedTaskSpec(null);
    }
  };

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [
      h > 0 ? String(h).padStart(2, '0') : null,
      String(m).padStart(2, '0'),
      String(s).padStart(2, '0')
    ].filter(Boolean).join(':');
  };

  return (
    <div className="flex-column gap-20">
      {/* Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '24px 30px',
        backgroundImage: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08), transparent)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <span style={{ fontSize: '11px', color: 'var(--color-primary)', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase' }}>
            Personal Portal
          </span>
          <h2 style={{ fontSize: '24px', fontWeight: '800', margin: '4px 0 8px 0', fontFamily: 'var(--font-heading)' }}>
            Welcome back, {employee.name}!
          </h2>
          <div style={{ display: 'flex', gap: '15px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <span>Department: <strong>{deptObj?.name || 'Manufacturing'}</strong></span>
            <span>ID Code: <strong>{employee.employee_id_code}</strong></span>
            <span>Role: <strong>{employee.role}</strong></span>
          </div>
        </div>

        {/* Live Attendance Punch Box */}
        <div style={{
          padding: '16px 20px',
          backgroundColor: 'var(--bg-secondary)',
          borderRadius: '10px',
          border: '1px solid var(--border-color)',
          display: 'flex',
          gap: '20px',
          alignItems: 'center'
        }}>
          <div>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)', display: 'block', textTransform: 'uppercase', fontWeight: '700' }}>Shift Check-In</span>
            <div style={{ marginTop: '5px' }}>
              {todayRecord ? (
                <span className={`badge ${todayRecord.status === 'Present' ? 'badge-success' : 'badge-warning'}`} style={{ fontSize: '10px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor', display: 'inline-block', animation: 'pulse-green 1.5s infinite' }} />
                  {todayRecord.status} (In at {todayRecord.clock_in})
                </span>
              ) : (
                <span className="badge badge-danger" style={{ fontSize: '10px' }}>Absent / Unmarked</span>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', borderLeft: '1px solid var(--border-color)', paddingLeft: '20px' }}>
            <button 
              className="btn btn-primary btn-sm" 
              style={{ padding: '6px 12px', fontSize: '11px' }}
              disabled={!!todayRecord?.clock_in}
              onClick={handleClockIn}
            >
              Clock In
            </button>
            <button 
              className="btn btn-secondary btn-sm" 
              style={{ padding: '6px 12px', fontSize: '11px' }}
              disabled={!todayRecord?.clock_in || !!todayRecord?.clock_out}
              onClick={handleClockOut}
            >
              Clock Out
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Dashboard Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        
        {/* Metric 1: Workbench Queue */}
        <div className="glass-panel" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Active Workbench Queue</span>
              <h3 style={{ fontSize: '28px', fontWeight: '900', margin: '8px 0 0 0', color: 'var(--color-primary)' }}>
                {myJobs.filter(j => j.status !== 'completed').length} Tasks
              </h3>
            </div>
            <div style={{ padding: '10px', backgroundColor: 'rgba(99, 102, 241, 0.1)', borderRadius: '8px', color: 'var(--color-primary)' }}>
              <ClipboardList size={22} />
            </div>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '10px' }}>
            {myJobs.filter(j => j.status === 'in_progress').length} currently active on bench
          </span>
        </div>

        {/* Metric 2: Live Clock & Shift status */}
        <div className="glass-panel" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Shift Check-In Timer</span>
              <h3 style={{ fontSize: '28px', fontWeight: '900', margin: '8px 0 0 0', fontFamily: 'var(--font-mono)' }}>
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </h3>
            </div>
            <div style={{ padding: '10px', backgroundColor: todayRecord ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', borderRadius: '8px', color: todayRecord ? 'var(--color-success)' : 'var(--color-danger)' }}>
              <Calendar size={22} />
            </div>
          </div>
          <span style={{ fontSize: '11px', color: todayRecord ? 'var(--color-success)' : 'var(--color-danger)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px' }}>
            <span style={{ 
              width: '6px', 
              height: '6px', 
              borderRadius: '50%', 
              backgroundColor: todayRecord ? 'var(--color-success)' : 'var(--color-danger)',
              display: 'inline-block',
              animation: todayRecord ? 'pulse-green 1.5s infinite' : 'none'
            }} />
            {todayRecord ? `${todayRecord.status} (${getElapsedTimeString() || 'Just clocked in'})` : 'PUNCH-IN REQUIRED'}
          </span>
        </div>

        {/* Metric 3: Completed Today */}
        <div className="glass-panel" style={{ padding: '20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>Completed Assignments</span>
              <h3 style={{ fontSize: '28px', fontWeight: '900', margin: '8px 0 0 0', color: 'var(--color-success)' }}>
                {myJobs.filter(j => j.status === 'completed').length} Tasks
              </h3>
            </div>
            <div style={{ padding: '10px', backgroundColor: 'rgba(16, 185, 129, 0.1)', borderRadius: '8px', color: 'var(--color-success)' }}>
              <CheckCircle2 size={22} />
            </div>
          </div>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginTop: '10px' }}>
            Advanced to next production sequence
          </span>
        </div>

      </div>

      {/* Dashboard Sub-Tabs switcher */}
      <div className="subtab-container">
        <button 
          style={{
            padding: '12px 24px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeSubTab === 'tasks' ? '3px solid var(--color-primary)' : 'none',
            color: activeSubTab === 'tasks' ? 'var(--color-primary)' : 'var(--text-muted)',
            fontWeight: '800',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0
          }}
          onClick={() => setActiveSubTab('tasks')}
        >
          <ClipboardList size={16} /> My Tasks ({myJobs.filter(j => j.status !== 'completed').length})
        </button>
        <button 
          style={{
            padding: '12px 24px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeSubTab === 'notifications' ? '3px solid var(--color-primary)' : 'none',
            color: activeSubTab === 'notifications' ? 'var(--color-primary)' : 'var(--text-muted)',
            fontWeight: '800',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0
          }}
          onClick={() => {
            setActiveSubTab('notifications');
            markNotificationsRead();
          }}
        >
          <Bell size={16} /> System Alerts
        </button>
        <button 
          style={{
            padding: '12px 24px',
            backgroundColor: 'transparent',
            border: 'none',
            borderBottom: activeSubTab === 'attendance' ? '3px solid var(--color-primary)' : 'none',
            color: activeSubTab === 'attendance' ? 'var(--color-primary)' : 'var(--text-muted)',
            fontWeight: '800',
            fontSize: '14px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexShrink: 0
          }}
          onClick={() => setActiveSubTab('attendance')}
        >
          <Calendar size={16} /> Attendance Logs
        </button>
      </div>

      {/* Main Tab Render Grid */}
      <div style={{ minHeight: '350px' }}>
        
        {/* Tab 1: Workbench Tasks */}
        {activeSubTab === 'tasks' && (
          <div className="glass-panel" style={{ padding: '25px' }}>
            <div className="flex-between" style={{ marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Hammer size={18} style={{ color: 'var(--color-primary)' }} /> Workbench Assignment Queue
              </h3>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Click task indicators to toggle technical specifications.</span>
            </div>

            <div className="flex-column gap-15">
              {myJobs.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
                  No active tasks currently assigned to your bench.
                </div>
              ) : (
                myJobs.map(job => {
                  const isExpanded = expandedTaskIds.includes(job.id);
                  const isCompleted = job.status === 'completed';
                  const isInProgress = job.status === 'in_progress';
                  const isPending = job.status === 'pending' || job.status === 'rework';

                  const getActiveJobSeconds = () => {
                    let total = Number(job.duration_seconds) || 0;
                    if (job.start_time) {
                      total += Math.floor((currentTime.getTime() - new Date(job.start_time).getTime()) / 1000);
                    }
                    return total;
                  };

                  return (
                    <div 
                      key={job.id} 
                      style={{
                        backgroundColor: 'var(--bg-tertiary)',
                        borderRadius: '8px',
                        border: '1px solid var(--border-color)',
                        borderLeft: isCompleted
                          ? '4px solid var(--color-success)'
                          : isInProgress
                            ? '4px solid var(--color-primary)'
                            : '4px solid var(--color-warning)',
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'all 0.2s ease',
                        boxShadow: isInProgress ? '0 0 12px rgba(99, 102, 241, 0.1)' : 'none'
                      }}
                    >
                      {/* Top Header Card Info */}
                      <div style={{ padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '15px', flexWrap: 'wrap' }}>
                        <div onClick={() => toggleTaskExpand(job.id)} style={{ cursor: 'pointer', flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span 
                              className="badge" 
                              style={{ 
                                backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.1)' : isInProgress ? 'rgba(99, 102, 241, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                                color: isCompleted ? 'var(--color-success)' : isInProgress ? 'var(--color-primary)' : 'var(--color-warning)',
                                fontSize: '10px'
                              }}
                            >
                              {job.status === 'rework' ? '⚠️ Rework' : job.status}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                              Assigned: {job.assigned_at ? new Date(job.assigned_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                            </span>
                          </div>
                          
                          <h4 style={{ fontSize: '16px', fontWeight: '800', margin: '8px 0 4px 0', color: 'var(--text-primary)' }}>
                            {job.order_items?.products?.name || 'Custom Jewel Design'}
                          </h4>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginTop: '4px' }}>
                            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                              <span>SKU: <strong>{job.order_items?.products?.sku || 'N/A'}</strong></span>
                              <span>Sequence Step: <strong style={{ color: 'var(--color-primary)' }}>{job.workflow_steps?.name}</strong></span>
                            </div>

                            {/* Active/Paused Timer Badge */}
                            {(isInProgress || Number(job.duration_seconds) > 0) && !isCompleted && (
                              <span 
                                className="badge" 
                                style={{ 
                                  backgroundColor: isInProgress ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255, 255, 255, 0.05)', 
                                  color: isInProgress ? 'var(--color-primary)' : 'var(--text-muted)',
                                  fontSize: '11px',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: '700',
                                  padding: '2px 8px'
                                }}
                              >
                                ⏱️ {isInProgress ? 'Active: ' : 'Paused: '}
                                {formatDuration(getActiveJobSeconds())}
                              </span>
                            )}

                            {/* Completed Total Duration Badge */}
                            {isCompleted && Number(job.duration_seconds) > 0 && (
                              <span 
                                className="badge" 
                                style={{ 
                                  backgroundColor: 'rgba(16, 185, 129, 0.1)', 
                                  color: 'var(--color-success)',
                                  fontSize: '11px',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '4px',
                                  fontFamily: 'var(--font-mono)',
                                  fontWeight: '700',
                                  padding: '2px 8px'
                                }}
                              >
                                ⏱️ Took {formatDuration(Number(job.duration_seconds))}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Direct Workbench Action Buttons */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {isPending && (
                            <button 
                              className="btn btn-primary" 
                              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '12px' }}
                              onClick={() => handleStartJob(job.id)}
                            >
                              <Play size={12} fill="currentColor" /> {Number(job.duration_seconds) > 0 ? 'Continue Work' : 'Start Work'}
                            </button>
                          )}
                          {isInProgress && (
                            <>
                              <button 
                                className="btn btn-secondary" 
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', fontSize: '12px' }}
                                onClick={() => handlePauseJob(job.id)}
                              >
                                <Pause size={12} fill="currentColor" /> Pause
                              </button>
                              <button 
                                className="btn btn-success" 
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', fontSize: '12px' }}
                                onClick={() => handleOpenComplete(job)}
                              >
                                <Check size={12} strokeWidth={3} /> Complete
                              </button>
                            </>
                          )}
                          {isCompleted && (
                            <div style={{ color: 'var(--color-success)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', padding: '8px' }}>
                              <CheckCircle2 size={14} /> Completed
                            </div>
                          )}

                          <button 
                            type="button" 
                            className="btn btn-secondary"
                            style={{ padding: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            onClick={() => toggleTaskExpand(job.id)}
                            title="Expand Details"
                          >
                            <Info size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Expandable Specifications Segment */}
                      {isExpanded && (
                        <div 
                          style={{ 
                            padding: '16px', 
                            backgroundColor: 'rgba(255, 255, 255, 0.01)', 
                            borderTop: '1px solid var(--border-color)',
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                            gap: '15px',
                            fontSize: '13px'
                          }}
                        >
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>Product Catalog:</span>
                            <div style={{ fontWeight: '700', marginTop: '2px' }}>{job.order_items?.products?.category || 'Ring'}</div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>Workflow Step:</span>
                            <div style={{ fontWeight: '700', marginTop: '2px', color: 'var(--color-primary)' }}>{job.workflow_steps?.name}</div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>BOM Metal Code:</span>
                            <div style={{ fontWeight: '700', marginTop: '2px' }}>18K Gold Standard</div>
                          </div>
                          <div>
                            <span style={{ color: 'var(--text-muted)' }}>Order Item ID:</span>
                            <div style={{ fontWeight: '700', marginTop: '2px', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{job.order_item_id}</div>
                          </div>
                          <div style={{ gridColumn: '1 / -1', marginTop: '5px' }}>
                            <span style={{ color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>Custom Design Specifications & Directives:</span>
                            <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                              {job.notes || 'Ensure mirror finish polish and tight prong setting on all side diamonds.'}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 2: System Notifications */}
        {activeSubTab === 'notifications' && (
          <div className="glass-panel" style={{ padding: '25px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={18} style={{ color: 'var(--color-warning)' }} /> Alerts & Broadcasts Logs
            </h3>

            <div className="flex-column gap-12">
              {notifications.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '8px' }}>
                  No recent system notifications.
                </div>
              ) : (
                notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    style={{
                      padding: '14px 16px',
                      backgroundColor: 'var(--bg-tertiary)',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      borderLeft: `4px solid ${notif.type === 'task' ? 'var(--color-primary)' : 'var(--color-warning)'}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: '14px', display: 'block', color: 'var(--text-primary)' }}>{notif.title}</strong>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', display: 'block' }}>{notif.desc}</span>
                    </div>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {new Date(notif.created_at).toLocaleTimeString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Shift Attendance Logs */}
        {activeSubTab === 'attendance' && (
          <div className="responsive-grid-split">
            {/* Left Card: Live Shift Timer Status */}
            <div className="glass-panel" style={{ padding: '25px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="flex-between">
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800' }}>⏱️ Shift Tracker</h3>
                <span className={`badge ${todayRecord ? 'badge-success' : 'badge-danger'}`} style={{ padding: '4px 10px', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  {todayRecord ? 'Clocked In' : 'Not Clocked In'}
                </span>
              </div>
              
              <div style={{ textAlign: 'center', padding: '20px 0', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.5px' }}>
                  Accrued Shift Time
                </div>
                <div style={{ fontSize: '42px', fontWeight: '900', color: '#fff', fontFamily: 'var(--font-mono)', textShadow: '0 0 10px rgba(255,255,255,0.05)' }}>
                  {getLiveShiftWorkingHours()}
                </div>
                {todayRecord && !todayRecord.clock_out && (
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--color-success)', marginTop: '8px', fontWeight: '700' }}>
                    <span className="pulse-green-dot" style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-success)', display: 'inline-block' }} />
                    Live Calculating Check-In Time
                  </div>
                )}
              </div>

              {/* Shift Details Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Shift Hours</span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#fff' }}>{shiftObj?.start_time || '--:--'} - {shiftObj?.end_time || '--:--'}</span>
                </div>
                <div style={{ padding: '12px', backgroundColor: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>Grace Period</span>
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--color-warning)' }}>{shiftObj?.grace_period_mins || 0} Minutes</span>
                </div>
              </div>

              {/* Attendance Actions Panel inside Logs */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                <button 
                  className="btn btn-primary btn-sm" 
                  style={{ flex: 1, padding: '10px' }}
                  disabled={!!todayRecord?.clock_in}
                  onClick={handleClockIn}
                >
                  Clock In
                </button>
                <button 
                  className="btn btn-secondary btn-sm" 
                  style={{ flex: 1, padding: '10px' }}
                  disabled={!todayRecord?.clock_in || !!todayRecord?.clock_out}
                  onClick={handleClockOut}
                >
                  Clock Out
                </button>
              </div>
            </div>

            {/* Right Card: Punches History Table */}
            <div className="glass-panel" style={{ padding: '25px' }}>
              <div className="flex-between" style={{ marginBottom: '18px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800' }}>📅 Shift Logs History</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Showing recent punches</span>
              </div>
              
              <div className="table-container" style={{ maxHeight: '320px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', textAlign: 'left' }}>
                      <th style={{ padding: '10px 8px', fontWeight: '700' }}>Date</th>
                      <th style={{ padding: '10px 8px', fontWeight: '700' }}>Check-In</th>
                      <th style={{ padding: '10px 8px', fontWeight: '700' }}>Check-Out</th>
                      <th style={{ padding: '10px 8px', fontWeight: '700' }}>Hours</th>
                      <th style={{ padding: '10px 8px', fontWeight: '700' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.filter(a => a.employee_id === employee.id).length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ padding: '30px 10px', textAlign: 'center', color: 'var(--text-muted)' }}>
                          No attendance records found for your account.
                        </td>
                      </tr>
                    ) : (
                      attendance
                        .filter(a => a.employee_id === employee.id)
                        .map(a => (
                          <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                            <td style={{ padding: '10px 8px', fontWeight: '600', color: '#fff' }}>{a.date}</td>
                            <td style={{ padding: '10px 8px', fontFamily: 'var(--font-mono)' }}>{a.clock_in}</td>
                            <td style={{ padding: '10px 8px', fontFamily: 'var(--font-mono)' }}>{a.clock_out || '--:--'}</td>
                            <td style={{ padding: '10px 8px', fontWeight: '700', color: a.working_hours ? 'var(--color-primary)' : 'var(--text-muted)' }}>
                              {a.working_hours ? formatHoursToHuman(Number(a.working_hours)) : 'Active'}
                            </td>
                            <td style={{ padding: '10px 8px' }}>
                              <span className={`badge ${a.status === 'Present' ? 'badge-success' : 'badge-warning'}`} style={{ padding: '2px 6px', fontSize: '10px' }}>
                                {a.status}
                              </span>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Completion Details Form Modal */}
      {activeCompletingJob && (() => {
        const isQc = activeCompletingJob.departments?.code === 'QC' || 
                     departments.find(d => d.id === activeCompletingJob.department_id)?.code === 'QC';
        
        return (
          <Modal
            isOpen={!!activeCompletingJob}
            onClose={() => setActiveCompletingJob(null)}
            title={isQc ? "Quality Control Inspection Audit" : "Submit Task Workbench Completion"}
          >
            {isQc ? (
              <form onSubmit={(e) => { e.preventDefault(); handleCompleteJobSubmit(); }} className="flex-column gap-20">
                <div className="form-group">
                  <label className="form-label">Inspection Outcome</label>
                  <select className="form-select" value={qcResult} onChange={(e) => setQcResult(e.target.value)}>
                    <option value="passed">PASSED (Approved for Next Step)</option>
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
                  const item = activeCompletingJob.order_items;
                  const product = item?.products;
                  const wf = product ? workflows.find(w => w.id === product.workflow_id) : null;
                  const stepsList = wf?.workflow_steps || [];
                  const currStep = stepsList.find((s: any) => s.id === activeCompletingJob.workflow_step_id);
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

                <div className="flex-end gap-10" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setActiveCompletingJob(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Log QA Audit Record</button>
                </div>
              </form>
            ) : (
              <div className="flex-column gap-15">
                <div className="form-group">
                  <label className="form-label">Scrap Filings Loss (Grams)</label>
                  <input 
                    type="number" 
                    step="0.001" 
                    className="form-input" 
                    placeholder="e.g. 0.150"
                    value={scrapWeight}
                    onChange={e => setScrapWeight(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Workbench execution comments</label>
                  <textarea 
                    className="form-input" 
                    rows={3} 
                    placeholder="Add final comments..." 
                    value={jobNotes}
                    onChange={e => setJobNotes(e.target.value)}
                  />
                </div>
                <div className="flex-end gap-10">
                  <button className="btn btn-secondary" onClick={() => setActiveCompletingJob(null)}>Cancel</button>
                  <button className="btn btn-success" onClick={handleCompleteJobSubmit}>Complete Task</button>
                </div>
              </div>
            )}
          </Modal>
        );
      })()}
    </div>
  );
};

export default EmployeeDashboardView;
