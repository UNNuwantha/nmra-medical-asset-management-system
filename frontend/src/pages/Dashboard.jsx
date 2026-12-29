import { useEffect, useState } from 'react';
import { Activity, ArrowRight, ClipboardList, HardHat, Package, Truck, Users } from 'lucide-react';
import { api } from '../services/api';
import StatCard from '../components/StatCard';
import { date } from '../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard').then(response => setData(response.data)).catch(err => setError(err.message));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!data) return <div className="loading">Loading overview...</div>;

  return <div className="dashboard">
    <div className="welcome"><div><span className="eyebrow">SYSTEM OVERVIEW</span><h1>Good day. Here's your operational overview.</h1><p>Monitor equipment, service activity and procurement from one place.</p></div><div className="welcome-icon"><Activity size={34}/></div></div>
    <div className="stats-grid">
      <StatCard label="Registered equipment" value={data.equipment} icon={Activity}/>
      <StatCard label="Open complaints" value={data.complaints} icon={ClipboardList} tone="orange"/>
      <StatCard label="Active maintenance jobs" value={data.openJobs} icon={HardHat} tone="purple"/>
      <StatCard label="Active system users" value={data.users} icon={Users} tone="green"/>
      <StatCard label="Open procurement" value={data.procurement} icon={Truck} tone="orange"/>
      <StatCard label="Parts at reorder level" value={data.lowStock} icon={Package} tone="purple"/>
    </div>
    <div className="dashboard-bottom">
      <section className="panel">
        <div className="panel-head"><div><h2>Recent complaints</h2><p>Latest equipment issues reported</p></div><span className="subtle-link">View module <ArrowRight size={14}/></span></div>
        {data.recentComplaints.length ? data.recentComplaints.map(complaint => <div className="activity-row" key={complaint._id}><div className="activity-dot orange"></div><div><strong>{complaint.subject}</strong><small>{complaint.complaintNumber} · {complaint.equipment?.assetNumber || 'Equipment'}</small></div><span className="status">{complaint.status}</span><time>{date(complaint.createdAt)}</time></div>) : <p className="empty">No complaints recorded yet.</p>}
      </section>
      <section className="panel">
        <div className="panel-head"><div><h2>Recent maintenance jobs</h2><p>Latest work orders</p></div></div>
        {data.recentJobs.length ? data.recentJobs.map(job => <div className="activity-row" key={job._id}><div className="activity-dot blue"></div><div><strong>{job.jobType}</strong><small>{job.jobNumber} · {job.equipment?.assetNumber || 'Equipment'}</small></div><span className="status">{job.status}</span><time>{date(job.createdAt)}</time></div>) : <p className="empty">No maintenance jobs recorded yet.</p>}
      </section>
    </div>
  </div>;
}