import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { ShieldCheck, LockKeyhole, UserPlus } from 'lucide-react';

export default function Login() {
 const { login } = useAuth();
 const [mode,setMode] = useState('login');
 const [form,setForm] = useState({ name:'', email:'', phone:'', role:'', password:'', confirmPassword:'' });
 const [error,setError] = useState(''), [success,setSuccess] = useState(''), [busy,setBusy] = useState(false);
 const registrationRoles=['Super Administrator','NMRA Administrator','Biomedical Engineer','Technician','Procurement Officer','Inventory Officer','Department Head','Auditor'];

 function change(key,value) { setForm(current => ({ ...current, [key]:value })) }
 function switchMode(next) { setMode(next); setError(''); setSuccess(''); if (next==='register') setForm({ name:'', email:'', phone:'', role:'', password:'', confirmPassword:'' }) }

 async function submitLogin(e) {
  e.preventDefault(); setBusy(true); setError(''); setSuccess('');
  try { await login(form.email, form.password) }
  catch(err) { setError(err.message) }
  finally { setBusy(false) }
 }

 async function submitRegistration(e) {
  e.preventDefault(); setBusy(true); setError(''); setSuccess('');
  if (form.password !== form.confirmPassword) {
   setError('Passwords do not match'); setBusy(false); return;
  }
  if (!form.role) { setError('Please select your role'); setBusy(false); return; }
  try {
   const result = await api('/auth/register',{method:'POST',body:JSON.stringify({name:form.name,email:form.email,phone:form.phone,role:form.role,password:form.password})});
   setSuccess(result.message);
   setForm({ name:'', email:'', phone:'', role:'', password:'', confirmPassword:'' });
  } catch(err) { setError(err.message) }
  finally { setBusy(false) }
 }

 return (
  <main className="login-page">
   <div className="login-art">
    <div className="brand-mark"><ShieldCheck size={30}/></div>
    <span className="eyebrow">NATIONAL MEDICINES REGULATORY AUTHORITY</span>
    <h1>Medical Asset<br/>Management</h1>
    <p>A centralized workspace for equipment, maintenance, procurement and service lifecycle visibility.</p>
    <div className="login-art-foot">INTERNAL MANAGEMENT PLATFORM · SRI LANKA</div>
   </div>

   <form className={`login-card ${mode==='register'?'register-card':''}`} onSubmit={mode==='login'?submitLogin:submitRegistration}>
    <div className="mobile-brand"><ShieldCheck/> NMRA</div>
    <span className="eyebrow">{mode==='login'?'WELCOME BACK':'NEW ACCOUNT'}</span>

    {mode==='register' && (
     <div className="registration-status">
      <div className="registration-status-icon"><UserPlus size={16}/></div>
      <div><strong>Account request</strong><small>Approval by the system administrator</small></div>
     </div>
    )}

    <h2>{mode==='login'?'Sign in to your account':'Request system access'}</h2>
    <p>{mode==='login'?'Use your authorized NMRA system credentials.':'Enter your details below. Your account will be activated after review.'}</p>

    {error && <div className="alert">{error}</div>}
    {success && <div className="success-alert">{success}</div>}

    {mode==='register' && (
     <div className="registration-grid">
      <label>Full name
       <input type="text" required minLength="3" autoComplete="name" value={form.name} onChange={e=>change('name',e.target.value)} placeholder="Enter your full name"/>
      </label>
     </div>
    )}

    <label>Email address
     <input type="email" required autoComplete="email" value={form.email} onChange={e=>change('email',e.target.value)} placeholder="name@nmra.gov.lk"/>
    </label>

    {mode==='register' && (
     <label>Phone number <span className="optional-label">Optional</span>
      <input type="tel" autoComplete="tel" value={form.phone} onChange={e=>change('phone',e.target.value)} placeholder="Enter phone number"/>
     </label>
    )}

    {mode==='register' && (
     <label>Role
      <select required value={form.role} onChange={e=>change('role',e.target.value)}>
       <option value="">Select your role...</option>
       {registrationRoles.map(role=> <option key={role} value={role}>{role}</option>)}
      </select>
     </label>
    )}

    <label>Password
     <input type="password" required minLength={mode==='register'?10:undefined} autoComplete={mode==='login'?'current-password':'new-password'} value={form.password} onChange={e=>change('password',e.target.value)} placeholder={mode==='login'?'Enter your password':'At least 10 characters'}/>
    </label>

    {mode==='register' && (
     <label>Confirm password
      <input type="password" required minLength="10" autoComplete="new-password" value={form.confirmPassword} onChange={e=>change('confirmPassword',e.target.value)} placeholder="Re-enter password"/>
     </label>
    )}

    <button className="primary-btn full" disabled={busy}>
     {busy ? (mode==='login'?'Signing in...':'Submitting...') : mode==='login' ? <><LockKeyhole size={17}/> Sign in securely</> : <><UserPlus size={17}/> Submit registration</>}
    </button>

    {mode==='login' ? (
     <small className="auth-switch">New user? <button type="button" onClick={()=>switchMode('register')}>Request account access</button></small>
    ) : (
     <small className="auth-switch">Already registered? <button type="button" onClick={()=>switchMode('login')}>Sign in</button></small>
    )}

    <small>{mode==='login'?'Access is restricted to authorized personnel.':'Pending accounts can only sign in after administrator approval.'}</small>
   </form>
  </main>
 );
}
