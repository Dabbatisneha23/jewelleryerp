import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store';
import { Lock, User, Clock, Phone, Mail } from 'lucide-react';

const LoginView: React.FC = () => {
  const { login, saveEmployee, departments } = useAppStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [isSignUp, setIsSignUp] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpRole, setSignUpRole] = useState('Operator');
  const [signUpDeptId, setSignUpDeptId] = useState('');
  const [signUpSuccess, setSignUpSuccess] = useState('');

  useEffect(() => {
    if (departments.length > 0 && !signUpDeptId) {
      setSignUpDeptId(departments[0].id);
    }
  }, [departments, signUpDeptId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSignUpSuccess('');
    setIsLoading(true);

    try {
      const success = await login(username, password, rememberMe);
      if (!success) {
        setError('Invalid username or credentials. Please check and try again.');
      }
    } catch (err) {
      setError('An error occurred during log in.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSignUpSuccess('');
    setIsLoading(true);

    try {
      if (!signUpEmail.includes('@')) {
        setError('Please enter a valid email address.');
        setIsLoading(false);
        return;
      }

      const prefix = signUpEmail.toLowerCase().trim().split('@')[0];
      const emailExists = useAppStore.getState().employees.some(emp => 
        (emp.email && emp.email.toLowerCase().split('@')[0] === prefix) ||
        (emp.username && emp.username.toLowerCase() === prefix)
      );

      if (emailExists) {
        setError('An employee with this email prefix is already registered.');
        setIsLoading(false);
        return;
      }

      await saveEmployee({
        name: signUpName,
        email: signUpEmail,
        username: prefix,
        role: signUpRole,
        department_id: signUpDeptId || null,
        status: 'active',
        employee_id_code: 'EMP-' + Math.floor(1000 + Math.random() * 9000),
        skills: []
      });

      setSignUpSuccess('✅ Sign Up successful! Account registered with standard initial password: 123456');
      setUsername(signUpEmail);
      setPassword('123456');
      setIsSignUp(false);
      setSignUpName('');
      setSignUpEmail('');
    } catch (err: any) {
      setError(`Registration failed: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (userStr: string) => {
    setUsername(userStr);
    setPassword('123456');
    setRememberMe(true);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      backgroundImage: `url('https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?q=80&w=1600&auto=format&fit=crop')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      fontFamily: 'var(--font-sans)',
      padding: '20px',
      boxSizing: 'border-box'
    }}>
      {/* Polished blurred overlay covering the background */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(10, 10, 12, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 1
      }} />

      {/* Main Login Card */}
      <div className="glass-panel login-card-container" style={{
        width: '100%',
        maxWidth: '1000px',
        display: 'grid',
        gridTemplateColumns: '1.2fr 1fr',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
        zIndex: 2,
        backgroundColor: 'rgba(23, 23, 28, 0.45)',
        backdropFilter: 'blur(20px)',
        padding: 0
      }}>
        
        {/* Left Column: Jewellery Info & Timings */}
        <div style={{
          padding: '50px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: '1px solid rgba(255, 255, 255, 0.06)',
          backgroundColor: 'rgba(10, 10, 12, 0.3)'
        }} className="login-left-section">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                backgroundColor: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                color: '#fff',
                fontSize: '18px'
              }}>J</div>
              <span style={{ fontSize: '20px', fontWeight: '700', letterSpacing: '0.5px', color: '#fff' }}>JewelFlow ERP</span>
            </div>

            <h1 style={{
              fontSize: '32px',
              fontWeight: '800',
              lineHeight: '1.2',
              marginBottom: '20px',
              color: '#fff',
              fontFamily: 'var(--font-heading)'
            }}>
              Crafting Precision, <br />
              <span style={{ color: 'var(--color-primary)' }}>Managing Perfection.</span>
            </h1>
            
            <p style={{
              fontSize: '14px',
              lineHeight: '1.6',
              color: 'var(--text-secondary)',
              marginBottom: '30px',
              maxWidth: '420px'
            }}>
              Enter the unified operations dashboard tailored for fine jewelry manufacturers. Seamlessly coordinate product designs, track bill of materials (BOM) costings, evaluate quality control loops, log gold electroplating weights, and manage dispatch logistics.
            </p>
          </div>

          {/* Business Timings & Contacts */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '15px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '25px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', fontSize: '13px' }}>
              <Clock size={16} style={{ color: 'var(--color-primary)' }} />
              <span><strong>Opening Timings:</strong> Mon - Sat | 9:00 AM to 6:00 PM</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', fontSize: '13px' }}>
              <Mail size={16} style={{ color: 'var(--color-primary)' }} />
              <span>jewelleryerp@gmail.com</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-secondary)', fontSize: '13px' }}>
              <Phone size={16} style={{ color: 'var(--color-primary)' }} />
              <span>+91 22 8904 2211</span>
            </div>
          </div>
        </div>

        {/* Right Column: Form Login/Register */}
        <div style={{
          padding: '50px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }} className="login-right-section">
          <div style={{ marginBottom: '30px' }}>
            <span style={{ fontSize: '12px', color: 'var(--color-primary)', fontWeight: '700', letterSpacing: '1px', textTransform: 'uppercase' }}>
              {isSignUp ? 'New Employee Join Request' : 'Secure Authentication'}
            </span>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#fff', marginTop: '5px', marginBottom: '8px' }}>
              {isSignUp ? 'Create Workbench Account' : 'Welcome Back'}
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              {isSignUp ? 'Register profile to receive department task assignments.' : 'Sign in with your credentials to access the ERP.'}
            </p>
          </div>

          {error && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--color-danger)',
              borderRadius: '6px',
              color: 'var(--color-danger)',
              fontSize: '13px',
              fontWeight: '500',
              marginBottom: '20px'
            }}>
              {error}
            </div>
          )}

          {signUpSuccess && (
            <div style={{
              padding: '12px 16px',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid var(--color-success)',
              borderRadius: '6px',
              color: 'var(--color-success)',
              fontSize: '13px',
              fontWeight: '600',
              marginBottom: '20px'
            }}>
              {signUpSuccess}
            </div>
          )}

          {isSignUp ? (
            <form onSubmit={handleSignUpSubmit} className="flex-column gap-20">
              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    required
                    className="form-input"
                    placeholder="Enter full name"
                    style={{ paddingLeft: '36px' }}
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    required
                    className="form-input"
                    placeholder="e.g. rajesh@gmail.com"
                    style={{ paddingLeft: '36px' }}
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Manufacturing Role</label>
                <select 
                  className="form-input"
                  value={signUpRole}
                  onChange={(e) => setSignUpRole(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-secondary)', color: '#fff', border: '1px solid var(--border-color)' }}
                >
                  <option value="Operator">Operator (Artisan)</option>
                  <option value="QC Inspector">QC Inspector (Quality)</option>
                  <option value="Sales Representative">Sales Representative</option>
                  <option value="HR / Payroll">HR / Payroll Specialist</option>
                  <option value="Production Manager">Production Manager</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Primary Department Assignment</label>
                <select 
                  className="form-input"
                  value={signUpDeptId}
                  onChange={(e) => setSignUpDeptId(e.target.value)}
                  style={{ backgroundColor: 'var(--bg-secondary)', color: '#fff', border: '1px solid var(--border-color)' }}
                >
                  {departments.map(dept => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                disabled={isLoading}
              >
                {isLoading ? 'Registering...' : 'Register Employee Account'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="flex-column gap-20">
              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Email Address</label>
                <div style={{ position: 'relative' }}>
                  <User size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input
                    type="email"
                    required
                    className="form-input"
                    placeholder="Enter email address"
                    style={{ paddingLeft: '36px' }}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" style={{ color: 'var(--text-secondary)' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    required
                    className="form-input"
                    placeholder="Enter password"
                    style={{ paddingLeft: '36px' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '-5px' }}>
                <input 
                  type="checkbox" 
                  id="rememberMe" 
                  checked={rememberMe} 
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                <label htmlFor="rememberMe" style={{ fontSize: '12px', color: 'var(--text-secondary)', cursor: 'pointer', userSelect: 'none' }}>
                  Remember Me (Persist Log In Session)
                </label>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                disabled={isLoading}
              >
                {isLoading ? 'Authenticating...' : 'Log In to JewelFlow'}
              </button>
            </form>
          )}

          {/* Form Mode Toggle Link */}
          <div style={{ marginTop: '22px', textAlign: 'center' }}>
            {isSignUp ? (
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Already registered?{' '}
                <button 
                  type="button" 
                  style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: '700', cursor: 'pointer', padding: 0 }}
                  onClick={() => setIsSignUp(false)}
                >
                  Log In
                </button>
              </span>
            ) : (
              <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                New employee?{' '}
                <button 
                  type="button" 
                  style={{ background: 'none', border: 'none', color: 'var(--color-primary)', fontWeight: '700', cursor: 'pointer', padding: 0 }}
                  onClick={() => {
                    setIsSignUp(true);
                    setError('');
                    setSignUpSuccess('');
                  }}
                >
                  Create Account / Join
                </button>
              </span>
            )}
          </div>

          {/* Quick Login Profiles for Testing */}
          {!isSignUp && (
            <div style={{
              marginTop: '30px',
              borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              paddingTop: '20px'
            }}>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'block', marginBottom: '10px', fontWeight: '600' }}>
                ⚡ Testing Shortcut:
              </span>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px'
              }}>
                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', fontSize: '11px', fontWeight: '600' }} onClick={() => handleQuickLogin('jewelleryerp@gmail.com')}>
                  👑 Admin (jewelleryerp@gmail.com)
                </button>
                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', fontSize: '11px', fontWeight: '600' }} onClick={() => handleQuickLogin('rajesh@gmail.com')}>
                  👥 HR (rajesh@gmail.com)
                </button>
                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', fontSize: '11px', fontWeight: '600' }} onClick={() => handleQuickLogin('sanjay@gmail.com')}>
                  🛡️ QC (sanjay@gmail.com)
                </button>
                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', fontSize: '11px', fontWeight: '600' }} onClick={() => handleQuickLogin('shiva@gmail.com')}>
                  🔨 Operator (shiva@gmail.com)
                </button>
                <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', fontSize: '11px', fontWeight: '600' }} onClick={() => handleQuickLogin('ramesh@gmail.com')}>
                  🔨 Operator (ramesh@gmail.com)
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
      
      {/* Inline styles for media queries to ensure 100% responsiveness */}
      <style>{`
        @media (max-width: 768px) {
          .login-card-container {
            grid-template-columns: 1fr !important;
          }
          .login-left-section {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default LoginView;
