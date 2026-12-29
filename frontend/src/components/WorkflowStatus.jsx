import {
  Ban, CheckCircle2, ClipboardList, Clock3, FileCheck, FileClock,
  FileSearch, Truck, Wrench
} from 'lucide-react';

const procurementGroups = [
  { label: 'Request & review', stages: ['Request Raised', 'Under Review'], icon: FileClock, tone: 'status-review' },
  { label: 'Quotation process', stages: ['Quotation requested', 'Quotation retrieval', 'Quotation received'], icon: FileSearch, tone: 'status-quote' },
  { label: 'BEC evaluation', stages: ['BEC', 'BEC Valid', 'BEC Invalid'], icon: ClipboardList, tone: 'status-bec' },
  { label: 'PO & delivery', stages: ['PPC / PO Placement', 'PO Issued', 'Goods Arrived', 'Inspection', 'Accepted by company'], icon: Truck, tone: 'status-delivery' },
  { label: 'Completed', stages: ['Completed'], icon: CheckCircle2, tone: 'status-complete' },
  { label: 'Cancelled', stages: ['Cancelled'], icon: Ban, tone: 'status-cancelled' }
];

const agreementGroups = [
  { label: 'Active agreements', status: 'Active', icon: CheckCircle2, tone: 'status-complete' },
  { label: 'Requested', status: 'Requested', icon: FileClock, tone: 'status-review' },
  { label: 'Pending approval', status: 'Pending approval', icon: Clock3, tone: 'status-bec' },
  { label: 'Expiring in 30 days', expiring: true, icon: FileCheck, tone: 'status-expiring' },
  { label: 'Expired', status: 'Expired', icon: Ban, tone: 'status-cancelled' },
  { label: 'Completed', status: 'Completed', icon: CheckCircle2, tone: 'status-delivery' },
  { label: 'Terminated', status: 'Terminated', icon: Wrench, tone: 'status-quote' }
];

export default function WorkflowStatus({ resource, data }) {
  if (!data) return null;

  const procurement = resource === 'procurement';
  const groups = procurement ? procurementGroups : agreementGroups;
  const items = groups.map(group => ({
    ...group,
    count: procurement
      ? group.stages.reduce((total, stage) => total + (data.procurementStages?.[stage] || 0), 0)
      : group.expiring ? data.expiringAgreements || 0 : data.agreementStatuses?.[group.status] || 0
  }));
  const total = procurement ? data.procurementTotal || 0 : data.agreementTotal || 0;

  return <section className="panel job-overview status-overview">
    <div className="panel-head">
      <div>
        <span className="section-kicker">{procurement ? 'Purchasing workflow' : 'Service coverage'}</span>
        <h2>Overall Status</h2>
        <p>{procurement ? 'Requests moving through quotation, evaluation and delivery' : 'Agreement coverage, approvals and upcoming renewals'}</p>
      </div>
      <span className="job-total-badge status-view-link"><strong>{total}</strong> Total records</span>
    </div>
    <div className="job-status-grid">{items.map(item => {
      const Icon = item.icon;
      return <div className={`job-status-item ${item.tone}`} key={item.label}>
        <div className="job-status-top"><span className="job-status-icon"><Icon/></span><span className="status-count-label">{item.count} {item.count === 1 ? 'record' : 'records'}</span></div>
        <strong>{item.count}</strong><span className="job-status-name">{item.label}</span>
      </div>;
    })}</div>
  </section>;
}
