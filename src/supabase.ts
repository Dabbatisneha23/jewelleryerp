import { createClient } from '@supabase/supabase-js';

// Credentials configuration keys for LocalStorage override
const STORAGE_KEYS = {
  URL: 'erp_supabase_url',
  KEY: 'erp_supabase_key',
  USE_REAL: 'erp_use_supabase'
};

// Retrieve credentials
export const getSupabaseConfig = () => {
  const url = localStorage.getItem(STORAGE_KEYS.URL) || import.meta.env.VITE_SUPABASE_URL || '';
  const key = localStorage.getItem(STORAGE_KEYS.KEY) || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  const useReal = localStorage.getItem(STORAGE_KEYS.USE_REAL) === 'true';
  return { url, key, useReal: useReal && !!url && !!key };
};

export const saveSupabaseConfig = (url: string, key: string, useReal: boolean) => {
  localStorage.setItem(STORAGE_KEYS.URL, url);
  localStorage.setItem(STORAGE_KEYS.KEY, key);
  localStorage.setItem(STORAGE_KEYS.USE_REAL, String(useReal));
  window.location.reload(); // Reload to re-initialize client
};

const config = getSupabaseConfig();
export const supabase = config.useReal ? createClient(config.url, config.key) : null;

// ===========================================================================
// LOCAL DATABASE FALLBACK - PRE-POPULATED SANDBOX DATA
// ===========================================================================

const DEFAULT_DEPARTMENTS = [
  { id: 'd1111111-1111-1111-1111-111111111111', name: 'Designing', code: 'DESIGN', description: 'CAD designs & pattern approval', sequence_order: 1 },
  { id: 'd2222222-2222-2222-2222-222222222222', name: 'Material Allocation', code: 'ALLOC', description: 'Raw component distribution', sequence_order: 2 },
  { id: 'd3333333-3333-3333-3333-333333333333', name: 'Stone Setting', code: 'STONE', description: 'Embedding stones and crystals', sequence_order: 3 },
  { id: 'd4444444-4444-4444-4444-444444444444', name: 'Threading', code: 'THREAD', description: 'Bead and pearl threading and alignment', sequence_order: 4 },
  { id: 'd5555555-5555-5555-5555-555555555555', name: 'Polishing', code: 'POLISH', description: 'Smoothing base metal to high gloss', sequence_order: 5 },
  { id: 'd6666666-6666-6666-6666-666666666666', name: 'Plating & Gilding', code: 'PLATE', description: '1 Gram gold plating chemical coating', sequence_order: 6 },
  { id: 'd7777777-7777-7777-7777-777777777777', name: 'Quality Control', code: 'QC', description: 'Defect checks and specifications audit', sequence_order: 7 },
  { id: 'd8888888-8888-8888-8888-888888888888', name: 'Packing & Boxing', code: 'PACK', description: 'Final packing and labelling', sequence_order: 8 },
  { id: 'd9999999-9999-9999-9999-999999999999', name: 'Dispatch', code: 'DISPATCH', description: 'Courier handover and tracking input', sequence_order: 9 }
];

const DEFAULT_CATEGORIES = [
  { 
    id: 'c1111111-1111-1111-1111-111111111111', 
    name: '1 Gram Gold Ring', 
    description: 'Gold plated base rings with optional CZ stone embellishments',
    dynamic_fields_schema: [
      { name: 'ring_size', label: 'Ring Size (US)', type: 'number', required: true },
      { name: 'base_metal', label: 'Base Metal', type: 'select', options: ['Brass', 'Copper'], required: true },
      { name: 'stone_carats', label: 'Stone Carats', type: 'number', required: false }
    ]
  },
  {
    id: 'c2222222-2222-2222-2222-222222222222',
    name: 'Pearl Necklace',
    description: 'Hand-threaded freshwater pearl necklaces with dynamic threading pattern',
    dynamic_fields_schema: [
      { name: 'necklace_length_inch', label: 'Length (Inches)', type: 'number', required: true },
      { name: 'pearl_grade', label: 'Pearl Grade', type: 'select', options: ['AAA', 'AA', 'A'], required: true },
      { name: 'thread_color', label: 'Thread Color', type: 'text', required: true }
    ]
  },
  {
    id: 'c-3',
    name: 'Gold Plated Bangle',
    description: 'Premium imitation design bangles',
    dynamic_fields_schema: [
      { name: 'bangle_size', label: 'Bangle Size (Diameter)', type: 'select', options: ['2-4', '2-6', '2-8', '2-10'], required: true },
      { name: 'gold_gild_thickness', label: 'Plating Thickness (Micron)', type: 'number', required: true }
    ]
  }
];

const DEFAULT_WORKFLOWS = [
  { id: 'f1111111-1111-1111-1111-111111111111', name: 'Standard Gold Ring Process', description: 'Complete pipeline for gold plated rings', is_active: true },
  { id: 'f2222222-2222-2222-2222-222222222222', name: 'Pearl Necklaces Threading Process', description: 'Pipeline for threaded pearl necklaces', is_active: true }
];

const DEFAULT_WORKFLOW_STEPS = [
  // Ring Process Workflow Steps
  { id: 'ws-1', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd1111111-1111-1111-1111-111111111111', step_number: 1, requires_approval: true, estimated_duration_hours: 2 },
  { id: 'ws-2', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd2222222-2222-2222-2222-222222222222', step_number: 2, requires_approval: false, estimated_duration_hours: 1 },
  { id: 'ws-3', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd3333333-3333-3333-3333-333333333333', step_number: 3, requires_approval: false, estimated_duration_hours: 4 },
  { id: 'ws-4', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd5555555-5555-5555-5555-555555555555', step_number: 4, requires_approval: false, estimated_duration_hours: 2 },
  { id: 'ws-5', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd6666666-6666-6666-6666-666666666666', step_number: 5, requires_approval: false, estimated_duration_hours: 3 },
  { id: 'ws-6', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd7777777-7777-7777-7777-777777777777', step_number: 6, requires_approval: true, estimated_duration_hours: 1 },
  { id: 'ws-7', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd8888888-8888-8888-8888-888888888888', step_number: 7, requires_approval: false, estimated_duration_hours: 1 },
  { id: 'ws-8', workflow_id: 'f1111111-1111-1111-1111-111111111111', department_id: 'd9999999-9999-9999-9999-999999999999', step_number: 8, requires_approval: true, estimated_duration_hours: 1 },

  // Pearl Necklace Workflow Steps
  { id: 'ws-10', workflow_id: 'f2222222-2222-2222-2222-222222222222', department_id: 'd1111111-1111-1111-1111-111111111111', step_number: 1, requires_approval: false, estimated_duration_hours: 1 },
  { id: 'ws-11', workflow_id: 'f2222222-2222-2222-2222-222222222222', department_id: 'd2222222-2222-2222-2222-222222222222', step_number: 2, requires_approval: false, estimated_duration_hours: 1 },
  { id: 'ws-12', workflow_id: 'f2222222-2222-2222-2222-222222222222', department_id: 'd4444444-4444-4444-4444-444444444444', step_number: 3, requires_approval: false, estimated_duration_hours: 5 },
  { id: 'ws-13', workflow_id: 'f2222222-2222-2222-2222-222222222222', department_id: 'd7777777-7777-7777-7777-777777777777', step_number: 4, requires_approval: false, estimated_duration_hours: 1 },
  { id: 'ws-14', workflow_id: 'f2222222-2222-2222-2222-222222222222', department_id: 'd8888888-8888-8888-8888-888888888888', step_number: 5, requires_approval: false, estimated_duration_hours: 1 },
  { id: 'ws-15', workflow_id: 'f2222222-2222-2222-2222-222222222222', department_id: 'd9999999-9999-9999-9999-999999999999', step_number: 6, requires_approval: true, estimated_duration_hours: 1 }
];

const DEFAULT_STATUSES = [
  { id: 's-1', name: 'Draft', entity_type: 'order', color_code: '#6b7280', is_terminal: false },
  { id: 's-2', name: 'In Production', entity_type: 'order', color_code: '#6366f1', is_terminal: false },
  { id: 's-3', name: 'Delivered', entity_type: 'order', color_code: '#10b981', is_terminal: true },
  { id: 's-4', name: 'Cancelled', entity_type: 'order', color_code: '#ef4444', is_terminal: true },
  { id: 's-5', name: 'On Hold', entity_type: 'order', color_code: '#f59e0b', is_terminal: false }
];

const DEFAULT_DESIGNATIONS = [
  { id: 'desig-1', title: 'Executive', description: 'Administrative and operational management', level: 5 },
  { id: 'desig-2', title: 'Manager', description: 'Department operations manager', level: 4 },
  { id: 'desig-3', title: 'Team Leader', description: 'Floor supervisor and line leader', level: 3 },
  { id: 'desig-4', title: 'Senior Operator', description: 'Master craftsman & senior worker', level: 2 },
  { id: 'desig-5', title: 'Operator', description: 'Production line technician', level: 1 }
];

const DEFAULT_ROLES = [
  { id: 'role-1', name: 'Super Admin', is_custom: false, description: 'Full root access to all system functions' },
  { id: 'role-2', name: 'Factory Admin', is_custom: false, description: 'Factory management and line oversight' },
  { id: 'role-3', name: 'Production Manager', is_custom: false, description: 'Workflow allocation & department supervisor' },
  { id: 'role-4', name: 'HR', is_custom: false, description: 'Employee onboarding, attendance & payroll' },
  { id: 'role-5', name: 'Inventory Manager', is_custom: false, description: 'Raw material procurement and stock ledger' },
  { id: 'role-6', name: 'QC Manager', is_custom: false, description: 'Quality inspection & defect log clearance' },
  { id: 'role-7', name: 'CAD Designer', is_custom: false, description: 'Design templates & 3D pattern builder' },
  { id: 'role-8', name: 'Casting Operator', is_custom: false, description: 'Metal casting & base preparation technician' },
  { id: 'role-9', name: 'Stone Setter', is_custom: false, description: 'Precision stone embedding specialist' },
  { id: 'role-10', name: 'Polishing Worker', is_custom: false, description: 'Surface finishing and buffing technician' },
  { id: 'role-11', name: 'Packing Staff', is_custom: false, description: 'Packaging and shipping label preparer' },
  { id: 'role-12', name: 'Accountant', is_custom: false, description: 'Financial ledger & salary disbursement' }
];

const DEFAULT_SKILLS = [
  { id: 'sk-1', name: 'CAD Design', category: 'Designing' },
  { id: 'sk-2', name: 'CAM', category: 'Designing' },
  { id: 'sk-3', name: 'Wax Printing', category: 'Casting' },
  { id: 'sk-4', name: 'Rubber Mould', category: 'Casting' },
  { id: 'sk-5', name: 'Casting', category: 'Casting' },
  { id: 'sk-6', name: 'Filing', category: 'Assembly' },
  { id: 'sk-7', name: 'Laser Welding', category: 'Assembly' },
  { id: 'sk-8', name: 'Stone Setting', category: 'Embellishment' },
  { id: 'sk-9', name: 'Polishing', category: 'Finishing' },
  { id: 'sk-10', name: 'Rhodium', category: 'Plating' },
  { id: 'sk-11', name: 'Hallmark', category: 'Compliance' },
  { id: 'sk-12', name: 'Quality Control', category: 'QA' },
  { id: 'sk-13', name: 'Packing', category: 'Logistics' },
  { id: 'sk-14', name: 'Dispatch', category: 'Logistics' }
];

const DEFAULT_SHIFTS = [
  { id: 'sh-1', name: 'Morning', start_time: '08:00', end_time: '16:30', grace_period_mins: 15, description: 'Day shift' },
  { id: 'sh-2', name: 'Afternoon', start_time: '16:00', end_time: '00:30', grace_period_mins: 15, description: 'Evening shift' },
  { id: 'sh-3', name: 'Night', start_time: '00:00', end_time: '08:30', grace_period_mins: 15, description: 'Overnight shift' }
];

const DEFAULT_EMPLOYEES = [
  {
    id: 'e-0',
    employee_id_code: 'EMP-1000',
    name: 'Jewel Admin',
    gender: 'Male',
    dob: '1985-01-01',
    mobile: '+91 9999999999',
    email: 'jewelleryerp@gmail.com',
    blood_group: 'A+',
    address: 'HQ Office, Mumbai',
    emergency_contact: '+91 9999999998',
    department_id: '',
    designation_id: 'desig-1',
    reporting_manager_id: '',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2020-01-01',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'admin',
    role: 'Super Admin',
    salary_type: 'Monthly',
    basic_salary: 150000,
    overtime_rate: 500,
    allowances: 20000,
    bank_name: 'HDFC Bank',
    account_number: '50100000000000',
    ifsc_code: 'HDFC0000001',
    upi_id: 'admin@hdfc',
    skills: ['Management', 'Administration'],
    profile_photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-1',
    employee_id_code: 'EMP-1001',
    name: 'Rajesh Kumar',
    gender: 'Male',
    dob: '1988-05-14',
    mobile: '+91 9823011223',
    email: 'rajesh@jewellery.com',
    blood_group: 'O+',
    address: 'Bandra East, Mumbai',
    emergency_contact: '+91 9823099887 (Wife)',
    department_id: 'd1111111-1111-1111-1111-111111111111',
    designation_id: 'desig-1',
    reporting_manager_id: '',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2021-03-01',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'rajesh.hr',
    role: 'HR',
    salary_type: 'Monthly',
    basic_salary: 75000,
    overtime_rate: 350,
    allowances: 8000,
    bank_name: 'HDFC Bank',
    account_number: '50100293847192',
    ifsc_code: 'HDFC0000128',
    upi_id: 'rajesh@hdfc',
    skills: ['CAD Design', 'CAM', 'Quality Control'],
    profile_photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-2',
    employee_id_code: 'EMP-1002',
    name: 'Sanjay Sharma',
    gender: 'Male',
    dob: '1992-08-20',
    mobile: '+91 9819022334',
    email: 'sanjay@jewellery.com',
    blood_group: 'B+',
    address: 'Andheri West, Mumbai',
    emergency_contact: '+91 9819088776 (Father)',
    department_id: 'd7777777-7777-7777-7777-777777777777',
    designation_id: 'desig-3',
    reporting_manager_id: 'e-1',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2022-06-15',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'sanjay.qc',
    role: 'QC Manager',
    salary_type: 'Monthly',
    basic_salary: 48000,
    overtime_rate: 250,
    allowances: 5000,
    bank_name: 'ICICI Bank',
    account_number: '001205093821',
    ifsc_code: 'ICIC0000012',
    upi_id: 'sanjay@icici',
    skills: ['Quality Control', 'Hallmark', 'Filing'],
    profile_photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-3',
    employee_id_code: 'EMP-1003',
    name: 'Ramesh Singh',
    gender: 'Male',
    dob: '1995-11-10',
    mobile: '+91 9769033445',
    email: 'ramesh@jewellery.com',
    blood_group: 'A+',
    address: 'Goregaon East, Mumbai',
    emergency_contact: '+91 9769077665 (Brother)',
    department_id: 'd3333333-3333-3333-3333-333333333333',
    designation_id: 'desig-4',
    reporting_manager_id: 'e-2',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2023-01-10',
    employment_type: 'Permanent',
    shift_id: 'sh-2',
    status: 'active',
    username: 'ramesh.stone',
    role: 'Stone Setter',
    salary_type: 'Piece Rate',
    basic_salary: 35000,
    overtime_rate: 200,
    allowances: 3000,
    bank_name: 'State Bank of India',
    account_number: '30948271029',
    ifsc_code: 'SBIN0001234',
    upi_id: 'ramesh@sbi',
    skills: ['Stone Setting', 'Filing', 'Laser Welding'],
    profile_photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-4',
    employee_id_code: 'EMP-1004',
    name: 'Amit Patel',
    gender: 'Male',
    dob: '1990-04-12',
    mobile: '+91 9820011224',
    email: 'amit@jewellery.com',
    blood_group: 'O-',
    address: 'Mulund East, Mumbai',
    emergency_contact: '+91 9820099881 (Father)',
    department_id: 'd2222222-2222-2222-2222-222222222222',
    designation_id: 'desig-4',
    reporting_manager_id: 'e-1',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2022-02-15',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'amit.alloc',
    role: 'Material Controller',
    salary_type: 'Monthly',
    basic_salary: 40000,
    overtime_rate: 220,
    allowances: 4000,
    bank_name: 'Axis Bank',
    account_number: '91802003928102',
    ifsc_code: 'UTIB0000021',
    upi_id: 'amit@axis',
    skills: ['Material Allocation', 'Inventory Control', 'Auditing'],
    profile_photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-5',
    employee_id_code: 'EMP-1005',
    name: 'Sunita Rao',
    gender: 'Female',
    dob: '1994-09-05',
    mobile: '+91 9892011225',
    email: 'sunita@jewellery.com',
    blood_group: 'A-',
    address: 'Thane, Mumbai',
    emergency_contact: '+91 9892099882 (Mother)',
    department_id: 'd4444444-4444-4444-4444-444444444444',
    designation_id: 'desig-5',
    reporting_manager_id: 'e-3',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2023-04-10',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'sunita.thread',
    role: 'Threading Artisan',
    salary_type: 'Piece Rate',
    basic_salary: 28000,
    overtime_rate: 180,
    allowances: 2000,
    bank_name: 'Yes Bank',
    account_number: '002394827102',
    ifsc_code: 'YESB0000045',
    upi_id: 'sunita@yes',
    skills: ['Threading & Stringing', 'Knotting', 'Pearl Selection'],
    profile_photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-6',
    employee_id_code: 'EMP-1006',
    name: 'Vijay Shinde',
    gender: 'Male',
    dob: '1991-02-18',
    mobile: '+91 9773011226',
    email: 'vijay@jewellery.com',
    blood_group: 'AB+',
    address: 'Kalyan, Mumbai',
    emergency_contact: '+91 9773099883 (Brother)',
    department_id: 'd5555555-5555-5555-5555-555555555555',
    designation_id: 'desig-4',
    reporting_manager_id: 'e-3',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2022-07-20',
    employment_type: 'Permanent',
    shift_id: 'sh-2',
    status: 'active',
    username: 'vijay.polish',
    role: 'Master Polisher',
    salary_type: 'Monthly',
    basic_salary: 38000,
    overtime_rate: 200,
    allowances: 3500,
    bank_name: 'Bank of Baroda',
    account_number: '120938472910',
    ifsc_code: 'BARB0COLABA',
    upi_id: 'vijay@barb',
    skills: ['Polishing', 'Buffing', 'High-Gloss Finishing'],
    profile_photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-7',
    employee_id_code: 'EMP-1007',
    name: 'Vikram Salvi',
    gender: 'Male',
    dob: '1987-12-30',
    mobile: '+91 9811011227',
    email: 'vikram@jewellery.com',
    blood_group: 'O+',
    address: 'Dadar, Mumbai',
    emergency_contact: '+91 9811099884 (Wife)',
    department_id: 'd6666666-6666-6666-6666-666666666666',
    designation_id: 'desig-4',
    reporting_manager_id: 'e-1',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2020-09-01',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'vikram.plate',
    role: 'Plating Specialist',
    salary_type: 'Monthly',
    basic_salary: 42000,
    overtime_rate: 240,
    allowances: 4500,
    bank_name: 'Kotak Mahindra Bank',
    account_number: '908273910293',
    ifsc_code: 'KKBK0000672',
    upi_id: 'vikram@kotak',
    skills: ['Plating & Gilding', 'Lacquer Coating', 'Gold Plating'],
    profile_photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-8',
    employee_id_code: 'EMP-1008',
    name: 'Karan Johar',
    gender: 'Male',
    dob: '1993-06-25',
    mobile: '+91 9867011228',
    email: 'karan@jewellery.com',
    blood_group: 'B-',
    address: 'Chembur, Mumbai',
    emergency_contact: '+91 9867099885 (Mother)',
    department_id: 'd8888888-8888-8888-8888-888888888888',
    designation_id: 'desig-5',
    reporting_manager_id: 'e-2',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2023-08-15',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'karan.pack',
    role: 'Packing Executive',
    salary_type: 'Monthly',
    basic_salary: 30000,
    overtime_rate: 190,
    allowances: 2500,
    bank_name: 'Union Bank of India',
    account_number: '50938472910',
    ifsc_code: 'UBIN0530948',
    upi_id: 'karan@union',
    skills: ['Packing & Boxing', 'Labeling', 'Barcoding'],
    profile_photo: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-9',
    employee_id_code: 'EMP-1009',
    name: 'Rahul Verma',
    gender: 'Male',
    dob: '1989-10-15',
    mobile: '+91 9819011229',
    email: 'rahul@jewellery.com',
    blood_group: 'A-',
    address: 'Vashi, Navi Mumbai',
    emergency_contact: '+91 9819099886 (Wife)',
    department_id: 'd9999999-9999-9999-9999-999999999999',
    designation_id: 'desig-5',
    reporting_manager_id: 'e-2',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2021-11-20',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'rahul.disp',
    role: 'Dispatch Coordinator',
    salary_type: 'Monthly',
    basic_salary: 32000,
    overtime_rate: 200,
    allowances: 2800,
    bank_name: 'Punjab National Bank',
    account_number: '093820193827',
    ifsc_code: 'PUNB0120300',
    upi_id: 'rahul@pnb',
    skills: ['Dispatch Logistics', 'Shipping Integration', 'Inventory Tracking'],
    profile_photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=200'
  },
  {
    id: 'e-10',
    employee_id_code: 'EMP-1010',
    name: 'Shiva Prasad',
    gender: 'Male',
    dob: '1992-05-20',
    mobile: '+91 9820033445',
    email: 'shiva@jewellery.com',
    blood_group: 'AB-',
    address: 'Thane West, Mumbai',
    emergency_contact: '+91 9820099887 (Mother)',
    department_id: 'd4444444-4444-4444-4444-444444444444',
    designation_id: 'desig-3',
    reporting_manager_id: 'e-1',
    factory_branch: 'Main Mumbai Unit',
    joining_date: '2023-01-15',
    employment_type: 'Permanent',
    shift_id: 'sh-1',
    status: 'active',
    username: 'shiva',
    role: 'Operator',
    salary_type: 'Monthly',
    basic_salary: 28000,
    overtime_rate: 180,
    allowances: 2000,
    bank_name: 'HDFC Bank',
    account_number: '50100293810293',
    ifsc_code: 'HDFC0000102',
    upi_id: 'shiva@hdfc',
    skills: ['Stone Setting', 'Diamond Pronging', 'Prong Repair'],
    profile_photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200'
  }
];

const DEFAULT_ACTIVITY_LOGS = [
  { id: 'act-1', employee_id: 'e-1', action_type: 'Employee Created', details: 'Profile initialized by System Administrator', performed_by: 'Super Admin', created_at: '2026-07-20T09:00:00Z' },
  { id: 'act-2', employee_id: 'e-2', action_type: 'Role Assigned', details: 'Assigned to QC Manager role', performed_by: 'Rajesh Kumar', created_at: '2026-07-20T10:30:00Z' },
  { id: 'act-3', employee_id: 'e-3', action_type: 'Shift Updated', details: 'Shift changed to Afternoon Shift', performed_by: 'Sanjay Sharma', created_at: '2026-07-21T08:15:00Z' }
];

const DEFAULT_CUSTOMERS = [
  { id: 'cust-1', name: 'Orra Jewellery Retail', email: 'orders@orra.com', phone: '+91 9876543210', address: 'Bandra West, Mumbai', design_preferences: 'High thickness plating, 2.4 micron' },
  { id: 'cust-2', name: 'Malabar Gold & Diamonds', email: 'b2b@malabar.com', phone: '+91 8765432109', address: 'Kozhikode, Kerala', design_preferences: 'Freshwater AAA grade pearls only' }
];

const DEFAULT_SUPPLIERS = [
  { id: 'sup-1', name: 'Arihant Metal Casting', contact_person: 'Vipul Shah', email: 'arihant@casting.com', phone: '+91 7654321098', address: 'Zaveri Bazaar, Mumbai', material_categories: ['Metal', 'Findings'] },
  { id: 'sup-2', name: 'Paras Gems & Pearls', contact_person: 'Paras Mehta', email: 'paras@gems.com', phone: '+91 6543210987', address: 'Johari Bazar, Jaipur', material_categories: ['Stone', 'Accessory'] }
];

const DEFAULT_PRODUCTS = [
  {
    id: 'e1111111-1111-1111-1111-111111111111',
    sku: 'RNG-GLD-001',
    name: 'Royal CZ Diamond Ring',
    category_id: 'c1111111-1111-1111-1111-111111111111',
    workflow_id: 'f1111111-1111-1111-1111-111111111111',
    description: 'Elegant brass base ring plated with 1 Gram gold, studded with fine CZ diamonds.',
    design_image_url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=400',
    cad_file_url: 'royal_cz_ring_rev2.cad',
    specifications: { ring_size: 7, base_metal: 'Brass', stone_carats: 0.75 },
    bom: [
      { material_id: 'm-1', quantity: 1 },
      { material_id: 'm-3', quantity: 16 },
      { material_id: 'm-2', quantity: 0.7 }
    ],
    labour_cost: 80
  },
  {
    id: 'e2222222-2222-2222-2222-222222222222',
    sku: 'NKL-PRL-002',
    name: 'Classic White Pearl Choker',
    category_id: 'c2222222-2222-2222-2222-222222222222',
    workflow_id: 'f2222222-2222-2222-2222-222222222222',
    description: 'AAA Freshwater pearl necklace hand-threaded with strong silk cord.',
    design_image_url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=400',
    cad_file_url: 'pearl_choker.cad',
    specifications: { necklace_length_inch: 16, pearl_grade: 'AAA', thread_color: 'Silk White' },
    bom: [
      { material_id: 'm-4', quantity: 30 },
      { material_id: 'm-5', quantity: 0.05 }
    ],
    labour_cost: 120
  }
];

const DEFAULT_MATERIALS = [
  { id: 'm-1', sku: 'MAT-BRS-BASE', name: 'Brass Alloy Ring Base', category: 'Metal', stock_quantity: 450, reorder_level: 50, unit: 'pieces', unit_cost: 25 },
  { id: 'm-2', sku: 'MAT-GLD-CHEM', name: '1 Gram Gold Plating Compound', category: 'Metal', stock_quantity: 12.500, reorder_level: 2.000, unit: 'grams', unit_cost: 350 },
  { id: 'm-3', sku: 'MAT-CZ-STONE', name: 'CZ Stones 1.5mm', category: 'Stone', stock_quantity: 5000, reorder_level: 500, unit: 'pieces', unit_cost: 3 },
  { id: 'm-4', sku: 'MAT-PRL-AAA', name: 'Freshwater Pearls 6mm', category: 'Stone', stock_quantity: 1200, reorder_level: 200, unit: 'pieces', unit_cost: 15 },
  { id: 'm-5', sku: 'MAT-SILK-WHT', name: 'White Silk Thread Roll', category: 'Accessory', stock_quantity: 15, reorder_level: 3, unit: 'packs', unit_cost: 50 }
];

const DEFAULT_ATTENDANCE = [
  { id: 'att-1', employee_id: 'e-1', date: '2026-07-28', clock_in: '08:05:12', clock_out: '16:32:45', status: 'Present', working_hours: 8.45 },
  { id: 'att-2', employee_id: 'e-2', date: '2026-07-28', clock_in: '08:22:15', clock_out: '16:30:10', status: 'Late', working_hours: 8.13 },
  { id: 'att-3', employee_id: 'e-3', date: '2026-07-28', clock_in: '08:02:40', clock_out: '16:31:05', status: 'Present', working_hours: 8.47 }
];

const DEFAULT_ORDERS = [
  { id: 'o-101', order_number: 'ORD-2026-001', customer_id: 'cust-1', order_date: '2026-07-15', target_delivery_date: '2026-08-05', status_id: 's-2', total_amount: 15000, notes: 'Deliver with high polishing finish.' },
  { id: 'o-102', order_number: 'ORD-2026-002', customer_id: 'cust-2', order_date: '2026-07-18', target_delivery_date: '2026-07-30', status_id: 's-2', total_amount: 32000, notes: 'Special AAA Grade pearls requested.' }
];

const DEFAULT_ORDER_ITEMS = [
  { id: 'oi-1', order_id: 'o-101', product_id: 'e1111111-1111-1111-1111-111111111111', quantity: 20, custom_specifications: { ring_size: 8, base_metal: 'Brass', stone_carats: 0.8 }, status_id: 's-2' },
  { id: 'oi-2', order_id: 'o-102', product_id: 'e2222222-2222-2222-2222-222222222222', quantity: 15, custom_specifications: { necklace_length_inch: 18, pearl_grade: 'AAA', thread_color: 'Silk Cream' }, status_id: 's-2' }
];

const DEFAULT_PRODUCTION_JOBS = [
  // Ring Order production jobs (starts with Designing, currently at Stone Setting)
  { id: 'pj-1', order_item_id: 'oi-1', workflow_step_id: 'ws-1', department_id: 'd1111111-1111-1111-1111-111111111111', assigned_employee_id: 'e-1', status: 'completed', start_time: '2026-07-16T09:00:00Z', completion_time: '2026-07-16T11:30:00Z', duration_seconds: 9000, notes: 'Design layout validated and approved' },
  { id: 'pj-2', order_item_id: 'oi-1', workflow_step_id: 'ws-2', department_id: 'd2222222-2222-2222-2222-222222222222', assigned_employee_id: 'e-1', status: 'completed', start_time: '2026-07-16T13:00:00Z', completion_time: '2026-07-16T13:45:00Z', duration_seconds: 2700, notes: '20 Ring bases issued' },
  { id: 'pj-3', order_item_id: 'oi-1', workflow_step_id: 'ws-3', department_id: 'd3333333-3333-3333-3333-333333333333', assigned_employee_id: 'e-3', status: 'completed', start_time: '2026-07-17T09:00:00Z', completion_time: '2026-07-17T15:00:00Z', duration_seconds: 21600, notes: 'Cast base preparation completed' },
  { id: 'pj-4', order_item_id: 'oi-1', workflow_step_id: 'ws-4', department_id: 'd5555555-5555-5555-5555-555555555555', assigned_employee_id: 'e-3', status: 'in_progress', start_time: '2026-07-18T10:00:00Z', completion_time: null, duration_seconds: 0, notes: 'Embedding CZ stones' },
  
  // Pearl Necklace production jobs (currently at Threading stage)
  { id: 'pj-5', order_item_id: 'oi-2', workflow_step_id: 'ws-10', department_id: 'd1111111-1111-1111-1111-111111111111', assigned_employee_id: 'e-1', status: 'completed', start_time: '2026-07-18T11:00:00Z', completion_time: '2026-07-18T11:45:00Z', duration_seconds: 2700, notes: 'Visual layout configuration saved' },
  { id: 'pj-6', order_item_id: 'oi-2', workflow_step_id: 'ws-11', department_id: 'd2222222-2222-2222-2222-222222222222', assigned_employee_id: 'e-2', status: 'completed', start_time: '2026-07-19T09:00:00Z', completion_time: '2026-07-19T09:30:00Z', duration_seconds: 1800, notes: 'Pearls sorted and silk thread allocated' },
  { id: 'pj-7', order_item_id: 'oi-2', workflow_step_id: 'ws-12', department_id: 'd4444444-4444-4444-4444-444444444444', assigned_employee_id: 'e-4', status: 'in_progress', start_time: '2026-07-19T10:30:00Z', completion_time: null, duration_seconds: 0, notes: 'Threading pattern in progress' }
];

const DEFAULT_REWORK_LOGS: any[] = [];
const DEFAULT_QUALITY_INSPECTIONS: any[] = [];
const DEFAULT_MATERIAL_TRANSACTIONS = [
  { id: 'mt-1', material_id: 'm-1', transaction_type: 'out', quantity: 20, reference_id: 'oi-1', reference_type: 'order', created_by: 'e-1', created_at: '2026-07-16T13:10:00Z' },
  { id: 'mt-2', material_id: 'm-4', transaction_type: 'out', quantity: 300, reference_id: 'oi-2', reference_type: 'order', created_by: 'e-2', created_at: '2026-07-19T09:15:00Z' },
  { id: 'mt-3', material_id: 'm-5', transaction_type: 'out', quantity: 1, reference_id: 'oi-2', reference_type: 'order', created_by: 'e-2', created_at: '2026-07-19T09:20:00Z' }
];
const DEFAULT_PACKING_DISPATCH = [
  { id: 'pd-1', order_id: 'o-101', packing_status: 'pending', packaging_details: '', courier_name: '', tracking_number: '', delivery_status: 'pending', dispatch_date: null },
  { id: 'pd-2', order_id: 'o-102', packing_status: 'pending', packaging_details: '', courier_name: '', tracking_number: '', delivery_status: 'pending', dispatch_date: null }
];
const DEFAULT_APPROVALS = [
  { id: 'a-1', entity_type: 'order', entity_id: 'o-101', requested_by: 'e-1', approved_by: 'e-1', status: 'approved', remarks: 'Bulk retail validation verified', created_at: '2026-07-15T10:00:00Z' },
  { id: 'a-2', entity_type: 'order', entity_id: 'o-102', requested_by: 'e-2', approved_by: 'e-1', status: 'approved', remarks: 'A grade pearls approved by supervisor', created_at: '2026-07-18T12:00:00Z' }
];

// Initialize Mock Database in LocalStorage
const initMockDB = () => {
  // If Rajesh is stored as admin in logged in cache, clear it to force login again
  try {
    const cachedUser = JSON.parse(localStorage.getItem('erp_logged_in_user') || 'null');
    if (cachedUser && cachedUser.name === 'Rajesh Kumar' && cachedUser.role === 'Super Admin') {
      localStorage.removeItem('erp_is_logged_in');
      localStorage.removeItem('erp_logged_in_user');
    }
  } catch (e) {}

  // Self-healing database recovery to reconstruct missing order items from orphaned jobs
  try {
    const ordersVal = localStorage.getItem('db_orders');
    const itemsVal = localStorage.getItem('db_order_items');
    const jobsVal = localStorage.getItem('db_production_jobs');
    
    if (ordersVal && itemsVal && jobsVal) {
      const dbOrders = JSON.parse(ordersVal);
      const dbItems = JSON.parse(itemsVal);
      const dbJobs = JSON.parse(jobsVal);
      
      const orphanedItemIds = Array.from(new Set(
        dbJobs
          .map((j: any) => j.order_item_id)
          .filter((itemId: string) => itemId && !dbItems.some((i: any) => i.id === itemId))
      )) as string[];
      
      if (orphanedItemIds.length > 0) {
        const emptyOrders = dbOrders.filter((o: any) => !dbItems.some((i: any) => i.order_id === o.id));
        
        if (emptyOrders.length > 0) {
          const newItems = [...dbItems];
          const products = JSON.parse(localStorage.getItem('db_products') || '[]');
          
          orphanedItemIds.forEach((itemId, index) => {
            const matchedOrder = emptyOrders[index] || emptyOrders[0];
            if (matchedOrder) {
              const itemJobs = dbJobs.filter((j: any) => j.order_item_id === itemId);
              const firstJob = itemJobs[0];
              let productId = 'p-1';
              if (firstJob) {
                const step = JSON.parse(localStorage.getItem('db_workflow_steps') || '[]').find((s: any) => s.id === firstJob.workflow_step_id);
                if (step) {
                  const prod = products.find((p: any) => p.workflow_id === step.workflow_id);
                  if (prod) productId = prod.id;
                }
              }
              
              newItems.push({
                id: itemId,
                order_id: matchedOrder.id,
                product_id: productId,
                quantity: 1,
                custom_specifications: {},
                status_id: matchedOrder.status_id || 's-2'
              });
            }
          });
          
          localStorage.setItem('db_order_items', JSON.stringify(newItems));
        }
      }
    }
  } catch (e) {
    console.error('Failed to run database self-healing:', e);
  }

  const initTable = (key: string, defaultData: any) => {
    const val = localStorage.getItem(key);
    if (val && (val.includes('"d-1"') || val.includes('"p-1"') || val.includes('"w-1"') || val.includes('"c-1"'))) {
      localStorage.removeItem(key);
    }
    if (key === 'db_employees') {
      const empsVal = localStorage.getItem('db_employees');
      if (empsVal) {
        try {
          const parsed = JSON.parse(empsVal);
          const hasRajeshAsAdmin = parsed.some((e: any) => e.name === 'Rajesh Kumar' && e.role === 'Super Admin');
          if (parsed.length < 10 || hasRajeshAsAdmin) {
            localStorage.removeItem('db_employees');
          }
        } catch (e) {}
      }
    }
    if (key === 'db_materials') {
      const matVal = localStorage.getItem('db_materials');
      if (matVal && !matVal.includes('unit_cost')) {
        localStorage.removeItem('db_materials');
      }
    }
    if (key === 'db_products') {
      const prodVal = localStorage.getItem('db_products');
      if (prodVal && (!prodVal.includes('bom') || !prodVal.includes('labour_cost'))) {
        localStorage.removeItem('db_products');
      }
    }
    if (key === 'db_statuses') {
      const statsVal = localStorage.getItem('db_statuses');
      if (statsVal && !statsVal.includes('On Hold')) {
        localStorage.removeItem('db_statuses');
      }
    }
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify(defaultData));
    }
  };

  initTable('db_departments', DEFAULT_DEPARTMENTS);
  initTable('db_categories', DEFAULT_CATEGORIES);
  initTable('db_workflows', DEFAULT_WORKFLOWS);
  initTable('db_workflow_steps', DEFAULT_WORKFLOW_STEPS);
  initTable('db_statuses', DEFAULT_STATUSES);
  initTable('db_employees', DEFAULT_EMPLOYEES);
  initTable('db_designations', DEFAULT_DESIGNATIONS);
  initTable('db_roles', DEFAULT_ROLES);
  initTable('db_skills', DEFAULT_SKILLS);
  initTable('db_shifts', DEFAULT_SHIFTS);
  initTable('db_activity_logs', DEFAULT_ACTIVITY_LOGS);
  initTable('db_customers', DEFAULT_CUSTOMERS);
  initTable('db_suppliers', DEFAULT_SUPPLIERS);
  initTable('db_products', DEFAULT_PRODUCTS);
  initTable('db_materials', DEFAULT_MATERIALS);
  initTable('db_orders', DEFAULT_ORDERS);
  initTable('db_order_items', DEFAULT_ORDER_ITEMS);
  initTable('db_production_jobs', DEFAULT_PRODUCTION_JOBS);
  initTable('db_rework_logs', DEFAULT_REWORK_LOGS);
  initTable('db_quality_inspections', DEFAULT_QUALITY_INSPECTIONS);
  initTable('db_material_transactions', DEFAULT_MATERIAL_TRANSACTIONS);
  initTable('db_packing_dispatch', DEFAULT_PACKING_DISPATCH);
  initTable('db_approvals', DEFAULT_APPROVALS);
  initTable('db_attendance', DEFAULT_ATTENDANCE);

  // Migrate legacy d-8 department IDs in production_jobs
  try {
    const jobsVal = localStorage.getItem('db_production_jobs');
    if (jobsVal && jobsVal.includes('"d-8"')) {
      const parsedJobs = JSON.parse(jobsVal);
      const updatedJobs = parsedJobs.map((j: any) => {
        if (j.department_id === 'd-8') {
          return { ...j, department_id: 'd7777777-7777-7777-7777-777777777777' };
        }
        return j;
      });
      localStorage.setItem('db_production_jobs', JSON.stringify(updatedJobs));
    }
  } catch (e) {
    console.error('Failed to migrate legacy production jobs:', e);
  }

  // Recover stuck jobs that passed Designing & QC but are missing the Material Allocation step
  try {
    const jobsVal = localStorage.getItem('db_production_jobs');
    if (jobsVal) {
      const parsedJobs = JSON.parse(jobsVal);
      const toInsert: any[] = [];
      const itemIds = Array.from(new Set(parsedJobs.map((j: any) => j.order_item_id)));
      
      for (const itemId of itemIds) {
        const itemJobs = parsedJobs.filter((j: any) => j.order_item_id === itemId);
        const designJob = itemJobs.find((j: any) => j.department_id === 'd1111111-1111-1111-1111-111111111111' && j.status === 'completed');
        const qcJob = itemJobs.find((j: any) => j.department_id === 'd7777777-7777-7777-7777-777777777777' && j.status === 'completed');
        const allocJob = itemJobs.find((j: any) => j.department_id === 'd2222222-2222-2222-2222-222222222222');
        
        if (designJob && qcJob && !allocJob) {
          toInsert.push({
            id: 'pj-rec-' + Math.random().toString(36).substring(2, 9),
            order_item_id: itemId,
            workflow_step_id: 'ws-2', // Material Allocation step ID
            department_id: 'd2222222-2222-2222-2222-222222222222',
            assigned_employee_id: null,
            status: 'pending',
            start_time: null,
            completion_time: null,
            duration_seconds: 0,
            notes: 'Automatically recovered next stage step',
            created_at: new Date().toISOString()
          });
        }
      }
      
      if (toInsert.length > 0) {
        localStorage.setItem('db_production_jobs', JSON.stringify([...parsedJobs, ...toInsert]));
      }
    }
  } catch (e) {
    console.error('Failed to run stuck jobs recovery:', e);
  }
  initTable('db_departments', DEFAULT_DEPARTMENTS);
  initTable('db_categories', DEFAULT_CATEGORIES);
  initTable('db_workflows', DEFAULT_WORKFLOWS);
  initTable('db_workflow_steps', DEFAULT_WORKFLOW_STEPS);
  initTable('db_statuses', DEFAULT_STATUSES);
  initTable('db_employees', DEFAULT_EMPLOYEES);
  initTable('db_customers', DEFAULT_CUSTOMERS);
  initTable('db_suppliers', DEFAULT_SUPPLIERS);
  initTable('db_products', DEFAULT_PRODUCTS);
  initTable('db_orders', DEFAULT_ORDERS);
  initTable('db_order_items', DEFAULT_ORDER_ITEMS);
  initTable('db_production_jobs', DEFAULT_PRODUCTION_JOBS);
  initTable('db_rework_logs', DEFAULT_REWORK_LOGS);
  initTable('db_quality_inspections', DEFAULT_QUALITY_INSPECTIONS);
  initTable('db_materials', DEFAULT_MATERIALS);
  initTable('db_material_transactions', DEFAULT_MATERIAL_TRANSACTIONS);
  initTable('db_packing_dispatch', DEFAULT_PACKING_DISPATCH);
  initTable('db_approvals', DEFAULT_APPROVALS);
  initTable('db_attendance', DEFAULT_ATTENDANCE);
  initTable('db_designations', DEFAULT_DESIGNATIONS);
  initTable('db_roles', DEFAULT_ROLES);
  initTable('db_skills', DEFAULT_SKILLS);
  initTable('db_shifts', DEFAULT_SHIFTS);
  initTable('db_activity_logs', DEFAULT_ACTIVITY_LOGS);
};

initMockDB();

// Mock DB helper getters/setters
export const mockDb = {
  get: (table: string): any[] => {
    return JSON.parse(localStorage.getItem(`db_${table}`) || '[]');
  },
  save: (table: string, data: any[]) => {
    localStorage.setItem(`db_${table}`, JSON.stringify(data));
    // Trigger custom event so reactive hooks can update
    window.dispatchEvent(new CustomEvent('db-update', { detail: { table } }));
  },
  insert: (table: string, row: any) => {
    const data = mockDb.get(table);
    const rowId = (row && row.id && typeof row.id === 'string' && row.id.trim() !== '') ? row.id : genUUID();
    const newRow = { ...row, id: rowId, created_at: new Date().toISOString() };
    data.push(newRow);
    mockDb.save(table, data);
    return newRow;
  },
  update: (table: string, id: string, updates: any) => {
    const data = mockDb.get(table);
    const targetId = (id && id.trim() !== '') ? id : (updates && updates.id && typeof updates.id === 'string' && updates.id.trim() !== '') ? updates.id : null;
    const index = targetId ? data.findIndex(r => r.id === targetId) : -1;
    if (index !== -1) {
      data[index] = { ...data[index], ...updates, updated_at: new Date().toISOString() };
      mockDb.save(table, data);
      return data[index];
    } else {
      const cleanId = targetId || genUUID();
      const newRow = { ...updates, id: cleanId, created_at: new Date().toISOString() };
      data.push(newRow);
      mockDb.save(table, data);
      return newRow;
    }
  },
  delete: (table: string, id: string) => {
    const data = mockDb.get(table);
    const filtered = data.filter(r => r.id !== id);
    mockDb.save(table, filtered);
  }
};

const genUUID = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

// ===========================================================================
// UNIFIED DATA CLIENT API (Toggles between Supabase and LocalMock)
// ===========================================================================

const cleanPayload = (obj: any) => {
  if (!obj || typeof obj !== 'object') return obj;
  const cleaned: any = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    if (key === 'id' && !val) {
      continue;
    }
    if (typeof val === 'string' && val.trim() === '' && (key.endsWith('_id') || key === 'id')) {
      cleaned[key] = null;
    } else {
      cleaned[key] = val;
    }
  }
  return cleaned;
};

export const client = {
  // CONFIGURATION APIs
  departments: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('departments').select('*').order('sequence_order');
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('departments').sort((a, b) => a.sequence_order - b.sequence_order);
    },
    save: async (dept: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('departments').upsert(cleanPayload(dept)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return dept.id ? mockDb.update('departments', dept.id, dept) : mockDb.insert('departments', dept);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('departments').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('departments', id);
    }
  },
  attendance: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('attendance').select('*').order('date', { ascending: false });
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('attendance') || [];
    },
    save: async (att: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('attendance').upsert(cleanPayload(att)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return att.id ? mockDb.update('attendance', att.id, att) : mockDb.insert('attendance', att);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('attendance').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('attendance', id);
    }
  },

  categories: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('categories').select('*').order('name');
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('categories').sort((a, b) => a.name.localeCompare(b.name));
    },
    save: async (cat: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('categories').upsert(cleanPayload(cat)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return cat.id ? mockDb.update('categories', cat.id, cat) : mockDb.insert('categories', cat);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('categories').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('categories', id);
    }
  },

  workflows: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('workflows').select('*, workflow_steps(*, departments(*))');
          if (!error && data) return data;
        } catch (e) {}
      }
      const wfs = mockDb.get('workflows');
      const steps = mockDb.get('workflow_steps');
      const depts = mockDb.get('departments');
      
      return wfs.map(w => ({
        ...w,
        workflow_steps: steps
          .filter(s => s.workflow_id === w.id)
          .map(s => ({
            ...s,
            departments: depts.find(d => d.id === s.department_id)
          }))
          .sort((a, b) => a.step_number - b.step_number)
      }));
    },
    save: async (wf: any, steps: any[]) => {
      if (supabase) {
        try {
          const { data: wfData, error: wfErr } = await supabase.from('workflows').upsert(cleanPayload(wf)).select();
          if (!wfErr && wfData?.[0]) {
            const savedWf = wfData[0];
            await supabase.from('workflow_steps').delete().eq('workflow_id', savedWf.id);
            if (steps.length > 0) {
              const newSteps = steps.map((s, idx) => ({
                workflow_id: savedWf.id,
                department_id: s.department_id,
                step_number: idx + 1,
                requires_approval: s.requires_approval || false,
                estimated_duration_hours: s.estimated_duration_hours || 1
              }));
              await supabase.from('workflow_steps').insert(newSteps);
            }
            return savedWf;
          }
        } catch (e) {}
      }
      
      const savedWf = wf.id ? mockDb.update('workflows', wf.id, wf) : mockDb.insert('workflows', wf);
      const allSteps = mockDb.get('workflow_steps').filter(s => s.workflow_id !== savedWf.id);
      steps.forEach((s, idx) => {
        allSteps.push({
          id: genUUID(),
          workflow_id: savedWf.id,
          department_id: s.department_id,
          step_number: idx + 1,
          requires_approval: s.requires_approval || false,
          estimated_duration_hours: s.estimated_duration_hours || 1
        });
      });
      mockDb.save('workflow_steps', allSteps);
      return savedWf;
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('workflows').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('workflows', id);
      const remainingSteps = mockDb.get('workflow_steps').filter(s => s.workflow_id !== id);
      mockDb.save('workflow_steps', remainingSteps);
    }
  },

  statuses: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('statuses').select('*');
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('statuses');
    },
    save: async (status: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('statuses').upsert(cleanPayload(status)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return status.id ? mockDb.update('statuses', status.id, status) : mockDb.insert('statuses', status);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('statuses').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('statuses', id);
    }
  },

  employees: {
    list: async () => {
      let supEmps: any[] = [];
      if (supabase) {
        try {
          const { data, error } = await supabase.from('profiles').select('*, departments(*)');
          if (!error && data) supEmps = data;
        } catch (e) {}
      }
      const localEmps = mockDb.get('employees');
      const depts = mockDb.get('departments');

      const combined = [...supEmps];
      for (const le of localEmps) {
        if (le && le.id && !combined.some(se => se.id === le.id || (le.email && se.email === le.email))) {
          combined.push(le);
        }
      }

      const finalRecords = combined.length > 0 ? combined : localEmps;
      return finalRecords.map(e => ({
        ...e,
        departments: depts.find(d => d.id === e.department_id) || e.departments
      }));
    },
    save: async (emp: any) => {
      const payload = { ...emp };
      if (!payload.id || payload.id === '') {
        delete payload.id;
      }
      if (supabase) {
        try {
          const { data, error } = await supabase.from('profiles').upsert(cleanPayload(payload)).select();
          if (!error && data?.[0]) {
            mockDb.update('employees', data[0].id, data[0]);
            return data[0];
          }
        } catch (e) {}
      }
      const isExisting = emp.id && typeof emp.id === 'string' && emp.id.trim() !== '';
      return isExisting ? mockDb.update('employees', emp.id, emp) : mockDb.insert('employees', emp);
    }
  },

  // CATALOG & DIRECTORY
  products: {
    list: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('products').select('*, categories(*), workflows(*)');
        if (error) throw error;
        return data;
      }
      const products = mockDb.get('products');
      const cats = mockDb.get('categories');
      const wfs = mockDb.get('workflows');
      return products.map(p => ({
        ...p,
        categories: cats.find(c => c.id === p.category_id),
        workflows: wfs.find(w => w.id === p.workflow_id)
      }));
    },
    save: async (prod: any) => {
      if (supabase) {
        const { data, error } = await supabase.from('products').upsert(cleanPayload(prod)).select();
        if (error) throw error;
        return data[0];
      }
      return prod.id ? mockDb.update('products', prod.id, prod) : mockDb.insert('products', prod);
    },
    delete: async (id: string) => {
      if (supabase) {
        const { error } = await supabase.from('products').delete().eq('id', id);
        if (error) throw error;
        return;
      }
      mockDb.delete('products', id);
    }
  },

  customers: {
    list: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('customers').select('*');
        if (error) throw error;
        return data;
      }
      return mockDb.get('customers');
    },
    save: async (cust: any) => {
      if (supabase) {
        const { data, error } = await supabase.from('customers').upsert(cleanPayload(cust)).select();
        if (error) throw error;
        return data[0];
      }
      return cust.id ? mockDb.update('customers', cust.id, cust) : mockDb.insert('customers', cust);
    }
  },

  suppliers: {
    list: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('suppliers').select('*');
        if (error) throw error;
        return data;
      }
      return mockDb.get('suppliers');
    },
    save: async (sup: any) => {
      if (supabase) {
        const { data, error } = await supabase.from('suppliers').upsert(cleanPayload(sup)).select();
        if (error) throw error;
        return data[0];
      }
      return sup.id ? mockDb.update('suppliers', sup.id, sup) : mockDb.insert('suppliers', sup);
    }
  },
  
  // Helper to release held orders whose materials are replenished
  releaseHeldOrders: async () => {
    try {
      if (supabase) {
        const { data: heldOrders } = await supabase.from('orders').select('*').eq('status_id', 's-5');
        if (heldOrders && heldOrders.length > 0) {
          const { data: materials } = await supabase.from('materials').select('*');
          const { data: products } = await supabase.from('products').select('*');
          const { data: wfSteps } = await supabase.from('workflow_steps').select('*').order('step_number');
          const { data: allOrderItems } = await supabase.from('order_items').select('*');

          if (materials && products && wfSteps && allOrderItems) {
            for (const order of heldOrders) {
              const items = allOrderItems.filter(i => i.order_id === order.id);
              const requiredMaterials: { [materialId: string]: number } = {};
              for (const item of items) {
                const prod = products.find(p => p.id === item.product_id);
                if (prod && prod.bom) {
                  for (const bomItem of prod.bom) {
                    const neededQty = bomItem.quantity * item.quantity;
                    requiredMaterials[bomItem.material_id] = (requiredMaterials[bomItem.material_id] || 0) + neededQty;
                  }
                }
              }

              let hasShortage = false;
              for (const [matId, neededQty] of Object.entries(requiredMaterials)) {
                const mat = materials.find(m => m.id === matId);
                const currentStock = Number(mat?.stock_quantity || 0);
                if (currentStock < neededQty) {
                  hasShortage = true;
                  break;
                }
              }

              if (!hasShortage) {
                await supabase.from('orders').update({ status_id: 's-2', notes: order.notes?.replace(/\[SHORTAGE\].*?$/g, '').trim() }).eq('id', order.id);
                for (const item of items) {
                  await supabase.from('order_items').update({ status_id: 's-2' }).eq('id', item.id);
                  const prod = products.find(p => p.id === item.product_id);
                  if (prod && prod.workflow_id) {
                    const firstStep = wfSteps
                      .filter(s => s.workflow_id === prod.workflow_id)
                      .sort((a, b) => a.step_number - b.step_number)[0];
                    if (firstStep) {
                      await supabase.from('production_jobs').insert(cleanPayload({
                        order_item_id: item.id,
                        workflow_step_id: firstStep.id,
                        department_id: firstStep.department_id,
                        status: 'pending',
                        notes: 'Released from hold. Initial workflow step automatically created.'
                      }));
                    }
                  }
                }
              }
            }
          }
        }
      }
    } catch (e) {
      console.warn('Supabase releaseHeldOrders failed', e);
    }

    // Local mock check (keep in sync)
    const localHeld = mockDb.get('orders').filter(o => o.status_id === 's-5');
    if (localHeld.length > 0) {
      const materials = mockDb.get('materials') || [];
      const products = mockDb.get('products') || [];
      const wfSteps = mockDb.get('workflow_steps') || [];
      const allOrderItems = mockDb.get('order_items') || [];
      const allJobs = mockDb.get('production_jobs') || [];

      localHeld.forEach(order => {
        const items = allOrderItems.filter(i => i.order_id === order.id);
        const requiredMaterials: { [materialId: string]: number } = {};
        for (const item of items) {
          const prod = products.find(p => p.id === item.product_id);
          if (prod && prod.bom) {
            for (const bomItem of prod.bom) {
              const neededQty = bomItem.quantity * item.quantity;
              requiredMaterials[bomItem.material_id] = (requiredMaterials[bomItem.material_id] || 0) + neededQty;
            }
          }
        }

        let hasShortage = false;
        for (const [matId, neededQty] of Object.entries(requiredMaterials)) {
          const mat = materials.find((m: any) => m.id === matId);
          const currentStock = Number(mat?.stock_quantity || 0);
          if (currentStock < neededQty) {
            hasShortage = true;
            break;
          }
        }

        if (!hasShortage) {
          mockDb.update('orders', order.id, { status_id: 's-2', notes: order.notes?.replace(/\[SHORTAGE\].*?$/g, '').trim() });
          items.forEach(item => {
            mockDb.update('order_items', item.id, { status_id: 's-2' });
            const prod = products.find(p => p.id === item.product_id);
            if (prod && prod.workflow_id) {
              const firstStep = wfSteps
                .filter(s => s.workflow_id === prod.workflow_id)
                .sort((a, b) => a.step_number - b.step_number)[0];
              if (firstStep) {
                const jobExists = allJobs.some(j => j.order_item_id === item.id && j.workflow_step_id === firstStep.id);
                if (!jobExists) {
                  mockDb.insert('production_jobs', {
                    id: genUUID(),
                    order_item_id: item.id,
                    workflow_step_id: firstStep.id,
                    department_id: firstStep.department_id,
                    assigned_employee_id: null,
                    status: 'pending',
                    start_time: null,
                    completion_time: null,
                    duration_seconds: 0,
                    notes: 'Released from hold. Initial workflow step automatically created.',
                    created_at: new Date().toISOString()
                  });
                }
              }
            }
          });
        }
      });
    }
  },

  // ORDERS & WORKFLOW PROGRESS TRACKING
  orders: {
    list: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('orders')
          .select('*, customers(*), statuses(*), order_items(*, products(*), statuses(*))')
          .order('created_at', { ascending: false });
        if (error) throw error;
        return data;
      }
      const orders = mockDb.get('orders');
      const customers = mockDb.get('customers');
      const statuses = mockDb.get('statuses');
      const items = mockDb.get('order_items');
      const products = mockDb.get('products');

      return orders.map(o => {
        let oItems = items.filter(i => i.order_id === o.id).map(i => ({
          ...i,
          products: products.find(p => p.id === i.product_id),
          statuses: statuses.find(s => s.id === i.status_id)
        }));

        // Dynamic healing: If an order has no matching items in database, synthesize a fallback item
        if (oItems.length === 0) {
          const fallbackProduct = products[0] || { id: 'p-1', name: 'Gold Ring Design Template', sku: 'GLD-RNG-001' };
          oItems = [{
            id: `oi-fallback-${o.id}`,
            order_id: o.id,
            product_id: fallbackProduct.id,
            quantity: 1,
            custom_specifications: { ring_size: 7, metal_purity: '22K' },
            unit_price: Number(o.total_amount) || 5000,
            status_id: o.status_id || 's-2',
            products: fallbackProduct,
            statuses: statuses.find(s => s.id === o.status_id) || { id: 's-2', name: 'In Production', color_code: '#6366f1' }
          }];
        }

        return {
          ...o,
          customers: customers.find(c => c.id === o.customer_id),
          statuses: statuses.find(s => s.id === o.status_id),
          order_items: oItems
        };
      }).sort((a, b) => new Date(b.created_at || b.order_date || '').getTime() - new Date(a.created_at || a.order_date || '').getTime());
    },
    save: async (order: any, items: any[]) => {
      if (supabase) {
        // Fetch materials and products to check stock levels
        const { data: materials } = await supabase.from('materials').select('*');
        const { data: products } = await supabase.from('products').select('*');

        const requiredMaterials: { [materialId: string]: number } = {};
        for (const item of items) {
          const prod = products?.find(p => p.id === item.product_id);
          if (prod && prod.bom) {
            for (const bomItem of prod.bom) {
              const neededQty = bomItem.quantity * item.quantity;
              requiredMaterials[bomItem.material_id] = (requiredMaterials[bomItem.material_id] || 0) + neededQty;
            }
          }
        }

        let hasShortage = false;
        const shortages: string[] = [];
        for (const [matId, neededQty] of Object.entries(requiredMaterials)) {
          const mat = materials?.find(m => m.id === matId);
          const currentStock = Number(mat?.stock_quantity || 0);
          if (currentStock < neededQty) {
            hasShortage = true;
            shortages.push(`${mat?.name || 'Material'} (Needed: ${neededQty} ${mat?.unit || 'units'}, Stock: ${currentStock} ${mat?.unit || 'units'})`);
          }
        }

        const finalStatusId = hasShortage ? 's-5' : (order.status_id || 's-2');
        let finalNotes = order.notes || '';
        if (hasShortage) {
          finalNotes = `[SHORTAGE] Out of Stock: ${shortages.join(', ')}. ` + finalNotes;
        }

        const payload = {
          order_number: order.order_number || `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          ...order,
          order_date: order.order_date || new Date().toISOString().split('T')[0],
          created_at: order.created_at || new Date().toISOString(),
          status_id: finalStatusId,
          notes: finalNotes
        };

        const { data: oData, error: oErr } = await supabase.from('orders').upsert(cleanPayload(payload)).select();
        if (oErr) throw oErr;
        const savedOrder = oData[0];

        // Ensure packing_dispatch entry exists
        try {
          const { data: checkPD } = await supabase.from('packing_dispatch').select('id').eq('order_id', savedOrder.id);
          if (!checkPD || checkPD.length === 0) {
            await supabase.from('packing_dispatch').insert(cleanPayload({
              order_id: savedOrder.id,
              packing_status: 'pending',
              packaging_details: '',
              courier_name: '',
              tracking_number: '',
              delivery_status: 'pending',
              dispatch_date: null
            }));
          }
        } catch (e) {
          console.warn('Failed to insert initial packing_dispatch on Supabase', e);
        }

        // Delete old items and re-insert
        await supabase.from('order_items').delete().eq('order_id', savedOrder.id);
        
        if (items.length > 0) {
          const orderItems = items.map(i => cleanPayload({
            order_id: savedOrder.id,
            product_id: i.product_id,
            quantity: i.quantity,
            custom_specifications: i.custom_specifications || {},
            status_id: i.status_id || finalStatusId
          }));
          const { data: savedItems, error: itemsErr } = await supabase.from('order_items').insert(orderItems).select();
          if (itemsErr) throw itemsErr;

          // Automatically generate first production jobs in live Supabase if product workflow exists & no shortage
          if (!hasShortage && products && savedItems) {
            const { data: wfSteps } = await supabase.from('workflow_steps').select('*').order('step_number');
            if (wfSteps) {
              for (const item of savedItems) {
                const prod = products.find(p => p.id === item.product_id);
                if (prod && prod.workflow_id) {
                  const firstStep = wfSteps
                    .filter(s => s.workflow_id === prod.workflow_id)
                    .sort((a, b) => a.step_number - b.step_number)[0];
                  
                  if (firstStep) {
                    await supabase.from('production_jobs').insert(cleanPayload({
                      order_item_id: item.id,
                      workflow_step_id: firstStep.id,
                      department_id: firstStep.department_id,
                      status: 'pending',
                      notes: 'Initial workflow step automatically created'
                    }));
                  }
                }
              }
            }
          }
        }

        return savedOrder;
      }

      // Offline mock check
      const materials = mockDb.get('materials') || [];
      const products = mockDb.get('products') || [];

      const requiredMaterials: { [materialId: string]: number } = {};
      items.forEach(item => {
        const prod = products.find(p => p.id === item.product_id);
        if (prod && prod.bom) {
          prod.bom.forEach((bomItem: any) => {
            const neededQty = bomItem.quantity * item.quantity;
            requiredMaterials[bomItem.material_id] = (requiredMaterials[bomItem.material_id] || 0) + neededQty;
          });
        }
      });

      let hasShortage = false;
      const shortages: string[] = [];
      for (const [matId, neededQty] of Object.entries(requiredMaterials)) {
        const mat = materials.find((m: any) => m.id === matId);
        const currentStock = Number(mat?.stock_quantity || 0);
        if (currentStock < neededQty) {
          hasShortage = true;
          shortages.push(`${mat?.name || 'Material'} (Needed: ${neededQty} ${mat?.unit || 'units'}, Stock: ${currentStock} ${mat?.unit || 'units'})`);
        }
      }

      const finalStatusId = hasShortage ? 's-5' : (order.status_id || 's-2');
      let finalNotes = order.notes || '';
      if (hasShortage) {
        finalNotes = `[SHORTAGE] Out of Stock: ${shortages.join(', ')}. ` + finalNotes;
      }

      const savedOrder = order.id ? mockDb.update('orders', order.id, { ...order, status_id: finalStatusId, notes: finalNotes }) : mockDb.insert('orders', {
        ...order,
        order_number: `ORD-2026-${Math.floor(100 + Math.random() * 900)}`,
        order_date: order.order_date || new Date().toISOString().split('T')[0],
        created_at: order.created_at || new Date().toISOString(),
        status_id: finalStatusId,
        notes: finalNotes
      });

      // Ensure packing_dispatch entry exists offline
      const packing = mockDb.get('packing_dispatch') || [];
      if (!packing.some(p => p.order_id === savedOrder.id)) {
        mockDb.insert('packing_dispatch', {
          order_id: savedOrder.id,
          packing_status: 'pending',
          packaging_details: '',
          courier_name: '',
          tracking_number: '',
          delivery_status: 'pending',
          dispatch_date: null
        });
      }

      // Filter old items
      const allItems = mockDb.get('order_items').filter(i => i.order_id !== savedOrder.id);
      
      // Map and insert new items
      const insertedItems = items.map(i => {
        const itemRow = {
          id: genUUID(),
          order_id: savedOrder.id,
          product_id: i.product_id,
          quantity: i.quantity,
          custom_specifications: i.custom_specifications || {},
          status_id: i.status_id || finalStatusId
        };
        allItems.push(itemRow);
        return itemRow;
      });
      mockDb.save('order_items', allItems);

      // Automatically generate initial production job offline for the items if workflow exists & no shortage
      if (!hasShortage) {
        const wfSteps = mockDb.get('workflow_steps');
        const allJobs = mockDb.get('production_jobs');

        insertedItems.forEach(item => {
          const prod = products.find(p => p.id === item.product_id);
          if (prod && prod.workflow_id) {
            const firstStep = wfSteps
              .filter(s => s.workflow_id === prod.workflow_id)
              .sort((a, b) => a.step_number - b.step_number)[0];
            
            if (firstStep) {
              const jobExists = allJobs.some(j => j.order_item_id === item.id && j.workflow_step_id === firstStep.id);
              if (!jobExists) {
                allJobs.push({
                  id: genUUID(),
                  order_item_id: item.id,
                  workflow_step_id: firstStep.id,
                  department_id: firstStep.department_id,
                  assigned_employee_id: null,
                  status: 'pending',
                  start_time: null,
                  completion_time: null,
                  duration_seconds: 0,
                  notes: 'Automatically generated first workflow step',
                  created_at: new Date().toISOString()
                });
              }
            }
          }
        });
        mockDb.save('production_jobs', allJobs);
      }

      return savedOrder;
    },
    delete: async (id: string) => {
      if (supabase) {
        // Fetch order items linked to this order to delete their production jobs
        const { data: items } = await supabase.from('order_items').select('id').eq('order_id', id);
        const itemIds = items?.map((it: any) => it.id) || [];
        
        if (itemIds.length > 0) {
          // Delete production jobs
          await supabase.from('production_jobs').delete().in('order_item_id', itemIds);
          // Delete order items
          await supabase.from('order_items').delete().eq('order_id', id);
        }
        
        // Delete the order itself
        const { error } = await supabase.from('orders').delete().eq('id', id);
        if (error) throw error;
        return;
      }
      
      // Cascade delete order_items and production_jobs in local mock DB
      const orderItems = mockDb.get('order_items') || [];
      const deletedItemIds = orderItems
        .filter((item: any) => item.order_id === id)
        .map((item: any) => item.id);
        
      if (deletedItemIds.length > 0) {
        // Delete production jobs linked to those items
        const productionJobs = mockDb.get('production_jobs') || [];
        const remainingJobs = productionJobs.filter(
          (job: any) => !deletedItemIds.includes(job.order_item_id)
        );
        mockDb.save('production_jobs', remainingJobs);
        
        // Delete order items
        const remainingItems = orderItems.filter(
          (item: any) => item.order_id !== id
        );
        mockDb.save('order_items', remainingItems);
      }
      
      // Delete the order itself
      mockDb.delete('orders', id);
    }
  },

  production: {
    listJobs: async () => {
      let supJobs: any[] = [];
      if (supabase) {
        try {
          const { data, error } = await supabase.from('production_jobs')
            .select('*, order_items(*, orders(*, customers(*)), products(*)), workflow_steps(*), departments(*), profiles(*)');
          if (!error && data) supJobs = data;
        } catch (e) {}
      }

      const jobs = mockDb.get('production_jobs');
      const items = mockDb.get('order_items');
      const orders = mockDb.get('orders');
      const customers = mockDb.get('customers');
      const products = mockDb.get('products');
      const steps = mockDb.get('workflow_steps');
      const depts = mockDb.get('departments');
      const employees = mockDb.get('employees');

      const mappedLocal = jobs.map(j => {
        const item = items.find(i => i.id === j.order_item_id);
        const order = item ? orders.find(o => o.id === item.order_id) : null;
        const customer = order ? customers.find(c => c.id === order.customer_id) : null;
        const product = item ? products.find(p => p.id === item.product_id) : null;
        
        return {
          ...j,
          order_items: item ? {
            ...item,
            orders: order ? { ...order, customers: customer } : null,
            products: product
          } : null,
          workflow_steps: steps.find(s => s.id === j.workflow_step_id),
          departments: depts.find(d => d.id === j.department_id),
          profiles: employees.find(e => e.id === j.assigned_employee_id)
        };
      });

      const combined = [...supJobs];
      for (const lj of mappedLocal) {
        const matchIdx = combined.findIndex(sj => sj.id === lj.id);
        if (matchIdx === -1) {
          combined.push(lj);
        } else {
          const sj = combined[matchIdx];
          if (lj.updated_at && (!sj.updated_at || new Date(lj.updated_at) > new Date(sj.updated_at))) {
            combined[matchIdx] = { ...sj, ...lj };
          }
        }
      }

      // Automatically detect and recover any jobs that passed Designing & QC but are missing the next workflow step (Material Allocation)
      try {
        const toRecover: any[] = [];
        const itemIds = Array.from(new Set(combined.map(j => j.order_item_id)));
        
        for (const itemId of itemIds) {
          const itemJobs = combined.filter(j => j.order_item_id === itemId);
          
          const designJob = itemJobs.find(j => 
            (j.department_id === 'd1111111-1111-1111-1111-111111111111' || 
             j.departments?.code === 'DESIGN' || 
             j.notes?.toLowerCase().includes('design')) && 
            j.status === 'completed'
          );
          
          // Consider QC passed if the QC inspection exists, or if a QC job exists and is completed
          const qcJob = itemJobs.find(j => 
            (j.department_id === 'd7777777-7777-7777-7777-777777777777' || 
             j.departments?.code === 'QC' || 
             j.notes?.toLowerCase().includes('qc')) && 
            j.status === 'completed'
          );
          
          const allocJob = itemJobs.find(j => 
            j.department_id === 'd2222222-2222-2222-2222-222222222222' || 
            j.departments?.code === 'ALLOC'
          );
          
          if (designJob && qcJob && !allocJob) {
            const newJob = {
              id: 'pj-rec-' + Math.random().toString(36).substring(2, 9),
              order_item_id: itemId,
              workflow_step_id: 'ws-2', // Material Allocation step ID
              department_id: 'd2222222-2222-2222-2222-222222222222',
              assigned_employee_id: null,
              status: 'pending',
              start_time: null,
              completion_time: null,
              duration_seconds: 0,
              notes: 'Automatically recovered next stage step',
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
            
            // Save it locally in mockDb
            mockDb.insert('production_jobs', newJob);
            
            // Try to save to Supabase if connected
            if (supabase) {
              supabase.from('production_jobs').insert(cleanPayload(newJob)).then(({ error }) => {
                if (error) console.warn('Failed to insert recovered job to Supabase:', error);
              });
            }
            
            // Map relationships for UI presentation
            const item = items.find(i => i.id === itemId);
            const order = item ? orders.find(o => o.id === item.order_id) : null;
            const customer = order ? customers.find(c => c.id === order.customer_id) : null;
            const product = item ? products.find(p => p.id === item.product_id) : null;
            
            toRecover.push({
              ...newJob,
              order_items: item ? {
                ...item,
                orders: order ? { ...order, customers: customer } : null,
                products: product
              } : null,
              workflow_steps: steps.find(s => s.id === newJob.workflow_step_id),
              departments: depts.find(d => d.id === newJob.department_id),
              profiles: null
            });
          }
        }
        
        if (toRecover.length > 0) {
          combined.push(...toRecover);
        }
      } catch (e) {
        console.error('Failed to run stuck jobs recovery inside listJobs:', e);
      }

      return combined;
    },

    saveJob: async (job: any) => {
      if (supabase) {
        const { data, error } = await supabase.from('production_jobs').upsert(cleanPayload(job)).select();
        if (error) throw error;
        return data[0];
      }
      return job.id ? mockDb.update('production_jobs', job.id, job) : mockDb.insert('production_jobs', job);
    },

    advanceJob: async (jobId: string, status: string, notes?: string, assignedEmployeeId?: string | null, platingDetails?: { weightBefore: number; weightAfter: number; microns: number }) => {
      let jobToUpdate: any = null;
      if (supabase) {
        try {
          const { data } = await supabase.from('production_jobs').select('*').eq('id', jobId).single();
          if (data) jobToUpdate = data;
        } catch (e) {}
      }
      if (!jobToUpdate) {
        jobToUpdate = mockDb.get('production_jobs').find(j => j.id === jobId);
      }
      if (!jobToUpdate) throw new Error('Job not found');

      const updates: any = { status };
      if (assignedEmployeeId !== undefined) {
        updates.assigned_employee_id = assignedEmployeeId;
        updates.assigned_at = new Date().toISOString();
      }
      if (status === 'in_progress') {
        const nowStr = new Date().toISOString();
        updates.start_time = nowStr;
        updates.started_at = nowStr;
      } else if (status === 'pending') {
        // Paused! Accumulate segment duration if start_time was active
        if (jobToUpdate.start_time) {
          const segment = Math.floor((new Date().getTime() - new Date(jobToUpdate.start_time).getTime()) / 1000);
          updates.duration_seconds = (Number(jobToUpdate.duration_seconds) || 0) + segment;
          updates.start_time = null;
        }
      } else if (status === 'completed') {
        updates.completion_time = new Date().toISOString();
        let totalDuration = Number(jobToUpdate.duration_seconds) || 0;
        if (jobToUpdate.start_time) {
          const segment = Math.floor((new Date().getTime() - new Date(jobToUpdate.start_time).getTime()) / 1000);
          totalDuration += segment;
        }
        updates.duration_seconds = totalDuration;
        updates.start_time = null;
        if (platingDetails) {
          updates.plating_weight_before = Number(platingDetails.weightBefore);
          updates.plating_weight_after = Number(platingDetails.weightAfter);
          updates.plating_microns = Number(platingDetails.microns);
          updates.plating_gold_deposit = Number((platingDetails.weightAfter - platingDetails.weightBefore).toFixed(3));
        }
      }
      if (notes) updates.notes = notes;

      if (supabase) {
        try {
          const { data, error } = await supabase.from('production_jobs').update(cleanPayload(updates)).eq('id', jobId).select();
          if (error) throw error;
          
          if (status === 'completed' && data?.[0]) {
            const depts = await supabase.from('departments').select('*');
            const { data: itemData } = await supabase.from('order_items').select('product_id, order_id, quantity').eq('id', jobToUpdate.order_item_id).single();
            const item = itemData || mockDb.get('order_items').find(i => i.id === jobToUpdate.order_item_id);
            if (item) {
              // Deduct Gold Plating Compound stock automatically on Plating step completion
              const computedDeptsList = depts.data || mockDb.get('departments') || [];
              const deptCode = computedDeptsList.find((d: any) => d.id === jobToUpdate.department_id)?.code || '';
              if (deptCode === 'PLATE' && platingDetails) {
                const goldUsed = Number((platingDetails.weightAfter - platingDetails.weightBefore).toFixed(3));
                if (goldUsed > 0) {
                  const payloadTx = {
                    material_id: 'm-2',
                    transaction_type: 'out',
                    quantity: goldUsed,
                    reference_id: item.id,
                    reference_type: 'order',
                    created_by: assignedEmployeeId || 'system'
                  };
                  try {
                    const { data: matData } = await supabase.from('materials').select('stock_quantity').eq('id', 'm-2').single();
                    if (matData) {
                      const newStock = Number(matData.stock_quantity) - goldUsed;
                      await supabase.from('materials').update({ stock_quantity: newStock }).eq('id', 'm-2');
                    }
                    await supabase.from('material_transactions').insert(cleanPayload(payloadTx));
                  } catch (e) {
                    console.warn('Failed online plating material transaction', e);
                  }
                  
                  // Keep local storage in sync
                  const localMaterials = mockDb.get('materials') || [];
                  const localMat = localMaterials.find((m: any) => m.id === 'm-2');
                  if (localMat) {
                    const newStock = Number(localMat.stock_quantity) - goldUsed;
                    mockDb.update('materials', localMat.id, { stock_quantity: newStock });
                    mockDb.insert('material_transactions', {
                      ...payloadTx,
                      id: 'mt-' + Math.random().toString(36).substring(2, 9),
                      created_at: new Date().toISOString()
                    });
                  }
                }
              }

              // Deduct stock automatically on Material Allocation step completion
              const isAllocDept = jobToUpdate.department_id === 'd2222222-2222-2222-2222-222222222222';
              if (isAllocDept) {
                const qty = Number(item.quantity) || 1;
                const consumes: { material_id: string; quantity: number }[] = [];
                if (item.product_id === 'e1111111-1111-1111-1111-111111111111') {
                  consumes.push({ material_id: 'm-1', quantity: qty });
                  consumes.push({ material_id: 'm-3', quantity: qty * 4 });
                  consumes.push({ material_id: 'm-2', quantity: qty * 0.1 });
                } else if (item.product_id === 'e2222222-2222-2222-2222-222222222222') {
                  consumes.push({ material_id: 'm-4', quantity: qty * 25 });
                  consumes.push({ material_id: 'm-5', quantity: Number((qty * 0.2).toFixed(1)) });
                }
                for (const c of consumes) {
                  const payloadTx = {
                    material_id: c.material_id,
                    transaction_type: 'out',
                    quantity: c.quantity,
                    reference_id: item.id,
                    reference_type: 'order',
                    created_by: assignedEmployeeId || 'system'
                  };
                  try {
                    const { data: matData } = await supabase.from('materials').select('stock_quantity').eq('id', c.material_id).single();
                    if (matData) {
                      const newStock = Number(matData.stock_quantity) - c.quantity;
                      await supabase.from('materials').update({ stock_quantity: newStock }).eq('id', c.material_id);
                    }
                    await supabase.from('material_transactions').insert(cleanPayload(payloadTx));
                  } catch (e) {
                    console.warn('Failed online material transaction', e);
                  }
                  
                  // Keep local storage in sync
                  const localMaterials = mockDb.get('materials') || [];
                  const localMat = localMaterials.find((m: any) => m.id === c.material_id);
                  if (localMat) {
                    const newStock = Number(localMat.stock_quantity) - c.quantity;
                    mockDb.update('materials', localMat.id, { stock_quantity: newStock });
                    mockDb.insert('material_transactions', {
                      ...payloadTx,
                      id: 'mt-' + Math.random().toString(36).substring(2, 9),
                      created_at: new Date().toISOString()
                    });
                  }
                }
              }



              const { data: prodData } = await supabase.from('products').select('*').eq('id', item.product_id).single();
              const prod = prodData || mockDb.get('products').find(p => p.id === item.product_id);
              if (prod && prod.workflow_id) {
                const { data: steps } = await supabase.from('workflow_steps').select('*').eq('workflow_id', prod.workflow_id).order('step_number');
                let stepsList = steps || [];
                if (stepsList.length === 0) {
                  stepsList = mockDb.get('workflow_steps').filter(s => s.workflow_id === prod.workflow_id).sort((a, b) => a.step_number - b.step_number);
                }
                const currentStep = stepsList.find(s => s.id === jobToUpdate.workflow_step_id);
                if (currentStep && stepsList.length > 0) {
                  const nextStep = stepsList.find(s => s.step_number > currentStep.step_number);
                  if (nextStep) {
                    const { data: deptEmps } = await supabase.from('employees').select('id, name').eq('department_id', nextStep.department_id).eq('status', 'active');
                    let assignedId = null;
                    if (deptEmps && deptEmps.length > 0) {
                      const { data: activeJobs } = await supabase.from('production_jobs').select('assigned_employee_id').neq('status', 'completed');
                      const workloads = deptEmps.map(e => ({
                        id: e.id,
                        count: activeJobs ? activeJobs.filter(j => j.assigned_employee_id === e.id).length : 0
                      }));
                      workloads.sort((a, b) => a.count - b.count);
                      assignedId = workloads[0]?.id || null;
                    }

                    await supabase.from('production_jobs').insert(cleanPayload({
                      order_item_id: jobToUpdate.order_item_id,
                      workflow_step_id: nextStep.id,
                      department_id: nextStep.department_id,
                      assigned_employee_id: assignedId,
                      status: 'pending',
                      start_time: null,
                      completion_time: null,
                      duration_seconds: 0,
                      notes: `Stage auto-routed to ${computedDeptsList.find((d: any) => d.id === nextStep.department_id)?.name || 'next stage'}`,
                      assigned_at: assignedId ? new Date().toISOString() : null
                    }));
                  } else {
                    const { data: terminalStatus } = await supabase.from('statuses').select('id').eq('entity_type', 'order').eq('is_terminal', true).single();
                    await supabase.from('order_items').update({ status_id: terminalStatus?.id || 's-3' }).eq('id', jobToUpdate.order_item_id);
                    const { data: allOrderItems } = await supabase.from('order_items').select('*').eq('order_id', item.order_id);
                    if (allOrderItems && allOrderItems.every(i => i.status_id === (terminalStatus?.id || 's-3'))) {
                      await supabase.from('orders').update({ status_id: terminalStatus?.id || 's-3' }).eq('id', item.order_id);
                    }
                  }
                }
              }
            }
          }
          mockDb.update('production_jobs', jobId, updates);
          return data?.[0];
        } catch (e) {
          console.warn('Supabase advanceJob failed, using mockDb fallback', e);
        }
      }

      const updatedJob = mockDb.update('production_jobs', jobId, updates);
      if (status === 'completed') {
        const items = mockDb.get('order_items');
        const products = mockDb.get('products');
        const steps = mockDb.get('workflow_steps');
        const depts = mockDb.get('departments');
        const item = items.find(i => i.id === jobToUpdate.order_item_id);
        if (item) {
          // Deduct Gold Plating Compound stock automatically on Plating step completion offline
          const deptCode = depts.find((d: any) => d.id === jobToUpdate.department_id)?.code || '';
          if (deptCode === 'PLATE' && platingDetails) {
            const goldUsed = Number((platingDetails.weightAfter - platingDetails.weightBefore).toFixed(3));
            if (goldUsed > 0) {
              const localMaterials = mockDb.get('materials') || [];
              const localMat = localMaterials.find((m: any) => m.id === 'm-2');
              if (localMat) {
                const newStock = Number(localMat.stock_quantity) - goldUsed;
                mockDb.update('materials', localMat.id, { stock_quantity: newStock });
                mockDb.insert('material_transactions', {
                  id: 'mt-' + Math.random().toString(36).substring(2, 9),
                  material_id: 'm-2',
                  transaction_type: 'out',
                  quantity: goldUsed,
                  reference_id: item.id,
                  reference_type: 'order',
                  created_by: assignedEmployeeId || 'system',
                  created_at: new Date().toISOString()
                });
              }
            }
          }

          // Deduct stock automatically on Material Allocation step completion offline
          const isAllocDept = jobToUpdate.department_id === 'd2222222-2222-2222-2222-222222222222';
          if (isAllocDept) {
            const qty = Number(item.quantity) || 1;
            const consumes: { material_id: string; quantity: number }[] = [];
            if (item.product_id === 'e1111111-1111-1111-1111-111111111111') {
              consumes.push({ material_id: 'm-1', quantity: qty });
              consumes.push({ material_id: 'm-3', quantity: qty * 4 });
              consumes.push({ material_id: 'm-2', quantity: qty * 0.1 });
            } else if (item.product_id === 'e2222222-2222-2222-2222-222222222222') {
              consumes.push({ material_id: 'm-4', quantity: qty * 25 });
              consumes.push({ material_id: 'm-5', quantity: Number((qty * 0.2).toFixed(1)) });
            }
            for (const c of consumes) {
              const localMaterials = mockDb.get('materials') || [];
              const localMat = localMaterials.find((m: any) => m.id === c.material_id);
              if (localMat) {
                const newStock = Number(localMat.stock_quantity) - c.quantity;
                mockDb.update('materials', localMat.id, { stock_quantity: newStock });
                mockDb.insert('material_transactions', {
                  id: 'mt-' + Math.random().toString(36).substring(2, 9),
                  material_id: c.material_id,
                  transaction_type: 'out',
                  quantity: c.quantity,
                  reference_id: item.id,
                  reference_type: 'order',
                  created_by: assignedEmployeeId || 'system',
                  created_at: new Date().toISOString()
                });
              }
            }
          }


          const prod = products.find(p => p.id === item.product_id);
          if (prod && prod.workflow_id) {
            const currentStep = steps.find(s => s.id === jobToUpdate.workflow_step_id);
            if (currentStep) {
              const nextStep = steps
                .filter(s => s.workflow_id === prod.workflow_id && s.step_number > currentStep.step_number)
                .sort((a, b) => a.step_number - b.step_number)[0];
              
              if (nextStep) {
                const deptEmps = mockDb.get('employees').filter(e => e.department_id === nextStep.department_id && e.status === 'active');
                let assignedId = null;
                if (deptEmps.length > 0) {
                  const activeJobs = mockDb.get('production_jobs').filter(j => j.status !== 'completed');
                  const workloads = deptEmps.map(e => ({
                    id: e.id,
                    count: activeJobs.filter(j => j.assigned_employee_id === e.id).length
                  }));
                  workloads.sort((a, b) => a.count - b.count);
                  assignedId = workloads[0]?.id || null;
                }

                mockDb.insert('production_jobs', {
                  order_item_id: jobToUpdate.order_item_id,
                  workflow_step_id: nextStep.id,
                  department_id: nextStep.department_id,
                  assigned_employee_id: assignedId,
                  status: 'pending',
                  start_time: null,
                  completion_time: null,
                  duration_seconds: 0,
                  notes: `Stage auto-routed to ${depts.find(d => d.id === nextStep.department_id)?.name || 'next stage'}`,
                  assigned_at: assignedId ? new Date().toISOString() : null
                });
              } else {
                const terminalStatus = mockDb.get('statuses').find(s => s.entity_type === 'order' && s.is_terminal);
                mockDb.update('order_items', item.id, { status_id: terminalStatus?.id || 's-3' });
                const allOrderItems = mockDb.get('order_items').filter(i => i.order_id === item.order_id);
                const activeItems = allOrderItems.filter(i => i.status_id !== (terminalStatus?.id || 's-3'));
                if (activeItems.length === 0) {
                  mockDb.update('orders', item.order_id, { status_id: terminalStatus?.id || 's-3' });
                }
              }
            }
          }
        }
      }
      return updatedJob;
    }
  },

  // INVENTORY & TRANSACTIONS
  inventory: {
    list: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('materials').select('*');
        if (error) throw error;
        return data;
      }
      return mockDb.get('materials');
    },
    save: async (mat: any) => {
      if (supabase) {
        const { data, error } = await supabase.from('materials').upsert(cleanPayload(mat)).select();
        if (error) throw error;
        await client.releaseHeldOrders();
        return data[0];
      }
      const saved = mat.id ? mockDb.update('materials', mat.id, mat) : mockDb.insert('materials', mat);
      await client.releaseHeldOrders();
      return saved;
    },
    transact: async (transaction: any) => {
      // Performs stock modification + writes log ledger
      if (supabase) {
        // Real Supabase backend transaction/RPC would be triggered here
        const { data: txData, error: txErr } = await supabase.from('material_transactions').insert(cleanPayload(transaction)).select();
        if (txErr) throw txErr;

        // Fetch current material and adjust stock quantity
        const { data: mat } = await supabase.from('materials').select('stock_quantity').eq('id', transaction.material_id).single();
        if (mat) {
          const offset = transaction.transaction_type === 'in' || transaction.transaction_type === 'adjustment' && transaction.quantity > 0 ? Number(transaction.quantity) : -Number(Math.abs(transaction.quantity));
          const newQty = Number(mat.stock_quantity) + offset;
          await supabase.from('materials').update({ stock_quantity: newQty }).eq('id', transaction.material_id);
        }
        await client.releaseHeldOrders();
        return txData[0];
      }

      const materials = mockDb.get('materials');
      const mat = materials.find(m => m.id === transaction.material_id);
      if (!mat) throw new Error('Material not found');

      const isAddition = transaction.transaction_type === 'in' || (transaction.transaction_type === 'adjustment' && transaction.quantity > 0);
      const qtyChange = Number(transaction.quantity);
      
      const newStock = isAddition 
        ? Number(mat.stock_quantity) + qtyChange 
        : Number(mat.stock_quantity) - Math.abs(qtyChange);

      mockDb.update('materials', mat.id, { stock_quantity: newStock });
      
      const savedTx = mockDb.insert('material_transactions', {
        ...transaction,
        created_at: new Date().toISOString()
      });
      await client.releaseHeldOrders();
      return savedTx;
    },
    listTransactions: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('material_transactions').select('*, materials(*), profiles(*)');
        if (error) throw error;
        return data;
      }
      const txs = mockDb.get('material_transactions');
      const materials = mockDb.get('materials');
      const employees = mockDb.get('employees');

      return txs.map(t => ({
        ...t,
        materials: materials.find(m => m.id === t.material_id),
        profiles: employees.find(e => e.id === t.created_by)
      })).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
  },

  // QUALITY CONTROL & REWORK QUEUE
  qc: {
    listInspections: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('quality_inspections').select('*, production_jobs(*), profiles(*)');
        if (error) throw error;
        return data;
      }
      const inspections = mockDb.get('quality_inspections');
      const jobs = mockDb.get('production_jobs');
      const employees = mockDb.get('employees');
      return inspections.map(i => ({
        ...i,
        production_jobs: jobs.find(j => j.id === i.production_job_id),
        profiles: employees.find(e => e.id === i.inspector_id)
      }));
    },
    logInspection: async (inspection: any, reworkInstructions?: string, reworkStepId?: string) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('quality_inspections').insert(cleanPayload(inspection)).select();
          if (error) throw error;
          
          const { data: jobData } = await supabase.from('production_jobs').select('*').eq('id', inspection.production_job_id).single();
          const job = jobData || mockDb.get('production_jobs').find(j => j.id === inspection.production_job_id);
          
          if (job) {
            const { data: itemData } = await supabase.from('order_items').select('product_id, order_id').eq('id', job.order_item_id).single();
            const item = itemData || mockDb.get('order_items').find(i => i.id === job.order_item_id);
            if (item) {
              const { data: prodData } = await supabase.from('products').select('*').eq('id', item.product_id).single();
              const prod = prodData || mockDb.get('products').find(p => p.id === item.product_id);
              if (prod && prod.workflow_id) {
                const { data: steps } = await supabase.from('workflow_steps').select('*').eq('workflow_id', prod.workflow_id).order('step_number');
                let stepsList = steps || [];
                if (stepsList.length === 0) {
                  stepsList = mockDb.get('workflow_steps').filter(s => s.workflow_id === prod.workflow_id).sort((a, b) => a.step_number - b.step_number);
                }
                const currentStep = stepsList.find(s => s.id === job.workflow_step_id);
                
                if (inspection.result === 'failed') {
                  // Mark inspection job as completed
                  await supabase.from('production_jobs').update({ status: 'completed', completion_time: new Date().toISOString() }).eq('id', inspection.production_job_id);
                  mockDb.update('production_jobs', job.id, { status: 'completed', completion_time: new Date().toISOString() });
                  
                  if (currentStep && stepsList.length > 0) {
                    const prevStep = reworkStepId 
                      ? stepsList.find(s => s.id === reworkStepId)
                      : stepsList.slice().reverse().find(s => s.step_number < currentStep.step_number);
                    if (prevStep) {
                      const reworkJobPayload = {
                        order_item_id: job.order_item_id,
                        workflow_step_id: prevStep.id,
                        department_id: prevStep.department_id,
                        assigned_employee_id: null,
                        status: 'rework',
                        start_time: null,
                        completion_time: null,
                        duration_seconds: 0,
                        notes: `Rework needed: ${inspection.remarks || 'QC Audit Failed'}`
                      };
                      await supabase.from('production_jobs').insert(cleanPayload(reworkJobPayload));
                      mockDb.insert('production_jobs', reworkJobPayload);
                    }
                  }
                  
                  await supabase.from('rework_logs').insert({
                    production_job_id: inspection.production_job_id,
                    reason: inspection.remarks || 'QC Fail',
                    instructions: reworkInstructions || 'Perform detailed verification'
                  });
                  mockDb.insert('rework_logs', {
                    production_job_id: inspection.production_job_id,
                    reason: inspection.remarks || 'QC Fail',
                    instructions: reworkInstructions || 'Perform detailed verification',
                    resolved: false
                  });
                  
                } else if (inspection.result === 'passed') {
                  await supabase.from('production_jobs').update({ 
                    status: 'completed',
                    completion_time: new Date().toISOString()
                  }).eq('id', inspection.production_job_id);
                  mockDb.update('production_jobs', job.id, { status: 'completed', completion_time: new Date().toISOString() });
                  
                  // Auto-resolve any active rework logs for this order item
                  try {
                    const { data: rwLogs } = await supabase.from('rework_logs').select('*, production_jobs(*)').eq('resolved', false);
                    if (rwLogs) {
                      for (const r of rwLogs) {
                        if (r.production_jobs?.order_item_id === job.order_item_id) {
                          await supabase.from('rework_logs').update({ resolved: true }).eq('id', r.id);
                        }
                      }
                    }
                  } catch (e) {}

                  // Keep mock DB in sync
                  const localReworks = mockDb.get('rework_logs') || [];
                  const allLocalJobs = mockDb.get('production_jobs') || [];
                  localReworks.forEach((r: any) => {
                    if (!r.resolved) {
                      const rJob = allLocalJobs.find((j: any) => j.id === r.production_job_id);
                      if (rJob && rJob.order_item_id === job.order_item_id) {
                        mockDb.update('rework_logs', r.id, { resolved: true });
                      }
                    }
                  });
                  
                  if (currentStep && stepsList.length > 0) {
                    const nextStep = stepsList.find(s => s.step_number > currentStep.step_number);
                    if (nextStep) {
                      const nextJobPayload = {
                        order_item_id: job.order_item_id,
                        workflow_step_id: nextStep.id,
                        department_id: nextStep.department_id,
                        assigned_employee_id: null,
                        status: 'pending',
                        start_time: null,
                        completion_time: null,
                        duration_seconds: 0,
                        notes: `Next stage after completing ${currentStep.step_number}`
                      };
                      await supabase.from('production_jobs').insert(cleanPayload(nextJobPayload));
                      mockDb.insert('production_jobs', nextJobPayload);
                    } else {
                      const { data: terminalStatus } = await supabase.from('statuses').select('id').eq('entity_type', 'order').eq('is_terminal', true).single();
                      await supabase.from('order_items').update({ status_id: terminalStatus?.id || 's-3' }).eq('id', job.order_item_id);
                      mockDb.update('order_items', item.id, { status_id: terminalStatus?.id || 's-3' });
                      const { data: allOrderItems } = await supabase.from('order_items').select('*').eq('order_id', item.order_id);
                      const localOrderItems = mockDb.get('order_items').filter(i => i.order_id === item.order_id);
                      if ((allOrderItems && allOrderItems.every(i => i.status_id === (terminalStatus?.id || 's-3'))) || localOrderItems.every(i => i.status_id === (terminalStatus?.id || 's-3'))) {
                        await supabase.from('orders').update({ status_id: terminalStatus?.id || 's-3' }).eq('id', item.order_id);
                        mockDb.update('orders', item.order_id, { status_id: terminalStatus?.id || 's-3' });
                      }
                    }
                  }
                }
              }
            }
          }
          return data[0];
        } catch (e) {
          console.warn('Supabase logInspection failed, using mockDb fallback', e);
        }
      }

      const savedInspection = mockDb.insert('quality_inspections', inspection);
      const job = mockDb.get('production_jobs').find(j => j.id === inspection.production_job_id);
      if (job) {
        const items = mockDb.get('order_items');
        const products = mockDb.get('products');
        const steps = mockDb.get('workflow_steps');
        const item = items.find(i => i.id === job.order_item_id);
        const prod = item ? products.find(p => p.id === item.product_id) : null;
        
        if (prod && prod.workflow_id) {
          const currentStep = steps.find(s => s.id === job.workflow_step_id);
          if (currentStep) {
            const stepsList = steps.filter(s => s.workflow_id === prod.workflow_id).sort((a, b) => a.step_number - b.step_number);
            
            if (inspection.result === 'failed') {
              mockDb.update('production_jobs', job.id, { status: 'completed', completion_time: new Date().toISOString() });
              const prevStep = reworkStepId 
                ? stepsList.find(s => s.id === reworkStepId)
                : stepsList.slice().reverse().find(s => s.step_number < currentStep.step_number);
              if (prevStep) {
                mockDb.insert('production_jobs', {
                  order_item_id: job.order_item_id,
                  workflow_step_id: prevStep.id,
                  department_id: prevStep.department_id,
                  assigned_employee_id: null,
                  status: 'rework',
                  start_time: null,
                  completion_time: null,
                  duration_seconds: 0,
                  notes: `Rework needed: ${inspection.remarks || 'QC Audit Failed'}`
                });
              }
              mockDb.insert('rework_logs', {
                production_job_id: inspection.production_job_id,
                reason: inspection.remarks || 'QC Fail',
                instructions: reworkInstructions || 'Perform detailed verification',
                resolved: false
              });
            } else if (inspection.result === 'passed') {
              mockDb.update('production_jobs', job.id, { status: 'completed', completion_time: new Date().toISOString() });
              
              // Auto-resolve any active rework logs for this order item
              const localReworks = mockDb.get('rework_logs') || [];
              const allLocalJobs = mockDb.get('production_jobs') || [];
              localReworks.forEach((r: any) => {
                if (!r.resolved) {
                  const rJob = allLocalJobs.find((j: any) => j.id === r.production_job_id);
                  if (rJob && rJob.order_item_id === job.order_item_id) {
                    mockDb.update('rework_logs', r.id, { resolved: true });
                  }
                }
              });

              const nextStep = stepsList.find(s => s.step_number > currentStep.step_number);
              if (nextStep) {
                mockDb.insert('production_jobs', {
                  order_item_id: job.order_item_id,
                  workflow_step_id: nextStep.id,
                  department_id: nextStep.department_id,
                  assigned_employee_id: null,
                  status: 'pending',
                  start_time: null,
                  completion_time: null,
                  duration_seconds: 0,
                  notes: `Next stage after completing ${currentStep.step_number}`
                });
              } else {
                const terminalStatus = mockDb.get('statuses').find(s => s.entity_type === 'order' && s.is_terminal);
                if (item) {
                  mockDb.update('order_items', item.id, { status_id: terminalStatus?.id || 's-3' });
                  const allOrderItems = mockDb.get('order_items').filter(i => i.order_id === item.order_id);
                  const activeItems = allOrderItems.filter(i => i.status_id !== (terminalStatus?.id || 's-3'));
                  if (activeItems.length === 0) {
                    mockDb.update('orders', item.order_id, { status_id: terminalStatus?.id || 's-3' });
                  }
                }
              }
            }
          }
        }
      }
      return savedInspection;
    },
    listRework: async () => {
      if (supabase) {
        const { data, error } = await supabase.from('rework_logs').select('*, production_jobs(*, order_items(*, products(*)))');
        if (error) throw error;
        return data;
      }
      const logs = mockDb.get('rework_logs');
      const jobs = mockDb.get('production_jobs');
      const items = mockDb.get('order_items');
      const products = mockDb.get('products');

      return logs.map(l => {
        const job = jobs.find(j => j.id === l.production_job_id);
        const item = job ? items.find(i => i.id === job.order_item_id) : null;
        const product = item ? products.find(p => p.id === item.product_id) : null;

        return {
          ...l,
          production_jobs: job ? {
            ...job,
            order_items: item ? { ...item, products: product } : null
          } : null
        };
      });
    },
    resolveRework: async (reworkId: string, notes: string) => {
      if (supabase) {
        await supabase.from('rework_logs').update({ resolved: true }).eq('id', reworkId);
        // Find job and reset status to in_progress only if no other active jobs exist for this item
        const { data: rw } = await supabase.from('rework_logs').select('production_job_id').eq('id', reworkId).single();
        if (rw) {
          const { data: oldJob } = await supabase.from('production_jobs').select('*').eq('id', rw.production_job_id).single();
          if (oldJob) {
            const { data: activeJobs } = await supabase.from('production_jobs')
              .select('id')
              .eq('order_item_id', oldJob.order_item_id)
              .neq('status', 'completed');
            
            if (!activeJobs || activeJobs.length === 0) {
              await supabase.from('production_jobs').update({ status: 'in_progress', notes: `Rework Resolved: ${notes}` }).eq('id', rw.production_job_id);
            }
          }
        }
        return;
      }

      const rw = mockDb.update('rework_logs', reworkId, { resolved: true });
      if (rw) {
        const oldJob = mockDb.get('production_jobs').find((j: any) => j.id === rw.production_job_id);
        if (oldJob) {
          const activeJobs = mockDb.get('production_jobs').filter((j: any) => j.order_item_id === oldJob.order_item_id && j.status !== 'completed');
          if (activeJobs.length === 0) {
            mockDb.update('production_jobs', rw.production_job_id, { status: 'in_progress', notes: `Rework Resolved: ${notes}` });
          }
        }
      }
    }
  },

  // PACKING & DISPATCH
  dispatch: {
    list: async () => {
      if (supabase) {
        try {
          const { data: allOrders } = await supabase.from('orders').select('*');
          const { data: existingPD } = await supabase.from('packing_dispatch').select('*');
          
          if (allOrders && existingPD) {
            const missingOrders = allOrders.filter(o => !existingPD.some(p => p.order_id === o.id));
            if (missingOrders.length > 0) {
              const newPDRecords = missingOrders.map(o => cleanPayload({
                order_id: o.id,
                packing_status: 'pending',
                packaging_details: '',
                courier_name: '',
                tracking_number: '',
                delivery_status: 'pending',
                dispatch_date: null
              }));
              await supabase.from('packing_dispatch').insert(newPDRecords);
            }
          }
          
          const { data, error } = await supabase.from('packing_dispatch').select('*, orders(*, customers(*))');
          if (error) throw error;
          return data;
        } catch (e) {
          console.warn('Supabase dispatch.list failed, using mockDb fallback', e);
        }
      }
      const packing = mockDb.get('packing_dispatch') || [];
      const orders = mockDb.get('orders') || [];
      const customers = mockDb.get('customers') || [];
      
      const missingOrders = orders.filter(o => !packing.some(p => p.order_id === o.id));
      if (missingOrders.length > 0) {
        missingOrders.forEach(o => {
          const newPD = {
            id: 'pd-' + Math.random().toString(36).substring(2, 9),
            order_id: o.id,
            packing_status: 'pending',
            packaging_details: '',
            courier_name: '',
            tracking_number: '',
            delivery_status: 'pending',
            dispatch_date: null
          };
          packing.push(newPD);
          mockDb.insert('packing_dispatch', newPD);
        });
      }
      
      return packing.map(p => {
        const order = orders.find(o => o.id === p.order_id);
        return {
          ...p,
          orders: order ? { ...order, customers: customers.find(c => c.id === order.customer_id) } : null
        };
      });
    },
    save: async (disp: any) => {
      if (supabase) {
        const { data, error } = await supabase.from('packing_dispatch').upsert(cleanPayload(disp)).select();
        if (error) throw error;
        return data[0];
      }
      return disp.id ? mockDb.update('packing_dispatch', disp.id, disp) : mockDb.insert('packing_dispatch', disp);
    }
  },

  designations: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('designations').select('*').order('level', { ascending: false });
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('designations').sort((a: any, b: any) => b.level - a.level);
    },
    save: async (desig: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('designations').upsert(cleanPayload(desig)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return desig.id ? mockDb.update('designations', desig.id, desig) : mockDb.insert('designations', desig);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('designations').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('designations', id);
    }
  },

  roles: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('roles').select('*');
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('roles');
    },
    save: async (role: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('roles').upsert(cleanPayload(role)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return role.id ? mockDb.update('roles', role.id, role) : mockDb.insert('roles', role);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('roles').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('roles', id);
    }
  },

  skills: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('skills').select('*').order('name');
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('skills').sort((a: any, b: any) => a.name.localeCompare(b.name));
    },
    save: async (skill: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('skills').upsert(cleanPayload(skill)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return skill.id ? mockDb.update('skills', skill.id, skill) : mockDb.insert('skills', skill);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('skills').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('skills', id);
    }
  },

  shifts: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('shifts').select('*');
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('shifts');
    },
    save: async (shift: any) => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('shifts').upsert(cleanPayload(shift)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return shift.id ? mockDb.update('shifts', shift.id, shift) : mockDb.insert('shifts', shift);
    },
    delete: async (id: string) => {
      if (supabase) {
        try {
          const { error } = await supabase.from('shifts').delete().eq('id', id);
          if (!error) return;
        } catch (e) {}
      }
      mockDb.delete('shifts', id);
    }
  },

  activityLogs: {
    list: async () => {
      if (supabase) {
        try {
          const { data, error } = await supabase.from('employee_activity_logs').select('*').order('created_at', { ascending: false });
          if (!error && data) return data;
        } catch (e) {}
      }
      return mockDb.get('activity_logs').sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },
    log: async (employeeId: string, actionType: string, details: string, performedBy = 'System Admin') => {
      const logItem = { employee_id: employeeId, action_type: actionType, details, performed_by: performedBy };
      if (supabase) {
        try {
          const { data, error } = await supabase.from('employee_activity_logs').insert(cleanPayload(logItem)).select();
          if (!error && data?.[0]) return data[0];
        } catch (e) {}
      }
      return mockDb.insert('activity_logs', logItem);
    }
  }
};
