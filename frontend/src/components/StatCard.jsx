import { ArrowUpRight } from 'lucide-react';
export default function StatCard({label,value,icon:Icon,tone='blue'}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={20}/></div><div><span>{label}</span><strong>{value ?? '—'}</strong></div><ArrowUpRight className="stat-arrow" size={17}/></div>; }
