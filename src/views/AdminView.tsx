import React, { useState } from 'react';
import { useAppStore } from '../store';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';

export const AdminView: React.FC = () => {
  const {
    departments, categories, workflows, statuses, employees,
    saveDepartment, deleteDepartment, saveCategory, deleteCategory,
    saveWorkflow, deleteWorkflow, saveStatus, deleteStatus, saveEmployee
  } = useAppStore();

  const [activeSubTab, setActiveSubTab] = useState<'categories' | 'workflows' | 'departments' | 'statuses' | 'employees'>('categories');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState('');

  // Form states
  const [deptForm, setDeptForm] = useState({ id: '', name: '', code: '', description: '', sequence_order: 1 });
  const [catForm, setCatForm] = useState<{ id: string; name: string; description: string; dynamic_fields_schema: any[] }>({
    id: '', name: '', description: '', dynamic_fields_schema: []
  });
  const [wfForm, setWfForm] = useState<{ id: string; name: string; description: string; steps: any[] }>({
    id: '', name: '', description: '', steps: []
  });
  const [statusForm, setStatusForm] = useState({ id: '', name: '', entity_type: 'order', color_code: '#6b7280', is_terminal: false });
  const [empForm, setEmpForm] = useState({ id: '', name: '', email: '', role: 'employee', department_id: '', status: 'active' });

  // Schema Editor Temp State
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState('text');
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  const addSchemaField = () => {
    if (!newFieldName || !newFieldLabel) return;
    const newField = {
      name: newFieldName.toLowerCase().replace(/\s+/g, '_'),
      label: newFieldLabel,
      type: newFieldType,
      options: newFieldType === 'select' ? newFieldOptions.split(',').map(o => o.trim()) : [],
      required: newFieldRequired
    };
    setCatForm({
      ...catForm,
      dynamic_fields_schema: [...catForm.dynamic_fields_schema, newField]
    });
    setNewFieldName('');
    setNewFieldLabel('');
    setNewFieldOptions('');
    setNewFieldRequired(false);
  };

  const removeSchemaField = (index: number) => {
    const updated = [...catForm.dynamic_fields_schema];
    updated.splice(index, 1);
    setCatForm({ ...catForm, dynamic_fields_schema: updated });
  };

  // Workflow Editor Temp State
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [stepRequiresApproval, setStepRequiresApproval] = useState(false);
  const [stepDuration, setStepDuration] = useState('1');

  const addWorkflowStep = () => {
    const dept = departments.find(d => d.id === selectedDeptId);
    if (!dept) return;
    const newStep = {
      department_id: dept.id,
      department: dept,
      requires_approval: stepRequiresApproval,
      estimated_duration_hours: Number(stepDuration)
    };
    setWfForm({
      ...wfForm,
      steps: [...wfForm.steps, newStep]
    });
    setSelectedDeptId('');
    setStepRequiresApproval(false);
    setStepDuration('1');
  };

  const removeWorkflowStep = (index: number) => {
    const updated = [...wfForm.steps];
    updated.splice(index, 1);
    setWfForm({ ...wfForm, steps: updated });
  };

  // Submit handlers
  const handleDeptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveDepartment(deptForm);
    setModalOpen(false);
  };

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCategory(catForm);
    setModalOpen(false);
  };

  const handleWfSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveWorkflow({ id: wfForm.id, name: wfForm.name, description: wfForm.description }, wfForm.steps);
    setModalOpen(false);
  };

  const handleStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveStatus(statusForm);
    setModalOpen(false);
  };

  const handleEmpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEmployee(empForm);
    setModalOpen(false);
  };

  return (
    <div className="flex-column gap-20">
      <div>
        <h2 style={{ fontFamily: 'var(--font-heading)' }}>Administrative Control Panel</h2>
        <p className="page-subtitle">Configure dynamically loaded schemas, workflows, and roles without modifying code</p>
      </div>

      {/* Configuration Subtabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
        {(['categories', 'workflows', 'departments', 'statuses', 'employees'] as const).map(tab => (
          <button
            key={tab}
            className={`btn ${activeSubTab === tab ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setActiveSubTab(tab)}
          >
            {tab.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Main Configurations Lists */}
      <div className="glass-panel">
        {activeSubTab === 'categories' && (
          <div>
            <div className="flex-between mb-20">
              <h3>Dynamic Category Builder</h3>
              <button className="btn btn-primary btn-sm" onClick={() => {
                setCatForm({ id: '', name: '', description: '', dynamic_fields_schema: [] });
                setModalType('category');
                setModalOpen(true);
              }}>
                <Plus size={16} /> Add Category
              </button>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Category Name</th>
                    <th>Description</th>
                    <th>Specification Fields (Attributes)</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <tr key={cat.id}>
                      <td style={{ fontWeight: '600' }}>{cat.name}</td>
                      <td>{cat.description || 'No description'}</td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {cat.dynamic_fields_schema.map((f: any) => (
                            <span key={f.name} className="badge badge-info" style={{ fontSize: '11px' }}>
                              {f.label} ({f.type})
                            </span>
                          ))}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => {
                          setCatForm({ ...cat, dynamic_fields_schema: [...cat.dynamic_fields_schema] });
                          setModalType('category');
                          setModalOpen(true);
                        }}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(cat.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'workflows' && (
          <div>
            <div className="flex-between mb-20">
              <h3>Workflow Sequencer</h3>
              <button className="btn btn-primary btn-sm" onClick={() => {
                setWfForm({ id: '', name: '', description: '', steps: [] });
                setModalType('workflow');
                setModalOpen(true);
              }}>
                <Plus size={16} /> Add Workflow
              </button>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Workflow Name</th>
                    <th>Description</th>
                    <th>Manufacturing Step Sequence</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workflows.map(wf => (
                    <tr key={wf.id}>
                      <td style={{ fontWeight: '600' }}>{wf.name}</td>
                      <td>{wf.description}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', maxWidth: '350px', paddingBottom: '4px' }}>
                          {wf.workflow_steps?.map((step: any, idx: number) => (
                            <React.Fragment key={step.id}>
                              {idx > 0 && <span style={{ color: 'var(--text-muted)' }}>&rarr;</span>}
                              <span className="badge badge-primary" style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                                <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.7)' }}>Step {step.step_number}</span>
                                <span>{step.departments?.name}</span>
                              </span>
                            </React.Fragment>
                          ))}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => {
                          setWfForm({
                            id: wf.id,
                            name: wf.name,
                            description: wf.description,
                            steps: wf.workflow_steps?.map((s: any) => ({
                              department_id: s.department_id,
                              department: s.departments,
                              requires_approval: s.requires_approval,
                              estimated_duration_hours: s.estimated_duration_hours
                            })) || []
                          });
                          setModalType('workflow');
                          setModalOpen(true);
                        }}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteWorkflow(wf.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'departments' && (
          <div>
            <div className="flex-between mb-20">
              <h3>Departments Configuration</h3>
              <button className="btn btn-primary btn-sm" onClick={() => {
                setDeptForm({ id: '', name: '', code: '', description: '', sequence_order: departments.length + 1 });
                setModalType('department');
                setModalOpen(true);
              }}>
                <Plus size={16} /> Add Department
              </button>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Department Code</th>
                    <th>Department Name</th>
                    <th>Description</th>
                    <th>Sort Order</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map(dept => (
                    <tr key={dept.id}>
                      <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '600' }}>{dept.code}</td>
                      <td>{dept.name}</td>
                      <td>{dept.description || 'No description'}</td>
                      <td>{dept.sequence_order}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => {
                          setDeptForm(dept);
                          setModalType('department');
                          setModalOpen(true);
                        }}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteDepartment(dept.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'statuses' && (
          <div>
            <div className="flex-between mb-20">
              <h3>Dynamic Status Tags</h3>
              <button className="btn btn-primary btn-sm" onClick={() => {
                setStatusForm({ id: '', name: '', entity_type: 'order', color_code: '#6b7280', is_terminal: false });
                setModalType('status');
                setModalOpen(true);
              }}>
                <Plus size={16} /> Add Status
              </button>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Status Name</th>
                    <th>Module / Entity</th>
                    <th>Visual Color Tag</th>
                    <th>Is Terminal State</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {statuses.map(st => (
                    <tr key={st.id}>
                      <td>
                        <span className="badge" style={{ backgroundColor: `${st.color_code}20`, color: st.color_code }}>
                          {st.name}
                        </span>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{st.entity_type}</td>
                      <td style={{ fontFamily: 'var(--font-mono)' }}>{st.color_code}</td>
                      <td>{st.is_terminal ? 'Yes (Completes Order)' : 'No'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" style={{ marginRight: '6px' }} onClick={() => {
                          setStatusForm(st);
                          setModalType('status');
                          setModalOpen(true);
                        }}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => deleteStatus(st.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSubTab === 'employees' && (
          <div>
            <div className="flex-between mb-20">
              <h3>Employee Registry</h3>
              <button className="btn btn-primary btn-sm" onClick={() => {
                setEmpForm({ id: '', name: '', email: '', role: 'employee', department_id: '', status: 'active' });
                setModalType('employee');
                setModalOpen(true);
              }}>
                <Plus size={16} /> Add Employee
              </button>
            </div>
            <div className="table-container">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email Address</th>
                    <th>Assigned Department</th>
                    <th>Access Role</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(emp => (
                    <tr key={emp.id}>
                      <td style={{ fontWeight: '600' }}>{emp.name}</td>
                      <td>{emp.email}</td>
                      <td>{emp.departments?.name || 'Float / All'}</td>
                      <td style={{ textTransform: 'capitalize' }}>{emp.role}</td>
                      <td>
                        <span className={`badge ${emp.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                          {emp.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => {
                          setEmpForm({ ...emp, department_id: emp.department_id || '' });
                          setModalType('employee');
                          setModalOpen(true);
                        }}>Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* DYNAMIC MODALS FOR SETUP EDITORS */}
      
      {/* Category Editor Modal */}
      <Modal isOpen={modalOpen && modalType === 'category'} onClose={() => setModalOpen(false)} title={`${catForm.id ? 'Edit' : 'Create'} Category Schema`}>
        <form onSubmit={handleCatSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Category Name</label>
            <input type="text" className="form-input" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <h4 className="mb-20">Specifications Schema Builder</h4>
            
            {/* Added Fields */}
            <div className="flex-column gap-10 mb-20">
              {catForm.dynamic_fields_schema.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No custom attributes specified. General defaults will apply.</div>
              ) : (
                catForm.dynamic_fields_schema.map((f, idx) => (
                  <div key={f.name} className="sequence-item">
                    <div>
                      <strong>{f.label}</strong> <span style={{ color: 'var(--text-muted)' }}>({f.type})</span>
                      {f.required && <span style={{ color: 'var(--color-danger)', marginLeft: '4px' }}>*Required</span>}
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeSchemaField(idx)}>
                      <Trash2 size={14} style={{ color: 'var(--color-danger)' }} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Field Creator Subform */}
            <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px' }} className="flex-column gap-10">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Attribute Key (DB Name)</label>
                  <input type="text" className="form-input" placeholder="e.g. ring_size" value={newFieldName} onChange={(e) => setNewFieldName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Display Label</label>
                  <input type="text" className="form-input" placeholder="e.g. Ring Size (US)" value={newFieldLabel} onChange={(e) => setNewFieldLabel(e.target.value)} />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Data Type</label>
                  <select className="form-select" value={newFieldType} onChange={(e) => setNewFieldType(e.target.value)}>
                    <option value="text">Short Text</option>
                    <option value="number">Numeric</option>
                    <option value="select">Dropdown Options</option>
                  </select>
                </div>
                {newFieldType === 'select' && (
                  <div className="form-group">
                    <label className="form-label">Comma Separated Options</label>
                    <input type="text" className="form-input" placeholder="Brass, Copper, Gold" value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)} />
                  </div>
                )}
              </div>
              <div className="form-group flex-row" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input type="checkbox" id="field-req" checked={newFieldRequired} onChange={(e) => setNewFieldRequired(e.target.checked)} />
                <label htmlFor="field-req" className="form-label">Force Field Requirement (Mandatory)</label>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addSchemaField}>Add Attribute Field</button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary mt-20">Save Category Schema</button>
        </form>
      </Modal>

      {/* Workflow Sequencer Modal */}
      <Modal isOpen={modalOpen && modalType === 'workflow'} onClose={() => setModalOpen(false)} title={`${wfForm.id ? 'Edit' : 'Create'} Manufacturing Workflow`}>
        <form onSubmit={handleWfSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Workflow Process Name</label>
            <input type="text" className="form-input" required value={wfForm.name} onChange={(e) => setWfForm({ ...wfForm, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={wfForm.description} onChange={(e) => setWfForm({ ...wfForm, description: e.target.value })} />
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
            <h4 className="mb-20">Ordered Production Sequence</h4>

            {/* Steps List */}
            <div className="workflow-sequencer-list">
              {wfForm.steps.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>No production steps defined. Add a department step below.</div>
              ) : (
                wfForm.steps.map((step, idx) => (
                  <div key={idx} className="sequence-item">
                    <div className="sequence-left">
                      <div className="sequence-number">{idx + 1}</div>
                      <div>
                        <strong>{step.department?.name || departments.find(d=>d.id === step.department_id)?.name}</strong>
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          Estimated Duration: {step.estimated_duration_hours}h 
                          {step.requires_approval && ' | Requires Supervisor Approval'}
                        </div>
                      </div>
                    </div>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => removeWorkflowStep(idx)}>
                      <Trash2 size={14} style={{ color: 'var(--color-danger)' }} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Step Allocator */}
            <div style={{ backgroundColor: 'var(--bg-tertiary)', padding: '16px', borderRadius: '8px', marginTop: '16px' }} className="flex-column gap-10">
              <div className="form-group">
                <label className="form-label">Next Department in Sequence</label>
                <select className="form-select" value={selectedDeptId} onChange={(e) => setSelectedDeptId(e.target.value)}>
                  <option value="">-- Choose Department --</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Est. Duration (Hours)</label>
                  <input type="number" min="0.5" step="0.5" className="form-input" value={stepDuration} onChange={(e) => setStepDuration(e.target.value)} />
                </div>
                <div className="form-group flex-row" style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '30px' }}>
                  <input type="checkbox" id="step-req-app" checked={stepRequiresApproval} onChange={(e) => setStepRequiresApproval(e.target.checked)} />
                  <label htmlFor="step-req-app" className="form-label">Gate Step (Needs supervisor approval to proceed)</label>
                </div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addWorkflowStep}>Append Sequence Step</button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary mt-20">Save Workflow Sequence</button>
        </form>
      </Modal>

      {/* Department Config Modal */}
      <Modal isOpen={modalOpen && modalType === 'department'} onClose={() => setModalOpen(false)} title={`${deptForm.id ? 'Edit' : 'Create'} Department`}>
        <form onSubmit={handleDeptSubmit} className="flex-column gap-20">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Department Name</label>
              <input type="text" className="form-input" required value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label">Code Identifier</label>
              <input type="text" className="form-input" required placeholder="e.g. QC" value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-input" value={deptForm.description} onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Sequence Sorting Weight</label>
            <input type="number" className="form-input" value={deptForm.sequence_order} onChange={(e) => setDeptForm({ ...deptForm, sequence_order: Number(e.target.value) })} />
          </div>
          <button type="submit" className="btn btn-primary">Save Department</button>
        </form>
      </Modal>

      {/* Status Modal */}
      <Modal isOpen={modalOpen && modalType === 'status'} onClose={() => setModalOpen(false)} title={`${statusForm.id ? 'Edit' : 'Create'} Status Code`}>
        <form onSubmit={handleStatusSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Status Tag Name</label>
            <input type="text" className="form-input" required placeholder="e.g. Approved" value={statusForm.name} onChange={(e) => setStatusForm({ ...statusForm, name: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Target Module</label>
              <select className="form-select" value={statusForm.entity_type} onChange={(e) => setStatusForm({ ...statusForm, entity_type: e.target.value })}>
                <option value="order">Order Tracker</option>
                <option value="production">Production Jobs</option>
                <option value="purchase">Inventory/Purchase Orders</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">HEX Color Code</label>
              <input type="color" className="form-input" style={{ height: '40px', padding: '2px' }} value={statusForm.color_code} onChange={(e) => setStatusForm({ ...statusForm, color_code: e.target.value })} />
            </div>
          </div>
          <div className="form-group flex-row" style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input type="checkbox" id="st-terminal" checked={statusForm.is_terminal} onChange={(e) => setStatusForm({ ...statusForm, is_terminal: e.target.checked })} />
            <label htmlFor="st-terminal" className="form-label">Terminal state (Flags order as completed and stops tracking)</label>
          </div>
          <button type="submit" className="btn btn-primary">Save Status Node</button>
        </form>
      </Modal>

      {/* Employee Modal */}
      <Modal isOpen={modalOpen && modalType === 'employee'} onClose={() => setModalOpen(false)} title={`${empForm.id ? 'Edit' : 'Create'} Staff Record`}>
        <form onSubmit={handleEmpSubmit} className="flex-column gap-20">
          <div className="form-group">
            <label className="form-label">Employee Name</label>
            <input type="text" className="form-input" required value={empForm.name} onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input type="email" className="form-input" required value={empForm.email} onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Authorized Role</label>
              <select className="form-select" value={empForm.role} onChange={(e) => setEmpForm({ ...empForm, role: e.target.value })}>
                <option value="employee">Worker / Floor Employee</option>
                <option value="supervisor">Department Supervisor</option>
                <option value="admin">System Administrator</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Department Base</label>
              <select className="form-select" value={empForm.department_id} onChange={(e) => setEmpForm({ ...empForm, department_id: e.target.value })}>
                <option value="">-- Float (All Departments) --</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Activity Status</label>
            <select className="form-select" value={empForm.status} onChange={(e) => setEmpForm({ ...empForm, status: e.target.value })}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <button type="submit" className="btn btn-primary">Save Employee Record</button>
        </form>
      </Modal>
    </div>
  );
};
export default AdminView;
