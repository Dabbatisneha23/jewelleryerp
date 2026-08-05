import React, { useState } from 'react';
import { useAppStore } from '../store';
import {
  Users, UserPlus, Upload, Download, Key, Shield, FileText,
  Search, Filter, Eye, Edit, Trash2, CheckCircle, XCircle, Clock,
  Check, ChevronLeft, ChevronRight, Briefcase, Award, Sliders
} from 'lucide-react';
import Modal from '../components/Modal';

// Manufacturing Skills List
const SKILL_OPTIONS = [
  'CAD Design', 'CAM', 'Wax Printing', 'Rubber Mould', 'Casting', 'Filing',
  'Laser Welding', 'Stone Setting', 'Polishing', 'Rhodium', 'Hallmark',
  'Quality Control', 'Packing', 'Dispatch'
];

// Permission Categories & Action Types
const PERMISSION_CATEGORIES = [
  'Dashboard', 'Orders', 'Production', 'Inventory', 'Employees',
  'Attendance', 'Leave', 'Salary', 'Reports', 'Masters', 'Settings'
];

const PERMISSION_TYPES = ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export'];

export const EmployeesView: React.FC = () => {
  const {
    employees, departments, designations, roles, skills, shifts, activityLogs, attendance,
    saveEmployee, deleteEmployee, toggleEmployeeStatus, resetEmployeePassword,
    saveDepartment, deleteDepartment, saveDesignation, deleteDesignation,
    saveRole, deleteRole, saveSkill, deleteSkill, saveShift, deleteShift,
    saveAttendance
  } = useAppStore();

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

  // Navigation Sub-Tab State
  const [activeTab, setActiveTab] = useState<
    'list' | 'profile' | 'departments' | 'designations' | 'roles' | 'skills' | 'shifts' | 'logs' | 'attendance'
  >('list');

  // Selected Employee for Profile View or Edit
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [profileTab, setProfileTab] = useState<
    'overview' | 'personal' | 'employment' | 'skills' | 'attendance' | 'leave' | 'salary' | 'documents' | 'logs'
  >('overview');

  // Table Search, Filter, and Pagination State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterDesig, setFilterDesig] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterShift, setFilterShift] = useState('');
  const [filterEmpType, setFilterEmpType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  
  // Attendance Sub-tab States
  const [selectedPunchEmpId, setSelectedPunchEmpId] = useState('');
  const [manualPunchModalOpen, setManualPunchModalOpen] = useState(false);
  const [manualPunchEmpId, setManualPunchEmpId] = useState('');
  const [manualClockIn, setManualClockIn] = useState('08:00');
  const [manualClockOut, setManualClockOut] = useState('16:30');
  const [manualStatus, setManualStatus] = useState('Present');

  // Modals State
  const [empModalOpen, setEmpModalOpen] = useState(false);
  const [empFormTab, setEmpFormTab] = useState<'personal' | 'employment' | 'login' | 'skills' | 'salary' | 'docs'>('personal');

  // Master Modals
  const [masterModalOpen, setMasterModalOpen] = useState(false);
  const [masterModalType, setMasterModalType] = useState<'dept' | 'desig' | 'role' | 'skill' | 'shift'>('dept');

  // Form States
  const [empForm, setEmpForm] = useState<any>({
    id: '',
    employee_id_code: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
    name: '',
    gender: 'Male',
    dob: '',
    mobile: '',
    email: '',
    blood_group: 'O+',
    address: '',
    emergency_contact: '',
    department_id: '',
    designation_id: '',
    reporting_manager_id: '',
    factory_branch: 'Main Unit',
    joining_date: new Date().toISOString().split('T')[0],
    employment_type: 'Permanent',
    shift_id: '',
    status: 'active',
    username: '',
    password: '',
    confirm_password: '',
    role: 'Operator',
    skills: [] as string[],
    salary_type: 'Monthly',
    basic_salary: 0,
    overtime_rate: 0,
    allowances: 0,
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    upi_id: '',
    profile_photo: '',
    documents: [] as any[]
  });

  const [deptForm, setDeptForm] = useState({ id: '', name: '', code: '', description: '', sequence_order: 1 });
  const [desigForm, setDesigForm] = useState({ id: '', title: '', description: '', level: 1 });
  const [roleForm, setRoleForm] = useState<any>({ id: '', name: '', description: '', is_custom: true, permissions: {} });
  const [skillForm, setSkillForm] = useState({ id: '', name: '', category: 'Manufacturing', description: '' });
  const [shiftForm, setShiftForm] = useState({ id: '', name: '', start_time: '08:00', end_time: '16:30', grace_period_mins: 15, description: '' });

  const [fileError, setFileError] = useState('');

  // Open Edit Employee
  const handleEditEmployee = (emp: any) => {
    setEmpForm({
      ...emp,
      skills: emp.skills || [],
      documents: emp.documents || []
    });
    setEmpFormTab('personal');
    setEmpModalOpen(true);
  };

  // Open New Employee
  const handleNewEmployee = () => {
    setEmpForm({
      id: '',
      employee_id_code: `EMP-${Math.floor(1000 + Math.random() * 9000)}`,
      name: '',
      gender: 'Male',
      dob: '',
      mobile: '',
      email: '',
      blood_group: 'O+',
      address: '',
      emergency_contact: '',
      department_id: departments[0]?.id || '',
      designation_id: designations[0]?.id || '',
      reporting_manager_id: '',
      factory_branch: 'Main Unit',
      joining_date: new Date().toISOString().split('T')[0],
      employment_type: 'Permanent',
      shift_id: shifts[0]?.id || '',
      status: 'active',
      username: '',
      password: '',
      confirm_password: '',
      role: roles[0]?.name || 'Operator',
      skills: [],
      salary_type: 'Monthly',
      basic_salary: 30000,
      overtime_rate: 200,
      allowances: 2000,
      bank_name: '',
      account_number: '',
      ifsc_code: '',
      upi_id: '',
      profile_photo: '',
      documents: []
    });
    setEmpFormTab('personal');
    setEmpModalOpen(true);
  };

  // File Upload Handlers (Photo & Docs)
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFileError('File size exceeds 5MB limit.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setFileError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setEmpForm({ ...empForm, profile_photo: reader.result as string });
    };
    reader.readAsDataURL(file);
  };

  const handleDocumentUpload = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    setFileError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setFileError('Document size exceeds 5MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const newDocs = empForm.documents.filter((d: any) => d.name !== docType);
      newDocs.push({ name: docType, filename: file.name, url: reader.result as string, date: new Date().toLocaleDateString() });
      setEmpForm({ ...empForm, documents: newDocs });
    };
    reader.readAsDataURL(file);
  };

  // Submit Employee
  const handleEmpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEmployee(empForm);
    setEmpModalOpen(false);
  };

  // Skill Toggle Handler
  const toggleSkillSelection = (skillName: string) => {
    const current = empForm.skills || [];
    const updated = current.includes(skillName)
      ? current.filter((s: string) => s !== skillName)
      : [...current, skillName];
    setEmpForm({ ...empForm, skills: updated });
  };

  // Role Permissions Matrix Toggle
  const togglePermission = (cat: string, type: string) => {
    const perms = { ...(roleForm.permissions || {}) };
    const key = `${cat}_${type}`;
    perms[key] = !perms[key];
    setRoleForm({ ...roleForm, permissions: perms });
  };

  // Filter Employees List
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch =
      (emp.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (emp.employee_id_code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (emp.mobile || '').includes(searchQuery) ||
      (emp.email || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDept = !filterDept || emp.department_id === filterDept;
    const matchesDesig = !filterDesig || emp.designation_id === filterDesig;
    const matchesRole = !filterRole || emp.role === filterRole;
    const matchesShift = !filterShift || emp.shift_id === filterShift;
    const matchesType = !filterEmpType || emp.employment_type === filterEmpType;
    const matchesStatus = !filterStatus || emp.status === filterStatus;

    return matchesSearch && matchesDept && matchesDesig && matchesRole && matchesShift && matchesType && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredEmployees.length / pageSize) || 1;
  const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="flex-column gap-20">
      {/* Top Header & Sub-Navigation Tabs */}
      <div className="flex-between" style={{ flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-heading)' }}>Employee Management</h2>
          <p className="page-subtitle">Manage factory workers, department supervisors, permissions, and shifts</p>
        </div>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'list', label: 'Employees List', icon: Users },
            { id: 'attendance', label: 'Daily Attendance', icon: Clock },
            { id: 'departments', label: 'Departments', icon: Briefcase },
            { id: 'designations', label: 'Designations', icon: Award },
            { id: 'roles', label: 'Roles & Permissions', icon: Shield },
            { id: 'skills', label: 'Skills Master', icon: Sliders },
            { id: 'shifts', label: 'Shifts', icon: Clock },
            { id: 'logs', label: 'Activity Logs', icon: FileText }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={`btn ${activeTab === tab.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setActiveTab(tab.id as any)}
              >
                <Icon size={14} /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: EMPLOYEES LIST VIEW */}
      {/* ==================================================================== */}
      {activeTab === 'list' && (
        <div className="glass-panel">
          {/* Top Toolbar */}
          <div className="flex-between mb-20" style={{ gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: '8px', flexGrow: 1, maxWidth: '400px' }}>
              <div style={{ position: 'relative', flexGrow: 1 }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                <input
                  type="text"
                  className="form-input"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Search by Name, ID, Mobile, Email..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                />
              </div>
              <button
                className={`btn ${showFilterDrawer ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              >
                <Filter size={14} /> Filters
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => alert('Importing CSV template...')}>
                <Upload size={14} /> Import
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => {
                const jsonStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(employees, null, 2));
                const downloadAnchor = document.createElement('a');
                downloadAnchor.setAttribute("href", jsonStr);
                downloadAnchor.setAttribute("download", "employees_export.json");
                document.body.appendChild(downloadAnchor);
                downloadAnchor.click();
                downloadAnchor.remove();
              }}>
                <Download size={14} /> Export
              </button>
              <button className="btn btn-primary btn-sm" onClick={handleNewEmployee}>
                <UserPlus size={16} /> Add Employee
              </button>
            </div>
          </div>

          {/* Expandable Filter Drawer */}
          {showFilterDrawer && (
            <div style={{
              backgroundColor: 'var(--bg-tertiary)',
              padding: '16px',
              borderRadius: '8px',
              marginBottom: '20px',
              border: '1px solid var(--border-color)'
            }} className="flex-column gap-12">
              <div style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--color-primary)' }}>
                Advanced Filter Drawer
              </div>
              <div className="form-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11px' }}>Department</label>
                  <select className="form-select" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
                    <option value="">All Departments</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11px' }}>Designation</label>
                  <select className="form-select" value={filterDesig} onChange={e => setFilterDesig(e.target.value)}>
                    <option value="">All Designations</option>
                    {designations.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11px' }}>Role</label>
                  <select className="form-select" value={filterRole} onChange={e => setFilterRole(e.target.value)}>
                    <option value="">All Roles</option>
                    {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11px' }}>Shift</label>
                  <select className="form-select" value={filterShift} onChange={e => setFilterShift(e.target.value)}>
                    <option value="">All Shifts</option>
                    {shifts.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ fontSize: '11px' }}>Status</label>
                  <select className="form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                    <option value="resigned">Resigned</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => {
                  setFilterDept(''); setFilterDesig(''); setFilterRole(''); setFilterShift(''); setFilterEmpType(''); setFilterStatus(''); setSearchQuery('');
                }}>
                  Reset Filters
                </button>
              </div>
            </div>
          )}

          {/* Employees Table */}
          <div className="table-container">
            {paginatedEmployees.length === 0 ? (
              <div className="flex-center" style={{ padding: '40px', color: 'var(--text-muted)' }}>
                No employee records found matching criteria.
              </div>
            ) : (
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>
                      <input
                        type="checkbox"
                        checked={selectedRows.length === paginatedEmployees.length && paginatedEmployees.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedRows(paginatedEmployees.map(emp => emp.id));
                          else setSelectedRows([]);
                        }}
                      />
                    </th>
                    <th>Photo</th>
                    <th>Emp ID</th>
                    <th>Name</th>
                    <th>Mobile</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Shift</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joining Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedEmployees.map(emp => {
                    const deptObj = departments.find(d => d.id === emp.department_id);
                    const desigObj = designations.find(d => d.id === emp.designation_id);
                    const shiftObj = shifts.find(s => s.id === emp.shift_id);
                    const isSelected = selectedRows.includes(emp.id);

                    return (
                      <tr key={emp.id} style={{ backgroundColor: isSelected ? 'var(--bg-tertiary)' : undefined }}>
                        <td>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedRows([...selectedRows, emp.id]);
                              else setSelectedRows(selectedRows.filter(id => id !== emp.id));
                            }}
                          />
                        </td>
                        <td>
                          {emp.profile_photo ? (
                            <img src={emp.profile_photo} alt={emp.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--color-primary-glow)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '12px' }}>
                              {emp.name?.substring(0, 2).toUpperCase() || 'EM'}
                            </div>
                          )}
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{emp.employee_id_code || 'EMP-1000'}</td>
                        <td style={{ fontWeight: '600' }}>{emp.name}</td>
                        <td>{emp.mobile || 'N/A'}</td>
                        <td>{deptObj?.name || 'General'}</td>
                        <td>{desigObj?.title || 'Operator'}</td>
                        <td>{shiftObj?.name || 'Morning'}</td>
                        <td>
                          <span className="badge badge-info" style={{ fontSize: '10px' }}>{emp.role || 'Employee'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                            <span className={`badge ${emp.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                              {emp.status === 'active' ? 'Active' : emp.status === 'inactive' ? 'Inactive' : emp.status}
                            </span>
                            {emp.is_checked_in && (
                              <span className="badge badge-warning" style={{ fontSize: '9px', fontWeight: '700' }}>
                                Checked In
                              </span>
                            )}
                          </div>
                        </td>
                        <td>{emp.joining_date || '2023-01-01'}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                            <button className="btn btn-secondary btn-sm" onClick={() => { setSelectedEmployee(emp); setProfileTab('overview'); setActiveTab('profile'); }} title="View Profile">
                              <Eye size={12} />
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => handleEditEmployee(emp)} title="Edit Employee">
                              <Edit size={12} />
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => toggleEmployeeStatus(emp.id)} title="Toggle Status">
                              {emp.status === 'active' ? <XCircle size={12} style={{ color: 'var(--color-danger)' }} /> : <CheckCircle size={12} style={{ color: 'var(--color-success)' }} />}
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => resetEmployeePassword(emp.id)} title="Reset Password">
                              <Key size={12} />
                            </button>
                            <button className="btn btn-secondary btn-sm" onClick={() => deleteEmployee(emp.id)} title="Deactivate Employee">
                              <Trash2 size={12} style={{ color: 'var(--color-danger)' }} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination Toolbar */}
          <div className="flex-between" style={{ marginTop: '20px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <div>
              Showing {filteredEmployees.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredEmployees.length)} of {filteredEmployees.length} employees
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                Rows per page:
                <select className="form-select" style={{ padding: '2px 6px', fontSize: '12px' }} value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button className="btn btn-secondary btn-sm" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
                  <ChevronLeft size={14} />
                </button>
                <span style={{ padding: '4px 8px', fontWeight: '600' }}>{currentPage} / {totalPages}</span>
                <button className="btn btn-secondary btn-sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 1B: DAILY ATTENDANCE REGISTER & TERMINAL */}
      {/* ==================================================================== */}
      {activeTab === 'attendance' && (() => {
        const todayStr = new Date().toISOString().split('T')[0];
        const todayRecords = attendance.filter(a => a.date === todayStr);

        const presentCount = todayRecords.filter(r => r.status === 'Present' || r.status === 'Late').length;
        const lateCount = todayRecords.filter(r => r.status === 'Late').length;
        const absentCount = employees.filter(e => e.status === 'active').length - presentCount;

        const selectedEmp = employees.find(e => e.id === selectedPunchEmpId);
        const selectedEmpShift = selectedEmp ? shifts.find(s => s.id === selectedEmp.shift_id) : null;
        const selectedEmpRecord = selectedPunchEmpId ? todayRecords.find(r => r.employee_id === selectedPunchEmpId) : null;

        const handleClockIn = async () => {
          if (!selectedPunchEmpId || !selectedEmp) return;
          
          const now = new Date();
          const punchTimeStr = now.toTimeString().split(' ')[0];
          
          let punchStatus = 'Present';
          if (selectedEmpShift) {
            const [shiftH, shiftM] = selectedEmpShift.start_time.split(':').map(Number);
            const gracePeriodMins = Number(selectedEmpShift.grace_period_mins || 15);
            
            const shiftStartWithGrace = new Date();
            shiftStartWithGrace.setHours(shiftH, shiftM + gracePeriodMins, 0, 0);
            
            if (now.getTime() > shiftStartWithGrace.getTime()) {
              punchStatus = 'Late';
            }
          }

          const newPunch = {
            id: `att-${Math.floor(1000 + Math.random() * 9000)}`,
            employee_id: selectedPunchEmpId,
            date: todayStr,
            clock_in: punchTimeStr,
            clock_out: null,
            status: punchStatus,
            working_hours: null
          };

          await saveAttendance(newPunch);
          alert(`${selectedEmp.name} clocked in successfully as ${punchStatus} at ${punchTimeStr}!`);
        };

        const handleClockOut = async () => {
          if (!selectedPunchEmpId || !selectedEmpRecord || !selectedEmp) return;
          
          const now = new Date();
          const punchTimeStr = now.toTimeString().split(' ')[0];
          
          let workingHours = 8.0;
          if (selectedEmpRecord.clock_in) {
            const [inH, inM, inS] = selectedEmpRecord.clock_in.split(':').map(Number);
            const inTimeDate = new Date();
            inTimeDate.setHours(inH, inM, inS || 0, 0);
            
            const diffMs = now.getTime() - inTimeDate.getTime();
            workingHours = diffMs / (1000 * 60 * 60);
          }

          const updatedPunch = {
            ...selectedEmpRecord,
            clock_out: punchTimeStr,
            working_hours: Math.max(0.1, Number(workingHours.toFixed(2)))
          };

          await saveAttendance(updatedPunch);
          alert(`${selectedEmp.name} clocked out successfully at ${punchTimeStr}. Total hours: ${updatedPunch.working_hours} hrs.`);
        };

        const handleOpenManualPunch = (empId: string) => {
          setManualPunchEmpId(empId);
          const existing = todayRecords.find(r => r.employee_id === empId);
          if (existing) {
            setManualClockIn(existing.clock_in?.substring(0, 5) || '08:00');
            setManualClockOut(existing.clock_out?.substring(0, 5) || '16:30');
            setManualStatus(existing.status || 'Present');
          } else {
            setManualClockIn('08:00');
            setManualClockOut('16:30');
            setManualStatus('Present');
          }
          setManualPunchModalOpen(true);
        };

        const handleSaveManualPunch = async () => {
          const matchedEmp = employees.find(e => e.id === manualPunchEmpId);
          if (!matchedEmp) return;

          const existing = todayRecords.find(r => r.employee_id === manualPunchEmpId);
          
          const [inH, inM] = manualClockIn.split(':').map(Number);
          const [outH, outM] = manualClockOut.split(':').map(Number);
          const diffHours = (outH + outM / 60) - (inH + inM / 60);

          const manualPunch = {
            id: existing?.id || `att-${Math.floor(1000 + Math.random() * 9000)}`,
            employee_id: manualPunchEmpId,
            date: todayStr,
            clock_in: manualClockIn + ':00',
            clock_out: manualClockOut + ':00',
            status: manualStatus,
            working_hours: Math.max(0, Number(diffHours.toFixed(2)))
          };

          await saveAttendance(manualPunch);
          setManualPunchModalOpen(false);
        };

        return (
          <div className="flex-column gap-20">
            {/* KPI Cards row */}
            <div className="dashboard-grid">
              <div className="metric-card">
                <span className="metric-label">Today's Attendance Date</span>
                <div className="metric-value">{todayStr}</div>
              </div>
              <div className="metric-card" style={{ borderLeft: '4px solid var(--color-success)' }}>
                <span className="metric-label">Present Workers</span>
                <div className="metric-value" style={{ color: 'var(--color-success)' }}>{presentCount} Employees</div>
              </div>
              <div className="metric-card" style={{ borderLeft: '4px solid var(--color-warning)' }}>
                <span className="metric-label">Late Arrivals</span>
                <div className="metric-value" style={{ color: 'var(--color-warning)' }}>{lateCount} Delayed</div>
              </div>
              <div className="metric-card" style={{ borderLeft: '4px solid var(--color-danger)' }}>
                <span className="metric-label">Unmarked / Absent</span>
                <div className="metric-value" style={{ color: 'var(--color-danger)' }}>{absentCount < 0 ? 0 : absentCount} Pending</div>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1.6fr',
              gap: '20px',
              alignItems: 'flex-start'
            }} className="login-card-container">
              {/* Left Column: Terminal Card */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', color: 'var(--color-primary)', marginBottom: '15px' }}>
                  ⏱️ Daily Attendance Terminal
                </h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                  Employees select their name to log shift attendance (Punch-In / Punch-Out).
                </p>

                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label className="form-label">Employee Profile</label>
                  <select 
                    className="form-select" 
                    value={selectedPunchEmpId} 
                    onChange={e => setSelectedPunchEmpId(e.target.value)}
                  >
                    <option value="">-- Choose Employee --</option>
                    {employees.filter(e => e.status === 'active').map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.employee_id_code})</option>
                    ))}
                  </select>
                </div>

                {selectedEmp && (
                  <div style={{
                    padding: '20px',
                    backgroundColor: 'var(--bg-tertiary)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    marginBottom: '20px'
                  }} className="flex-column gap-15">
                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                      {selectedEmp.profile_photo ? (
                        <img src={selectedEmp.profile_photo} alt={selectedEmp.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'var(--color-primary-glow)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px' }}>
                          {selectedEmp.name?.substring(0, 2).toUpperCase() || 'EM'}
                        </div>
                      )}
                      <div>
                        <h4 style={{ margin: 0, fontWeight: '700' }}>{selectedEmp.name}</h4>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Shift: {selectedEmpShift?.name || 'Standard'} ({selectedEmpShift?.start_time} - {selectedEmpShift?.end_time})
                        </span>
                      </div>
                    </div>

                    <div style={{
                      borderTop: '1px solid var(--border-color)',
                      paddingTop: '15px',
                      fontSize: '13px'
                    }} className="flex-column gap-8">
                      <div className="flex-between">
                        <span style={{ color: 'var(--text-secondary)' }}>Status Today:</span>
                        {selectedEmpRecord ? (
                          <span className={`badge ${selectedEmpRecord.status === 'Present' ? 'badge-success' : selectedEmpRecord.status === 'Late' ? 'badge-warning' : 'badge-danger'}`}>
                            {selectedEmpRecord.status}
                          </span>
                        ) : (
                          <span className="badge badge-secondary" style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}>Absent / Unmarked</span>
                        )}
                      </div>
                      <div className="flex-between">
                        <span style={{ color: 'var(--text-secondary)' }}>Clock In Time:</span>
                        <strong style={{ fontFamily: 'var(--font-mono)' }}>{selectedEmpRecord?.clock_in || '--:--'}</strong>
                      </div>
                      <div className="flex-between">
                        <span style={{ color: 'var(--text-secondary)' }}>Clock Out Time:</span>
                        <strong style={{ fontFamily: 'var(--font-mono)' }}>{selectedEmpRecord?.clock_out || '--:--'}</strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                      <button 
                        className="btn btn-primary" 
                        style={{ flexGrow: 1, height: '40px' }}
                        disabled={!!selectedEmpRecord?.clock_in}
                        onClick={handleClockIn}
                      >
                        ⚡ Clock In
                      </button>
                      <button 
                        className="btn btn-secondary" 
                        style={{ flexGrow: 1, height: '40px', border: '1px solid rgba(255,255,255,0.08)' }}
                        disabled={!selectedEmpRecord?.clock_in || !!selectedEmpRecord?.clock_out}
                        onClick={handleClockOut}
                      >
                        🚪 Clock Out
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Attendance Register list */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <div className="flex-between mb-15">
                  <h3 style={{ fontFamily: 'var(--font-heading)' }}>📋 Attendance Register</h3>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Shift Day: {todayStr}</span>
                </div>

                <div className="table-container" style={{ maxHeight: '420px', overflowY: 'auto', marginTop: 0 }}>
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Shift</th>
                        <th>Clock In</th>
                        <th>Clock Out</th>
                        <th>Hours</th>
                        <th>Status</th>
                        <th style={{ textAlign: 'right' }}>Override</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.filter(e => e.status === 'active').map(emp => {
                        const shiftObj = shifts.find(s => s.id === emp.shift_id);
                        const record = todayRecords.find(r => r.employee_id === emp.id);

                        return (
                          <tr key={emp.id}>
                            <td>
                              <div style={{ fontWeight: '600' }}>{emp.name}</div>
                              <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{emp.employee_id_code}</div>
                            </td>
                            <td>{shiftObj?.name || 'General'}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{record?.clock_in || '--:--'}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{record?.clock_out || '--:--'}</td>
                            <td style={{ fontWeight: '600' }}>{record?.working_hours ? formatHoursToHuman(Number(record.working_hours)) : '--'}</td>
                            <td>
                              {record ? (
                                <span className={`badge ${record.status === 'Present' ? 'badge-success' : record.status === 'Late' ? 'badge-warning' : 'badge-danger'}`}>
                                  {record.status}
                                </span>
                              ) : (
                                <span className="badge badge-danger">Absent</span>
                              )}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button 
                                className="btn btn-secondary btn-sm" 
                                style={{ padding: '4px 8px', fontSize: '10px' }}
                                onClick={() => handleOpenManualPunch(emp.id)}
                              >
                                ✍️ Edit
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Manual Attendance Override Modal */}
            <Modal
              isOpen={manualPunchModalOpen}
              onClose={() => setManualPunchModalOpen(false)}
              title="Manual Attendance Override"
            >
              <div className="flex-column gap-15">
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Manually adjust clock-in / clock-out times for <strong>{employees.find(e => e.id === manualPunchEmpId)?.name}</strong> for today ({todayStr}).
                </p>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Clock In Time</label>
                    <input 
                      type="time" 
                      className="form-input" 
                      value={manualClockIn}
                      onChange={e => {
                        const newTime = e.target.value;
                        setManualClockIn(newTime);
                        const matchedEmp = employees.find(emp => emp.id === manualPunchEmpId);
                        if (matchedEmp) {
                          const shiftObj = shifts.find(s => s.id === matchedEmp.shift_id);
                          if (shiftObj) {
                            const [shiftH, shiftM] = shiftObj.start_time.split(':').map(Number);
                            const gracePeriodMins = Number(shiftObj.grace_period_mins || 15);
                            const [inH, inM] = newTime.split(':').map(Number);
                            
                            const shiftTotalMinutes = shiftH * 60 + shiftM + gracePeriodMins;
                            const inTotalMinutes = inH * 60 + inM;
                            
                            if (inTotalMinutes <= shiftTotalMinutes) {
                              setManualStatus('Present');
                            } else {
                              setManualStatus('Late');
                            }
                          }
                        }
                      }}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Clock Out Time</label>
                    <input 
                      type="time" 
                      className="form-input" 
                      value={manualClockOut}
                      onChange={e => setManualClockOut(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Status Override</label>
                  <select 
                    className="form-select" 
                    value={manualStatus}
                    onChange={e => setManualStatus(e.target.value)}
                  >
                    <option value="Present">Present</option>
                    <option value="Late">Late (Delayed)</option>
                    <option value="Absent">Absent</option>
                  </select>
                </div>

                <div className="flex-end gap-10" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '15px', marginTop: '10px' }}>
                  <button className="btn btn-secondary" onClick={() => setManualPunchModalOpen(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleSaveManualPunch}>Save Punch Record</button>
                </div>
              </div>
            </Modal>
          </div>
        );
      })()}

      {/* ==================================================================== */}
      {/* TAB 2: DETAILED EMPLOYEE PROFILE VIEW */}
      {/* ==================================================================== */}
      {activeTab === 'profile' && selectedEmployee && (
        <div className="flex-column gap-20">
          <button className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setActiveTab('list')}>
            &larr; Back to Employees List
          </button>

          {/* Profile Header Header Card */}
          <div className="glass-panel">
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              {selectedEmployee.profile_photo ? (
                <img src={selectedEmployee.profile_photo} alt={selectedEmployee.name} style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-primary)' }} />
              ) : (
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: 'var(--color-primary-glow)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '28px' }}>
                  {selectedEmployee.name?.substring(0, 2).toUpperCase() || 'EM'}
                </div>
              )}
              <div style={{ flexGrow: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h2 style={{ margin: 0, fontFamily: 'var(--font-heading)' }}>{selectedEmployee.name}</h2>
                  <span className={`badge ${selectedEmployee.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                    {selectedEmployee.status?.toUpperCase()}
                  </span>
                  <span className="badge badge-info">{selectedEmployee.role}</span>
                </div>
                <div style={{ display: 'flex', gap: '16px', marginTop: '6px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <span>ID: <strong>{selectedEmployee.employee_id_code}</strong></span>
                  <span>Dept: <strong>{departments.find(d => d.id === selectedEmployee.department_id)?.name || 'N/A'}</strong></span>
                  <span>Mobile: <strong>{selectedEmployee.mobile}</strong></span>
                  <span>Email: <strong>{selectedEmployee.email}</strong></span>
                </div>
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => handleEditEmployee(selectedEmployee)}>
                <Edit size={14} /> Edit Profile
              </button>
            </div>

            {/* Profile Detail Tabs */}
            <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', marginTop: '20px', paddingBottom: '10px', overflowX: 'auto' }}>
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'personal', label: 'Personal Details' },
                { id: 'employment', label: 'Employment Details' },
                { id: 'skills', label: 'Skills' },
                { id: 'attendance', label: 'Attendance' },
                { id: 'leave', label: 'Leave' },
                { id: 'salary', label: 'Salary' },
                { id: 'documents', label: 'Documents' },
                { id: 'logs', label: 'Activity Log' }
              ].map(t => (
                <button
                  key={t.id}
                  className={`btn ${profileTab === t.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  onClick={() => setProfileTab(t.id as any)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Contents */}
            <div style={{ marginTop: '20px' }}>
              {profileTab === 'overview' && (
                <div className="flex-column gap-20">
                  <div className="dashboard-grid">
                    <div className="metric-card">
                      <span className="metric-label">Employee Status</span>
                      <div className="metric-value">{selectedEmployee.status?.toUpperCase()}</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Department</span>
                      <div className="metric-value">{departments.find(d => d.id === selectedEmployee.department_id)?.name || 'General'}</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Designation</span>
                      <div className="metric-value">{designations.find(d => d.id === selectedEmployee.designation_id)?.title || 'Operator'}</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Experience</span>
                      <div className="metric-value">3.2 Yrs</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Work Shift</span>
                      <div className="metric-value">{shifts.find(s => s.id === selectedEmployee.shift_id)?.name || 'Morning'}</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Reporting Manager</span>
                      <div className="metric-value">{employees.find(e => e.id === selectedEmployee.reporting_manager_id)?.name || 'Direct Admin'}</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Attendance Summary</span>
                      <div className="metric-value" style={{ color: 'var(--color-success)' }}>96.5%</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Pending Leave</span>
                      <div className="metric-value">2 Days</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Assigned Jobs</span>
                      <div className="metric-value">4 Active</div>
                    </div>
                    <div className="metric-card">
                      <span className="metric-label">Completed Jobs</span>
                      <div className="metric-value">28 Total</div>
                    </div>
                  </div>
                </div>
              )}

              {profileTab === 'personal' && (
                <div className="form-row">
                  <div><strong>Gender:</strong> {selectedEmployee.gender}</div>
                  <div><strong>Date of Birth:</strong> {selectedEmployee.dob}</div>
                  <div><strong>Blood Group:</strong> {selectedEmployee.blood_group}</div>
                  <div><strong>Address:</strong> {selectedEmployee.address}</div>
                  <div><strong>Emergency Contact:</strong> {selectedEmployee.emergency_contact}</div>
                </div>
              )}

              {profileTab === 'employment' && (
                <div className="form-row">
                  <div><strong>Employment Type:</strong> {selectedEmployee.employment_type}</div>
                  <div><strong>Factory / Branch:</strong> {selectedEmployee.factory_branch}</div>
                  <div><strong>Date of Joining:</strong> {selectedEmployee.joining_date}</div>
                  <div><strong>User Account:</strong> {selectedEmployee.username || selectedEmployee.email}</div>
                </div>
              )}

              {profileTab === 'skills' && (
                <div className="flex-row gap-10">
                  {selectedEmployee.skills?.map((sk: string) => (
                    <span key={sk} className="badge badge-info" style={{ fontSize: '12px', padding: '6px 12px' }}>
                      <Check size={12} /> {sk}
                    </span>
                  ))}
                </div>
              )}

              {profileTab === 'salary' && (
                <div className="form-row">
                  <div><strong>Salary Type:</strong> {selectedEmployee.salary_type}</div>
                  <div><strong>Basic Salary:</strong> ₹{selectedEmployee.basic_salary?.toLocaleString()}</div>
                  <div><strong>Overtime Rate:</strong> ₹{selectedEmployee.overtime_rate}/hr</div>
                  <div><strong>Allowances:</strong> ₹{selectedEmployee.allowances?.toLocaleString()}</div>
                  <div><strong>Bank Name:</strong> {selectedEmployee.bank_name || 'N/A'}</div>
                  <div><strong>Account Number:</strong> {selectedEmployee.account_number || 'N/A'}</div>
                  <div><strong>IFSC Code:</strong> {selectedEmployee.ifsc_code || 'N/A'}</div>
                  <div><strong>UPI ID:</strong> {selectedEmployee.upi_id || 'N/A'}</div>
                </div>
              )}

              {profileTab === 'attendance' && (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Clock In</th>
                        <th>Clock Out</th>
                        <th>Working Hours</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.filter(a => a.employee_id === selectedEmployee.id).length === 0 ? (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
                            No attendance history logs found for this employee.
                          </td>
                        </tr>
                      ) : (
                        attendance.filter(a => a.employee_id === selectedEmployee.id).map(a => (
                          <tr key={a.id}>
                            <td style={{ fontWeight: '700' }}>{a.date}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{a.clock_in || '--:--'}</td>
                            <td style={{ fontFamily: 'var(--font-mono)' }}>{a.clock_out || '--:--'}</td>
                            <td style={{ fontWeight: '600' }}>{a.working_hours ? formatHoursToHuman(Number(a.working_hours)) : '--'}</td>
                            <td>
                              <span className={`badge ${a.status === 'Present' ? 'badge-success' : a.status === 'Late' ? 'badge-warning' : 'badge-danger'}`}>
                                {a.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {profileTab === 'documents' && (
                <div className="flex-column gap-10">
                  {selectedEmployee.documents?.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)' }}>No documents uploaded yet.</div>
                  ) : (
                    selectedEmployee.documents?.map((doc: any, i: number) => (
                      <div key={i} className="flex-between glass-panel" style={{ padding: '10px 16px' }}>
                        <div>
                          <strong>{doc.name}</strong> <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>({doc.filename})</span>
                        </div>
                        <a href={doc.url} download={doc.filename} className="btn btn-secondary btn-sm">Download</a>
                      </div>
                    ))
                  )}
                </div>
              )}

              {profileTab === 'logs' && (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Action</th>
                        <th>Details</th>
                        <th>Performed By</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activityLogs.filter(l => l.employee_id === selectedEmployee.id).map(l => (
                        <tr key={l.id}>
                          <td>{new Date(l.created_at).toLocaleString()}</td>
                          <td><span className="badge badge-info">{l.action_type}</span></td>
                          <td>{l.details}</td>
                          <td>{l.performed_by}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 3: DEPARTMENTS MANAGEMENT */}
      {/* ==================================================================== */}
      {activeTab === 'departments' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <h3>Manufacturing Departments</h3>
            <button className="btn btn-primary btn-sm" onClick={() => { setDeptForm({ id: '', name: '', code: '', description: '', sequence_order: departments.length + 1 }); setMasterModalType('dept'); setMasterModalOpen(true); }}>
              + Add Department
            </button>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Seq #</th>
                  <th>Department Code</th>
                  <th>Department Name</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map(d => (
                  <tr key={d.id}>
                    <td>{d.sequence_order}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '700' }}>{d.code}</td>
                    <td style={{ fontWeight: '600' }}>{d.name}</td>
                    <td>{d.description}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => { setDeptForm(d); setMasterModalType('dept'); setMasterModalOpen(true); }}>Edit</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => deleteDepartment(d.id)}><Trash2 size={12} style={{ color: 'var(--color-danger)' }} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 4: DESIGNATIONS MANAGEMENT */}
      {/* ==================================================================== */}
      {activeTab === 'designations' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <h3>Employee Designations Hierarchy</h3>
            <button className="btn btn-primary btn-sm" onClick={() => { setDesigForm({ id: '', title: '', description: '', level: 1 }); setMasterModalType('desig'); setMasterModalOpen(true); }}>
              + Add Designation
            </button>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Hierarchy Level</th>
                  <th>Designation Title</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {designations.map(d => (
                  <tr key={d.id}>
                    <td><span className="badge badge-info">Level {d.level}</span></td>
                    <td style={{ fontWeight: '600' }}>{d.title}</td>
                    <td>{d.description}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => { setDesigForm(d); setMasterModalType('desig'); setMasterModalOpen(true); }}>Edit</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => deleteDesignation(d.id)}><Trash2 size={12} style={{ color: 'var(--color-danger)' }} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 5: ROLES & PERMISSIONS MATRIX */}
      {/* ==================================================================== */}
      {activeTab === 'roles' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <div>
              <h3>System Roles & Permission Matrix</h3>
              <span className="page-subtitle">Configure 11 System Categories &times; 6 Action Permissions</span>
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => { setRoleForm({ id: '', name: '', description: '', is_custom: true, permissions: {} }); setMasterModalType('role'); setMasterModalOpen(true); }}>
              + Create Custom Role
            </button>
          </div>

          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Role Name</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {roles.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: '700' }}>{r.name}</td>
                    <td>
                      <span className={`badge ${r.is_custom ? 'badge-warning' : 'badge-success'}`}>
                        {r.is_custom ? 'Custom Role' : 'Default Standard'}
                      </span>
                    </td>
                    <td>{r.description}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => { setRoleForm(r); setMasterModalType('role'); setMasterModalOpen(true); }}>Edit Permissions</button>
                      {r.is_custom && <button className="btn btn-secondary btn-sm" onClick={() => deleteRole(r.id)}><Trash2 size={12} style={{ color: 'var(--color-danger)' }} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 6: MANUFACTURING SKILLS MASTER */}
      {/* ==================================================================== */}
      {activeTab === 'skills' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <h3>Manufacturing Skills Index</h3>
            <button className="btn btn-primary btn-sm" onClick={() => { setSkillForm({ id: '', name: '', category: 'Manufacturing', description: '' }); setMasterModalType('skill'); setMasterModalOpen(true); }}>
              + Add Skill
            </button>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Skill Name</th>
                  <th>Category</th>
                  <th>Assigned Workers</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {skills.map(sk => {
                  const assignedCount = employees.filter(e => e.skills?.includes(sk.name)).length;
                  return (
                    <tr key={sk.id}>
                      <td style={{ fontWeight: '600' }}>{sk.name}</td>
                      <td><span className="badge badge-info">{sk.category}</span></td>
                      <td>{assignedCount} Employees</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => { setSkillForm(sk); setMasterModalType('skill'); setMasterModalOpen(true); }}>Edit</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => deleteSkill(sk.id)}><Trash2 size={12} style={{ color: 'var(--color-danger)' }} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 7: SHIFTS MANAGEMENT */}
      {/* ==================================================================== */}
      {activeTab === 'shifts' && (
        <div className="glass-panel">
          <div className="flex-between mb-20">
            <h3>Factory Work Shifts</h3>
            <button className="btn btn-primary btn-sm" onClick={() => { setShiftForm({ id: '', name: '', start_time: '08:00', end_time: '16:30', grace_period_mins: 15, description: '' }); setMasterModalType('shift'); setMasterModalOpen(true); }}>
              + Add Work Shift
            </button>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Shift Name</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Grace Period</th>
                  <th>Active Workers</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map(sh => {
                  const workerCount = employees.filter(e => e.shift_id === sh.id).length;
                  return (
                    <tr key={sh.id}>
                      <td style={{ fontWeight: '700' }}>{sh.name}</td>
                      <td>{sh.start_time}</td>
                      <td>{sh.end_time}</td>
                      <td>{sh.grace_period_mins} Mins</td>
                      <td>{workerCount} Workers</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => { setShiftForm(sh); setMasterModalType('shift'); setMasterModalOpen(true); }}>Edit</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => deleteShift(sh.id)}><Trash2 size={12} style={{ color: 'var(--color-danger)' }} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 8: ACTIVITY LOGS AUDIT TRAIL */}
      {/* ==================================================================== */}
      {activeTab === 'logs' && (
        <div className="glass-panel">
          <div className="panel-title">
            <h3>Employee Activity Audit Log</h3>
            <span className="page-subtitle">Track security, role updates, and operational events</span>
          </div>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action Event</th>
                  <th>Details</th>
                  <th>Performed By</th>
                </tr>
              </thead>
              <tbody>
                {activityLogs.map(log => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                    <td><span className="badge badge-info">{log.action_type}</span></td>
                    <td>{log.details}</td>
                    <td>{log.performed_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}



      {/* ==================================================================== */}
      {/* MODAL: ADD / EDIT EMPLOYEE FORM (6 SECTIONS) */}
      {/* ==================================================================== */}
      <Modal isOpen={empModalOpen} onClose={() => setEmpModalOpen(false)} title={`${empForm.id ? 'Edit' : 'Add'} Employee Profile`}>
        <form onSubmit={handleEmpSubmit} className="flex-column gap-20">
          {/* Subtabs for form sections */}
          <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', overflowX: 'auto' }}>
            {[
              { id: 'personal', label: '1. Personal' },
              { id: 'employment', label: '2. Employment' },
              { id: 'login', label: '3. Login & Role' },
              { id: 'skills', label: '4. Skills' },
              { id: 'salary', label: '5. Salary & Bank' },
              { id: 'docs', label: '6. Documents' }
            ].map(st => (
              <button
                key={st.id}
                type="button"
                className={`btn ${empFormTab === st.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                onClick={() => setEmpFormTab(st.id as any)}
              >
                {st.label}
              </button>
            ))}
          </div>

          {fileError && <div style={{ color: 'var(--color-danger)', fontSize: '13px', fontWeight: '600' }}>{fileError}</div>}

          {/* Section 1: Personal Information */}
          {empFormTab === 'personal' && (
            <div className="flex-column gap-16">
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                {empForm.profile_photo ? (
                  <img src={empForm.profile_photo} alt="Preview" style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Photo</div>
                )}
                <div>
                  <label className="form-label">Profile Photo (Max 5MB)</label>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ fontSize: '12px' }} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Employee ID Code</label>
                  <input type="text" className="form-input" required value={empForm.employee_id_code} onChange={e => setEmpForm({ ...empForm, employee_id_code: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-input" required value={empForm.name} onChange={e => setEmpForm({ ...empForm, name: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-select" value={empForm.gender} onChange={e => setEmpForm({ ...empForm, gender: e.target.value })}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" className="form-input" value={empForm.dob} onChange={e => setEmpForm({ ...empForm, dob: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input type="text" className="form-input" required value={empForm.mobile} onChange={e => setEmpForm({ ...empForm, mobile: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input type="email" className="form-input" required value={empForm.email} onChange={e => setEmpForm({ ...empForm, email: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <input type="text" className="form-input" value={empForm.blood_group} onChange={e => setEmpForm({ ...empForm, blood_group: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Emergency Contact</label>
                  <input type="text" className="form-input" value={empForm.emergency_contact} onChange={e => setEmpForm({ ...empForm, emergency_contact: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {/* Section 2: Employment Details */}
          {empFormTab === 'employment' && (
            <div className="flex-column gap-16">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Department</label>
                  <select className="form-select" required value={empForm.department_id} onChange={e => setEmpForm({ ...empForm, department_id: e.target.value })}>
                    <option value="">-- Select Department --</option>
                    {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <select className="form-select" required value={empForm.designation_id} onChange={e => setEmpForm({ ...empForm, designation_id: e.target.value })}>
                    <option value="">-- Select Designation --</option>
                    {designations.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Reporting Manager</label>
                  <select className="form-select" value={empForm.reporting_manager_id} onChange={e => setEmpForm({ ...empForm, reporting_manager_id: e.target.value })}>
                    <option value="">-- None (Top Level) --</option>
                    {employees.filter(e => e.id !== empForm.id).map(mgr => (
                      <option key={mgr.id} value={mgr.id}>{mgr.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Factory / Branch</label>
                  <input type="text" className="form-input" value={empForm.factory_branch} onChange={e => setEmpForm({ ...empForm, factory_branch: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Joining Date</label>
                  <input type="date" className="form-input" value={empForm.joining_date} onChange={e => setEmpForm({ ...empForm, joining_date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Employment Type</label>
                  <select className="form-select" value={empForm.employment_type} onChange={e => setEmpForm({ ...empForm, employment_type: e.target.value })}>
                    <option value="Permanent">Permanent</option>
                    <option value="Contract">Contract</option>
                    <option value="Apprentice">Apprentice</option>
                    <option value="Trainee">Trainee</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Assigned Shift</label>
                  <select className="form-select" value={empForm.shift_id} onChange={e => setEmpForm({ ...empForm, shift_id: e.target.value })}>
                    <option value="">-- Select Shift --</option>
                    {shifts.map(s => <option key={s.id} value={s.id}>{s.name} ({s.start_time} - {s.end_time})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Employee Status</label>
                  <select className="form-select" value={empForm.status} onChange={e => setEmpForm({ ...empForm, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="on_leave">On Leave</option>
                    <option value="resigned">Resigned</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: Login Information */}
          {empFormTab === 'login' && (
            <div className="flex-column gap-16">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Username</label>
                  <input type="text" className="form-input" required value={empForm.username} onChange={e => setEmpForm({ ...empForm, username: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">System Role</label>
                  <select className="form-select" value={empForm.role} onChange={e => setEmpForm({ ...empForm, role: e.target.value })}>
                    {roles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Default Landing Tab</label>
                  <select className="form-select" value={empForm.landing_tab || ''} onChange={e => setEmpForm({ ...empForm, landing_tab: e.target.value })}>
                    <option value="">Default (Auto by Role)</option>
                    <option value="dashboard">Operations Dashboard</option>
                    <option value="orders">Orders & Catalog</option>
                    <option value="production">Worker Floor Station</option>
                    <option value="inventory">Material Inventory</option>
                    <option value="qc">QA & Rework</option>
                    <option value="dispatch">Packing & Dispatch</option>
                    <option value="employees">Employees Dashboard</option>
                  </select>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                    Select which workspace lands by default when this employee logs in.
                  </span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Password</label>
                  <input type="password" className="form-input" placeholder="••••••••" value={empForm.password} onChange={e => setEmpForm({ ...empForm, password: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <input type="password" className="form-input" placeholder="••••••••" value={empForm.confirm_password} onChange={e => setEmpForm({ ...empForm, confirm_password: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {/* Section 4: Manufacturing Skills */}
          {empFormTab === 'skills' && (
            <div className="flex-column gap-16">
              <label className="form-label">Select All Applicable Manufacturing Skills</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '8px' }}>
                {SKILL_OPTIONS.map(skillName => {
                  const selected = empForm.skills?.includes(skillName);
                  return (
                    <button
                      key={skillName}
                      type="button"
                      className={`btn ${selected ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                      onClick={() => toggleSkillSelection(skillName)}
                      style={{ justifyContent: 'flex-start' }}
                    >
                      {selected ? <Check size={14} /> : null} {skillName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 5: Salary Information */}
          {empFormTab === 'salary' && (
            <div className="flex-column gap-16">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Salary Type</label>
                  <select className="form-select" value={empForm.salary_type} onChange={e => setEmpForm({ ...empForm, salary_type: e.target.value })}>
                    <option value="Monthly">Monthly Salary</option>
                    <option value="Daily">Daily Wage</option>
                    <option value="Piece Rate">Piece Rate Per Item</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Basic Salary (₹)</label>
                  <input type="number" className="form-input" value={empForm.basic_salary} onChange={e => setEmpForm({ ...empForm, basic_salary: Number(e.target.value) })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Overtime Rate (₹/hr)</label>
                  <input type="number" className="form-input" value={empForm.overtime_rate} onChange={e => setEmpForm({ ...empForm, overtime_rate: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Monthly Allowances (₹)</label>
                  <input type="number" className="form-input" value={empForm.allowances} onChange={e => setEmpForm({ ...empForm, allowances: Number(e.target.value) })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Bank Name</label>
                  <input type="text" className="form-input" placeholder="e.g. HDFC Bank" value={empForm.bank_name} onChange={e => setEmpForm({ ...empForm, bank_name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Account Number</label>
                  <input type="text" className="form-input" value={empForm.account_number} onChange={e => setEmpForm({ ...empForm, account_number: e.target.value })} />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">IFSC Code</label>
                  <input type="text" className="form-input" value={empForm.ifsc_code} onChange={e => setEmpForm({ ...empForm, ifsc_code: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">UPI ID</label>
                  <input type="text" className="form-input" placeholder="worker@upi" value={empForm.upi_id} onChange={e => setEmpForm({ ...empForm, upi_id: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {/* Section 6: Documents Upload */}
          {empFormTab === 'docs' && (
            <div className="flex-column gap-16">
              <label className="form-label">Attach Verified Employee Documents (Max 5MB)</label>
              {['Aadhaar Card', 'PAN Card', 'Resume / CV', 'Appointment Letter', 'Bank Passbook'].map(docType => (
                <div key={docType} className="flex-between glass-panel" style={{ padding: '10px 14px' }}>
                  <span>{docType}</span>
                  <input type="file" onChange={e => handleDocumentUpload(e, docType)} style={{ fontSize: '11px' }} />
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setEmpModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Employee Profile</button>
          </div>
        </form>
      </Modal>

      {/* ==================================================================== */}
      {/* MODALS FOR DEPARTMENTS, DESIGNATIONS, ROLES, SKILLS & SHIFTS */}
      {/* ==================================================================== */}
      <Modal isOpen={masterModalOpen} onClose={() => setMasterModalOpen(false)} title="Master Item Configuration">
        {masterModalType === 'dept' && (
          <form onSubmit={async (e) => { e.preventDefault(); await saveDepartment(deptForm); setMasterModalOpen(false); }} className="flex-column gap-16">
            <div className="form-group">
              <label className="form-label">Department Name</label>
              <input type="text" className="form-input" required value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Code</label>
              <input type="text" className="form-input" required value={deptForm.code} onChange={e => setDeptForm({ ...deptForm, code: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Sequence #</label>
              <input type="number" className="form-input" value={deptForm.sequence_order} onChange={e => setDeptForm({ ...deptForm, sequence_order: Number(e.target.value) })} />
            </div>
            <button type="submit" className="btn btn-primary">Save Department</button>
          </form>
        )}

        {masterModalType === 'desig' && (
          <form onSubmit={async (e) => { e.preventDefault(); await saveDesignation(desigForm); setMasterModalOpen(false); }} className="flex-column gap-16">
            <div className="form-group">
              <label className="form-label">Designation Title</label>
              <input type="text" className="form-input" required value={desigForm.title} onChange={e => setDesigForm({ ...desigForm, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Hierarchy Level (1 = Low, 5 = Senior)</label>
              <input type="number" min="1" max="10" className="form-input" value={desigForm.level} onChange={e => setDesigForm({ ...desigForm, level: Number(e.target.value) })} />
            </div>
            <button type="submit" className="btn btn-primary">Save Designation</button>
          </form>
        )}

        {masterModalType === 'role' && (
          <form onSubmit={async (e) => { e.preventDefault(); await saveRole(roleForm); setMasterModalOpen(false); }} className="flex-column gap-16">
            <div className="form-group">
              <label className="form-label">Role Name</label>
              <input type="text" className="form-input" required value={roleForm.name} onChange={e => setRoleForm({ ...roleForm, name: e.target.value })} />
            </div>
            
            {/* 11 x 6 Permissions Matrix Grid */}
            <div style={{ overflowX: 'auto' }}>
              <label className="form-label">Permissions Grid (11 Categories &times; 6 Actions)</label>
              <table className="custom-table" style={{ fontSize: '11px' }}>
                <thead>
                  <tr>
                    <th>Category</th>
                    {PERMISSION_TYPES.map(t => <th key={t}>{t}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {PERMISSION_CATEGORIES.map(cat => (
                    <tr key={cat}>
                      <td style={{ fontWeight: '600' }}>{cat}</td>
                      {PERMISSION_TYPES.map(type => {
                        const key = `${cat}_${type}`;
                        const isChecked = !!roleForm.permissions?.[key];
                        return (
                          <td key={type} style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => togglePermission(cat, type)}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <button type="submit" className="btn btn-primary">Save Role Permissions</button>
          </form>
        )}

        {masterModalType === 'skill' && (
          <form onSubmit={async (e) => { e.preventDefault(); await saveSkill(skillForm); setMasterModalOpen(false); }} className="flex-column gap-16">
            <div className="form-group">
              <label className="form-label">Skill Name</label>
              <input type="text" className="form-input" required value={skillForm.name} onChange={e => setSkillForm({ ...skillForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <input type="text" className="form-input" value={skillForm.category} onChange={e => setSkillForm({ ...skillForm, category: e.target.value })} />
            </div>
            <button type="submit" className="btn btn-primary">Save Skill</button>
          </form>
        )}

        {masterModalType === 'shift' && (
          <form onSubmit={async (e) => { e.preventDefault(); await saveShift(shiftForm); setMasterModalOpen(false); }} className="flex-column gap-16">
            <div className="form-group">
              <label className="form-label">Shift Name</label>
              <input type="text" className="form-input" required value={shiftForm.name} onChange={e => setShiftForm({ ...shiftForm, name: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Start Time</label>
                <input type="time" className="form-input" required value={shiftForm.start_time} onChange={e => setShiftForm({ ...shiftForm, start_time: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">End Time</label>
                <input type="time" className="form-input" required value={shiftForm.end_time} onChange={e => setShiftForm({ ...shiftForm, end_time: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Grace Period (Minutes)</label>
              <input type="number" className="form-input" value={shiftForm.grace_period_mins} onChange={e => setShiftForm({ ...shiftForm, grace_period_mins: Number(e.target.value) })} />
            </div>
            <button type="submit" className="btn btn-primary">Save Shift</button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default EmployeesView;
