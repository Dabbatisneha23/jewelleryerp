import { create } from 'zustand';
import { client, mockDb } from './supabase';

interface AppState {
  theme: 'dark' | 'light';
  currentTab: string;
  isOnline: boolean;
  loading: boolean;
  error: string | null;
  syncQueue: any[];

  // Data cache
  departments: any[];
  categories: any[];
  workflows: any[];
  statuses: any[];
  employees: any[];
  designations: any[];
  roles: any[];
  skills: any[];
  shifts: any[];
  activityLogs: any[];
  products: any[];
  customers: any[];
  suppliers: any[];
  orders: any[];
  jobs: any[];
  materials: any[];
  transactions: any[];
  rework: any[];
  dispatchList: any[];
  attendance: any[];
  notifications: any[];
  unreadNotificationsCount: number;
  activeEmployeeId: string;
  activeDeptId: string;

  // Login session
  isLoggedIn: boolean;
  loggedInUser: any | null;
  login: (username: string, password?: string, rememberMe?: boolean) => Promise<boolean>;
  logout: () => void;

  // Actions
  toggleTheme: () => void;
  setCurrentTab: (tab: string) => void;
  setOnlineStatus: (status: boolean) => void;
  initialize: () => Promise<void>;
  refreshCache: () => Promise<void>;
  checkInEmployee: (employeeId: string) => Promise<void>;
  checkOutEmployee: () => Promise<void>;
  saveAttendance: (att: any) => Promise<void>;
  deleteAttendance: (id: string) => Promise<void>;
  addNotification: (title: string, desc: string, type: 'task' | 'alert') => void;
  markNotificationsRead: () => void;
  
  // Dynamic Config Actions
  saveDepartment: (dept: any) => Promise<void>;
  deleteDepartment: (id: string) => Promise<void>;
  saveCategory: (cat: any) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveWorkflow: (wf: any, steps: any[]) => Promise<void>;
  deleteWorkflow: (id: string) => Promise<void>;
  saveStatus: (status: any) => Promise<void>;
  deleteStatus: (id: string) => Promise<void>;
  saveEmployee: (emp: any) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  toggleEmployeeStatus: (id: string) => Promise<void>;
  resetEmployeePassword: (id: string) => Promise<void>;

  // Employee Master Config Actions
  saveDesignation: (desig: any) => Promise<void>;
  deleteDesignation: (id: string) => Promise<void>;
  saveRole: (role: any) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;
  saveSkill: (skill: any) => Promise<void>;
  deleteSkill: (id: string) => Promise<void>;
  saveShift: (shift: any) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  logActivity: (employeeId: string, actionType: string, details: string) => Promise<void>;

  // Business Pipeline Actions
  saveProduct: (prod: any) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveCustomer: (cust: any) => Promise<void>;
  saveSupplier: (sup: any) => Promise<void>;
  createOrder: (order: any, items: any[]) => Promise<any>;
  deleteOrder: (id: string) => Promise<void>;
  advanceJob: (jobId: string, status: string, notes?: string, employeeId?: string, platingDetails?: { weightBefore: number; weightAfter: number; microns: number }) => Promise<void>;
  recordInspection: (inspection: any, reworkInstructions?: string, reworkStepId?: string) => Promise<void>;
  resolveRework: (reworkId: string, notes: string) => Promise<void>;
  saveDispatch: (disp: any) => Promise<void>;

  // Inventory Actions
  saveMaterial: (mat: any) => Promise<void>;
  transactMaterial: (tx: any) => Promise<void>;

  // PWA Sync Queues
  queueOfflineAction: (actionType: string, payload: any) => void;
  processSyncQueue: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => {
  // Sync state event listener for LocalMock reactive updates
  window.addEventListener('db-update', () => {
    get().refreshCache();
  });

  return {
    theme: (localStorage.getItem('erp_theme') as 'dark' | 'light') || 'dark',
    currentTab: 'dashboard',
    isOnline: navigator.onLine,
    loading: false,
    error: null,
    syncQueue: JSON.parse(localStorage.getItem('erp_sync_queue') || '[]'),

    departments: [],
    categories: [],
    workflows: [],
    statuses: [],
    employees: [],
    designations: [],
    roles: [],
    skills: [],
    shifts: [],
    activityLogs: [],
    products: [],
    customers: [],
    suppliers: [],
    orders: [],
    jobs: [],
    materials: [],
    transactions: [],
    rework: [],
    dispatchList: [],
    attendance: [],
    notifications: JSON.parse(localStorage.getItem('erp_notifications') || '[]'),
    unreadNotificationsCount: Number(localStorage.getItem('erp_unread_notifications_count') || '0'),
    activeEmployeeId: localStorage.getItem('erp_active_employee_id') || '',
    activeDeptId: localStorage.getItem('erp_active_dept_id') || '',

    isLoggedIn: localStorage.getItem('erp_is_logged_in') === 'true',
    loggedInUser: JSON.parse(localStorage.getItem('erp_logged_in_user') || 'null'),

    toggleTheme: () => {
      const nextTheme = get().theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('erp_theme', nextTheme);
      document.documentElement.className = nextTheme === 'light' ? 'light-theme' : '';
      set({ theme: nextTheme });
    },

    setCurrentTab: (tab) => set({ currentTab: tab }),

    setOnlineStatus: (status) => {
      set({ isOnline: status });
      if (status) {
        get().processSyncQueue();
      }
    },

    checkInEmployee: async (employeeId) => {
      const emp = get().employees.find(e => e.id === employeeId);
      if (emp) {
        const activeDeptId = emp.department_id || '';
        localStorage.setItem('erp_active_employee_id', employeeId);
        localStorage.setItem('erp_active_dept_id', activeDeptId);
        set({ activeEmployeeId: employeeId, activeDeptId });
        
        await client.employees.save({ 
          ...emp, 
          is_checked_in: true, 
          last_check_in: new Date().toISOString() 
        });
        
        await client.activityLogs.log(employeeId, 'Check In', 'Checked in at Worker Floor Station');
        await get().refreshCache();
      }
    },

    checkOutEmployee: async () => {
      const employeeId = get().activeEmployeeId;
      if (employeeId) {
        const emp = get().employees.find(e => e.id === employeeId);
        localStorage.removeItem('erp_active_employee_id');
        localStorage.removeItem('erp_active_dept_id');
        set({ activeEmployeeId: '', activeDeptId: '' });
        
        if (emp) {
          await client.employees.save({ 
            ...emp, 
            is_checked_in: false, 
            last_check_out: new Date().toISOString() 
          });
        }
        
        await client.activityLogs.log(employeeId, 'Check Out', 'Checked out from Worker Floor Station');
        await get().refreshCache();
      }
    },

    saveAttendance: async (att: any) => {
      set({ loading: true });
      try {
        await client.attendance.save(att);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteAttendance: async (id: string) => {
      set({ loading: true });
      try {
        await client.attendance.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    initialize: async () => {
      document.documentElement.className = get().theme === 'light' ? 'light-theme' : '';
      await get().refreshCache();
      
      const savedUser = localStorage.getItem('erp_logged_in_user');
      if (savedUser) {
        set({
          isLoggedIn: localStorage.getItem('erp_is_logged_in') === 'true',
          loggedInUser: JSON.parse(savedUser)
        });
      }
    },

    login: async (email, password, rememberMe = true) => {
      // 1. Global Admin credentials
      if (email === 'jewelleryerp@gmail.com' && password === '123456') {
        const adminProfile = {
          id: 'admin-global',
          name: 'Jewel Admin',
          email: 'jewelleryerp@gmail.com',
          role: 'Super Admin'
        };
        if (rememberMe) {
          localStorage.setItem('erp_is_logged_in', 'true');
          localStorage.setItem('erp_logged_in_user', JSON.stringify(adminProfile));
        } else {
          localStorage.removeItem('erp_is_logged_in');
          localStorage.removeItem('erp_logged_in_user');
        }
        
        set({ 
          isLoggedIn: true, 
          loggedInUser: adminProfile,
          currentTab: 'dashboard'
        });
        return true;
      }

      // 2. Check in employees list
      const emps = get().employees;
      const cleanEmail = email.toLowerCase().trim();
      const prefix = cleanEmail.split('@')[0];
      const emp = emps.find(e => 
        (e.email && e.email.toLowerCase().includes(prefix)) || 
        (e.username && e.username.toLowerCase() === prefix)
      );

      if (emp && (password === '123456' || !password)) {
        const userProfile = {
          id: emp.id,
          name: emp.name,
          email: emp.email || `${emp.username}@jewelleryerp.com`,
          role: emp.role,
          employee_id: emp.id
        };

        if (rememberMe) {
          localStorage.setItem('erp_is_logged_in', 'true');
          localStorage.setItem('erp_logged_in_user', JSON.stringify(userProfile));
        } else {
          localStorage.removeItem('erp_is_logged_in');
          localStorage.removeItem('erp_logged_in_user');
        }

        const getLandingTab = (empRecord: any) => {
          if (empRecord.landing_tab) return empRecord.landing_tab;
          const r = empRecord.role.toLowerCase();
          if (r.includes('admin') || r.includes('production manager')) return 'dashboard';
          return 'personal_dashboard';
        };

        const landingTab = getLandingTab(emp);

        set({
          isLoggedIn: true,
          loggedInUser: userProfile,
          currentTab: landingTab
        });
        return true;
      }

      return false;
    },

    logout: () => {
      localStorage.removeItem('erp_is_logged_in');
      localStorage.removeItem('erp_logged_in_user');
      localStorage.removeItem('erp_active_employee_id');
      localStorage.removeItem('erp_active_dept_id');
      set({ 
        isLoggedIn: false, 
        loggedInUser: null,
        activeEmployeeId: '',
        activeDeptId: '',
        currentTab: 'dashboard'
      });
    },

    addNotification: (title, desc, type) => {
      const current = get().notifications;
      const newNotif = {
        id: 'notif-' + Math.random().toString(36).substring(2, 9),
        title,
        desc,
        type,
        created_at: new Date().toISOString(),
        read: false
      };
      const updated = [newNotif, ...current];
      localStorage.setItem('erp_notifications', JSON.stringify(updated));
      const unreadCount = get().unreadNotificationsCount + 1;
      localStorage.setItem('erp_unread_notifications_count', String(unreadCount));
      set({
        notifications: updated,
        unreadNotificationsCount: unreadCount
      });
    },

    markNotificationsRead: () => {
      const updated = get().notifications.map(n => ({ ...n, read: true }));
      localStorage.setItem('erp_notifications', JSON.stringify(updated));
      localStorage.setItem('erp_unread_notifications_count', '0');
      set({
        notifications: updated,
        unreadNotificationsCount: 0
      });
    },

    refreshCache: async () => {
      set({ loading: true, error: null });
      try {
        const safeCall = async (fn: () => Promise<any>, fallback: any) => {
          try {
            const res = await fn();
            return res !== undefined && res !== null ? res : fallback;
          } catch (e) {
            console.warn('API query failed, falling back to mockDb:', e);
            return fallback;
          }
        };

        const depts = await safeCall(() => client.departments.list(), mockDb.get('departments'));
        const cats = await safeCall(() => client.categories.list(), mockDb.get('categories'));
        const wfs = await safeCall(() => client.workflows.list(), mockDb.get('workflows'));
        const stats = await safeCall(() => client.statuses.list(), mockDb.get('statuses'));
        const loadedEmps = await safeCall(() => client.employees.list(), mockDb.get('employees'));
        let emps = loadedEmps;
        const hasRajeshAsAdmin = emps.some((e: any) => e.name === 'Rajesh Kumar' && e.role === 'Super Admin');
        const hasSuperAdmin = emps.some((e: any) => e.role === 'Super Admin');
        if (hasRajeshAsAdmin || !hasSuperAdmin) {
          emps = emps.map((e: any) => {
            if (e.name === 'Rajesh Kumar') {
              return { ...e, role: 'HR', username: 'rajesh.hr' };
            }
            return e;
          });
          if (!emps.some((e: any) => e.id === 'e-0')) {
            emps.unshift({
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
            });
          }
          mockDb.save('employees', emps);
        }
        const desigs = await safeCall(() => client.designations.list(), mockDb.get('designations'));
        const rls = await safeCall(() => client.roles.list(), mockDb.get('roles'));
        const skls = await safeCall(() => client.skills.list(), mockDb.get('skills'));
        const shfts = await safeCall(() => client.shifts.list(), mockDb.get('shifts'));
        const logs = await safeCall(() => client.activityLogs.list(), mockDb.get('employee_activity_logs'));
        const prods = await safeCall(() => client.products.list(), mockDb.get('products'));
        const custs = await safeCall(() => client.customers.list(), mockDb.get('customers'));
        const sups = await safeCall(() => client.suppliers.list(), mockDb.get('suppliers'));
        const ords = await safeCall(() => client.orders.list(), mockDb.get('orders'));
        const jbs = await safeCall(() => client.production.listJobs(), mockDb.get('production_jobs'));
        const mats = await safeCall(() => client.inventory.list(), mockDb.get('materials'));
        const txs = await safeCall(() => client.inventory.listTransactions(), mockDb.get('material_transactions'));
        const rwk = await safeCall(() => client.qc.listRework(), mockDb.get('rework_logs'));
        const disp = await safeCall(() => client.dispatch.list(), mockDb.get('packing_dispatch'));
        const att = await safeCall(() => client.attendance.list(), mockDb.get('attendance'));

        // Load active check-in session from local storage or fallback to Supabase
        const activeEmp = emps.find((e: any) => e.is_checked_in);
        const savedEmpId = localStorage.getItem('erp_active_employee_id') || '';
        
        let newActiveEmpId = '';
        let newActiveDeptId = '';
        
        if (savedEmpId) {
          const currentLocal = emps.find((e: any) => e.id === savedEmpId);
          if (currentLocal) {
            newActiveEmpId = currentLocal.id;
            newActiveDeptId = currentLocal.department_id || '';
          } else {
            localStorage.removeItem('erp_active_employee_id');
            localStorage.removeItem('erp_active_dept_id');
          }
        } else if (activeEmp) {
          newActiveEmpId = activeEmp.id;
          newActiveDeptId = activeEmp.department_id || '';
          localStorage.setItem('erp_active_employee_id', activeEmp.id);
          localStorage.setItem('erp_active_dept_id', activeEmp.department_id || '');
        }

        set({
          departments: depts,
          categories: cats,
          workflows: wfs,
          statuses: stats,
          employees: emps,
          designations: desigs,
          roles: rls,
          skills: skls,
          shifts: shfts,
          activityLogs: logs,
          products: prods,
          customers: custs,
          suppliers: sups,
          orders: ords,
          jobs: jbs,
          materials: mats,
          transactions: txs,
          rework: rwk.filter((r: any) => !r.resolved),
          dispatchList: disp,
          attendance: att,
          activeEmployeeId: newActiveEmpId,
          activeDeptId: newActiveDeptId,
          loading: false
        });
      } catch (err: any) {
        console.warn('Cache refresh encountered missing table or network error:', err);
        set({ loading: false });
      }
    },

    // CONFIG CONTROLS
    saveDepartment: async (dept) => {
      set({ loading: true });
      try {
        await client.departments.save(dept);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteDepartment: async (id) => {
      set({ loading: true });
      try {
        await client.departments.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveCategory: async (cat) => {
      set({ loading: true });
      try {
        await client.categories.save(cat);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteCategory: async (id) => {
      set({ loading: true });
      try {
        await client.categories.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveWorkflow: async (wf, steps) => {
      set({ loading: true });
      try {
        await client.workflows.save(wf, steps);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteWorkflow: async (id) => {
      set({ loading: true });
      try {
        await client.workflows.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveStatus: async (status) => {
      set({ loading: true });
      try {
        await client.statuses.save(status);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteStatus: async (id) => {
      set({ loading: true });
      try {
        await client.statuses.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveEmployee: async (emp) => {
      set({ loading: true });
      try {
        const isNew = !emp.id;
        const saved = await client.employees.save(emp);
        await client.activityLogs.log(saved.id || 'emp', isNew ? 'Employee Created' : 'Employee Profile Updated', `Details saved for ${emp.name}`);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteEmployee: async (id) => {
      set({ loading: true });
      try {
        await client.employees.save({ id, status: 'inactive' });
        await client.activityLogs.log(id, 'Employee Deactivated', 'Account status set to inactive');
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    toggleEmployeeStatus: async (id) => {
      set({ loading: true });
      try {
        const emp = get().employees.find(e => e.id === id);
        if (emp) {
          const nextStatus = emp.status === 'active' ? 'inactive' : 'active';
          await client.employees.save({ ...emp, status: nextStatus });
          await client.activityLogs.log(id, 'Status Changed', `Status updated to ${nextStatus}`);
          await get().refreshCache();
        }
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    resetEmployeePassword: async (id) => {
      set({ loading: true });
      try {
        await client.activityLogs.log(id, 'Password Reset', 'Password reset requested by admin');
        set({ loading: false });
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveDesignation: async (desig) => {
      set({ loading: true });
      try {
        await client.designations.save(desig);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteDesignation: async (id) => {
      set({ loading: true });
      try {
        await client.designations.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveRole: async (role) => {
      set({ loading: true });
      try {
        await client.roles.save(role);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteRole: async (id) => {
      set({ loading: true });
      try {
        await client.roles.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveSkill: async (skill) => {
      set({ loading: true });
      try {
        await client.skills.save(skill);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteSkill: async (id) => {
      set({ loading: true });
      try {
        await client.skills.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveShift: async (shift) => {
      set({ loading: true });
      try {
        await client.shifts.save(shift);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteShift: async (id) => {
      set({ loading: true });
      try {
        await client.shifts.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    logActivity: async (employeeId, actionType, details) => {
      try {
        await client.activityLogs.log(employeeId, actionType, details);
        await get().refreshCache();
      } catch (err: any) {
        console.error('Activity log error:', err);
      }
    },

    // PIPELINE CONTROLS
    saveProduct: async (prod) => {
      set({ loading: true });
      try {
        await client.products.save(prod);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteProduct: async (id) => {
      set({ loading: true });
      try {
        await client.products.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    deleteOrder: async (id) => {
      set({ loading: true });
      try {
        await client.orders.delete(id);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveCustomer: async (cust) => {
      set({ loading: true });
      try {
        await client.customers.save(cust);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveSupplier: async (sup) => {
      set({ loading: true });
      try {
        await client.suppliers.save(sup);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    createOrder: async (order, items) => {
      set({ loading: true });
      try {
        const saved = await client.orders.save(order, items);
        await get().refreshCache();
        return saved;
      } catch (err: any) {
        set({ error: err.message, loading: false });
        throw err;
      }
    },



    advanceJob: async (jobId, status, notes, employeeId, platingDetails) => {
      if (!get().isOnline) {
        // Queue offline modification
        get().queueOfflineAction('advanceJob', { jobId, status, notes, employeeId, platingDetails });
        
        // Optimistic UI updates locally
        const localJobs = [...get().jobs];
        const jIdx = localJobs.findIndex(j => j.id === jobId);
        if (jIdx !== -1) {
          const oldJob = { ...localJobs[jIdx] };
          const computedGoldDeposit = platingDetails ? Number((platingDetails.weightAfter - platingDetails.weightBefore).toFixed(3)) : undefined;
          let duration = Number(localJobs[jIdx].duration_seconds) || 0;
          let newStartTime = localJobs[jIdx].start_time;
          let newCompletionTime = localJobs[jIdx].completion_time;

          if (status === 'in_progress') {
            newStartTime = new Date().toISOString();
          } else if (status === 'pending') {
            if (localJobs[jIdx].start_time) {
              const segment = Math.floor((new Date().getTime() - new Date(localJobs[jIdx].start_time).getTime()) / 1000);
              duration += segment;
              newStartTime = null;
            }
          } else if (status === 'completed') {
            newCompletionTime = new Date().toISOString();
            if (localJobs[jIdx].start_time) {
              const segment = Math.floor((new Date().getTime() - new Date(localJobs[jIdx].start_time).getTime()) / 1000);
              duration += segment;
              newStartTime = null;
            }
          }

          localJobs[jIdx] = { 
            ...localJobs[jIdx], 
            status, 
            notes: notes || localJobs[jIdx].notes,
            assigned_employee_id: employeeId || localJobs[jIdx].assigned_employee_id,
            profiles: employeeId ? get().employees.find(e => e.id === employeeId) : localJobs[jIdx].profiles,
            start_time: newStartTime,
            completion_time: newCompletionTime,
            duration_seconds: duration,
            plating_weight_before: platingDetails?.weightBefore,
            plating_weight_after: platingDetails?.weightAfter,
            plating_microns: platingDetails?.microns,
            plating_gold_deposit: computedGoldDeposit
          };

          const deptCode = get().departments.find(d => d.id === localJobs[jIdx].department_id)?.code;
          if (deptCode === 'PLATE' && platingDetails) {
            const goldUsed = computedGoldDeposit || 0;
            if (goldUsed > 0) {
              const localMaterials = [...get().materials];
              const mIdx = localMaterials.findIndex(m => m.id === 'm-2');
              if (mIdx !== -1) {
                localMaterials[mIdx] = {
                  ...localMaterials[mIdx],
                  stock_quantity: Number(localMaterials[mIdx].stock_quantity) - goldUsed
                };
                set({ materials: localMaterials });
              }
            }
          }

          set({ jobs: localJobs });

          // Send notification on offline assignment update
          if (employeeId && oldJob.assigned_employee_id !== employeeId) {
            const orderItemName = oldJob.order_items?.products?.name || 'Jewellery Design';
            const assignedWorker = get().employees.find(e => e.id === employeeId);
            if (assignedWorker) {
              get().addNotification(
                'Task Assigned',
                `You have been assigned task "${oldJob.workflow_steps?.name || 'Manufacturing'}" for ${orderItemName}.`,
                'task'
              );
            }
          }
        }
        return;
      }

      set({ loading: true });
      try {
        const previousJobs = [...get().jobs];
        const oldJob = previousJobs.find(j => j.id === jobId);

        await client.production.advanceJob(jobId, status, notes, employeeId, platingDetails);
        await get().refreshCache();

        const refreshedJobs = get().jobs;
        if (oldJob && employeeId && oldJob.assigned_employee_id !== employeeId) {
          const orderItemName = oldJob.order_items?.products?.name || 'Jewellery Design';
          const assignedWorker = get().employees.find(e => e.id === employeeId);
          if (assignedWorker) {
            get().addNotification(
              'Task Assigned',
              `You have been assigned task "${oldJob.workflow_steps?.name || 'Manufacturing'}" for ${orderItemName}.`,
              'task'
            );
          }
        }

        if (status === 'completed' && oldJob) {
          const orderItemName = oldJob.order_items?.products?.name || 'Jewellery Design';
          const completedByEmp = get().employees.find(e => e.id === (employeeId || oldJob.assigned_employee_id))?.name || 'Operator';
          
          get().addNotification(
            'Task Completed',
            `${completedByEmp} finished "${oldJob.workflow_steps?.name || 'Manufacturing'}" step for ${orderItemName}.`,
            'alert'
          );

          // Find the new job created for this item
          const newJobs = refreshedJobs.filter(j => j.order_item_id === oldJob.order_item_id && j.id !== jobId && !previousJobs.some(pj => pj.id === j.id));
          for (const newJ of newJobs) {
            const nextStepName = newJ.workflow_steps?.name || 'next stage';
            if (newJ.assigned_employee_id) {
              const assignedWorker = get().employees.find(e => e.id === newJ.assigned_employee_id);
              if (assignedWorker) {
                get().addNotification(
                  'New Task Auto-Assigned',
                  `You have been auto-assigned task "${nextStepName}" for ${orderItemName}.`,
                  'task'
                );
              }
            }
          }
        } else if (status === 'in_progress' && oldJob) {
          const orderItemName = oldJob.order_items?.products?.name || 'Jewellery Design';
          const workerName = get().employees.find(e => e.id === (employeeId || oldJob.assigned_employee_id))?.name || 'Operator';
          
          get().addNotification(
            'Task Started',
            `${workerName} started working on "${oldJob.workflow_steps?.name || 'Manufacturing'}" for ${orderItemName}.`,
            'alert'
          );
        }
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    recordInspection: async (inspection, reworkInstructions, reworkStepId) => {
      if (!get().isOnline) {
        get().queueOfflineAction('recordInspection', { inspection, reworkInstructions, reworkStepId });
        return;
      }
      set({ loading: true });
      try {
        await client.qc.logInspection(inspection, reworkInstructions, reworkStepId);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    resolveRework: async (reworkId, notes) => {
      if (!get().isOnline) {
        get().queueOfflineAction('resolveRework', { reworkId, notes });
        return;
      }
      set({ loading: true });
      try {
        await client.qc.resolveRework(reworkId, notes);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    saveDispatch: async (disp) => {
      set({ loading: true });
      try {
        await client.dispatch.save(disp);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    // INVENTORY CONTROLS
    saveMaterial: async (mat) => {
      set({ loading: true });
      try {
        await client.inventory.save(mat);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },

    transactMaterial: async (tx) => {
      set({ loading: true });
      try {
        await client.inventory.transact(tx);
        await get().refreshCache();
      } catch (err: any) {
        set({ error: err.message, loading: false });
      }
    },



    // PWA OFFLINE QUEUE UTILS
    queueOfflineAction: (actionType, payload) => {
      const queue = [...get().syncQueue, { id: genUUID(), actionType, payload, timestamp: Date.now() }];
      localStorage.setItem('erp_sync_queue', JSON.stringify(queue));
      set({ syncQueue: queue });
    },

    processSyncQueue: async () => {
      const queue = get().syncQueue;
      if (queue.length === 0) return;

      set({ loading: true });
      try {
        for (const item of queue) {
          const { actionType, payload } = item;
          if (actionType === 'advanceJob') {
            await client.production.advanceJob(payload.jobId, payload.status, payload.notes, payload.employeeId);
          } else if (actionType === 'recordInspection') {
            await client.qc.logInspection(payload.inspection, payload.reworkInstructions, payload.reworkStepId);
          } else if (actionType === 'resolveRework') {
            await client.qc.resolveRework(payload.reworkId, payload.notes);
          }
        }
        localStorage.removeItem('erp_sync_queue');
        set({ syncQueue: [] });
        await get().refreshCache();
      } catch (err: any) {
        set({ error: `Offline Sync Error: ${err.message}`, loading: false });
      }
    }
  };
});

const genUUID = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
