import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import WorkflowStatus from '../components/WorkflowStatus';
import { api } from '../services/api';
import { date, money, titleCase } from '../utils/format';
import { useAuth } from '../context/AuthContext';
const defs = {
 equipment:{title:'Medical Equipment',subtitle:'Register and monitor medical equipment across divisions and facilities.',fields:[['assetNumber','Asset number','text',true],['name','Equipment name','text',true],['category','Category','text'],['manufacturer','Manufacturer','text'],['model','Model','text'],['serialNumber','Serial number','text'],['division','Division','select',false,[]],['location','Location','text'],['purchaseDate','Purchase date','date'],['purchaseCost','Purchase cost (LKR)','number'],['warrantyEnd','Warranty end','date'],['status','Status','select',false,['Working','Out of order','Condemmed']],['condition','Condition','select',false,['New','Good','Fair','Poor','Damaged']],['supplier','Supplier','text'],['personalFileUrl','Equipment personal file URL','text'],['personalFileName','Personal file name','text'],['procurementRecordsText','Procurement records (one document URL per line)','textarea'],['notes','Notes','textarea']]},
 divisions:{title:'Divisions & Facilities',subtitle:'Manage organizational divisions and facility records.',fields:[['name','Division / facility name','text',true],['code','Code','text'],['type','Type','select',false,['Biological','Chemical','Micro','Micro Biological']],['address','Address','text'],['contactPerson','Contact person','text'],['phone','Phone','text']]},
 users:{title:'User Management',subtitle:'Manage system accounts and login approval.',fields:[['name','Full name','text',true],['email','Email','email',true],['password','Temporary password','password'],['phone','Phone','text'],['active','Active','select',true,['true','false']]]},
 complaints:{title:'Complaints',subtitle:'Capture equipment faults and follow their resolution, including unlisted assets and department-head approval.',fields:[['unlistedEquipment','Equipment not in register?','select',true,['false','true']],['equipment','Registered equipment','select',false,[]],['equipmentDescription','Unlisted equipment description','text'],['equipmentLocation','Equipment location','text'],['warrantyStatus','Warranty status','select',true,['Having warranties','Not having warranties','Unknown']],['departmentHeadDecision','Department Head decision','select',false,['Pending','Accepted','Not Accepted']],['departmentHeadName','Decision made by (Department Head)','text'],['serviceAgreementReference','Related service agreement reference','text'],['decisionRemarks','Department Head remarks','textarea'],['subject','Subject','text',true],['description','Description','textarea',true],['priority','Priority','select',false,['Critical','High','Medium','Low']],['status','Status','select',false,['Submitted','Pending Department Head','Accepted','Not Accepted','Assigned to technicians','Need local agent from company','Need to purchase a part (by technicians)','Resolved','Out of order','Condemned']]]},
 jobs:{title:'Maintenance Jobs',subtitle:'Assign and track inspection, repair and preventive maintenance work.',fields:[['equipment','Equipment','select',true,[]],['complaint','Complaint','select',false,[]],['assignedTechnician','Technician Name','select',false,[]],['jobType','Job type','select',true,['Preventive Maintenance','Corrective Maintenance','Calibration','Inspection / Safety Check','Installation / Commissioning','Decommissioning / Condemnation']],['status','Workflow status','select',true,['Working','Not Working','Out of order','Work Done','Follow Up','Job Completed (by technicians)','Need to purchase a part (by technicians)','Need local agent from company','Condemned']],['technicianCanComplete','Technician can complete?','select',false,['true','false']],['resolutionPath','Resolution path','select',false,['Technician completed','Technician inventory / petty cash','Purchase request through procurement','Company local agent','Company quotation / BEC / PPC']],['warrantyStatus','Warranty status','select',false,['Having warranties','Not having warranties','Unknown']],['purchaseReason','Reason for required part','textarea'],['partSource','Part source','select',false,['Technician inventory / petty cash','Cash request through procurement']],['cashAmount','Cash amount (LKR)','number'],['companyName','Company / local agent','text'],['quotationStatus','Quotation status','select',false,['Not requested','Requested','Received','Delayed']],['becDecision','BEC decision','select',false,['Pending','Valid','Invalid']],['becRejectionReason','BEC rejection reason','select',false,['Wear & tear','End-user fault','Manufacturing fault','Power surge','Unforeseen event','Management fault','Other','Improper operation / misuse','Inadequate cleaning / decontamination','Unauthorized modification / repair','Failure to follow SOP / training','Poor preventive maintenance','Incorrect installation / commissioning','Overloading / excessive use','Flood / water ingress','Lightning / thunderstorm','Fire / smoke','Storm / wind damage','Accidental physical damage','Pest / rodent damage','Electrical supply instability']],['faultDivision','Responsible division / end-user area','text'],['becRejectionDetails','Other rejection details','textarea'],['ppcStatus','PPC / PO status','select',false,['Not started','Pending','PO placed','Approved']],['condemnedReview','Requires condemned inquiry?','select',false,['false','true']],['beyondEconomicalRepair','Beyond economical repair?','select',false,['false','true']],['findings','Findings','textarea'],['workDone','Work completed','textarea'],['estimatedCost','Estimated cost (LKR)','number'],['actualCost','Actual cost (LKR)','number'],['remarks','Remarks','textarea']]},
 procurement:{title:'Procurement Tracking',subtitle:'Monitor procurement requests and key approval and delivery milestones.',fields:[['referenceNumber','Reference number','text',true],['description','Description','textarea',true],['equipment','Equipment ID','select',true,[]],['supplier','Supplier','select',false,[]],['estimatedValue','Estimated value (LKR)','number'],['poNumber','Purchase order number','text'],['stage','Stage','select',false,['Request Raised','Under Review','Quotation requested','Quotation retrieval','Quotation received','BEC','BEC Valid','BEC Invalid','PPC / PO Placement','PO Issued','Goods Arrived','Inspection','Accepted by company','Completed','Cancelled']],['becDecision','BEC decision','select',false,['Pending','Valid','Invalid']],['becRejectionReason','BEC rejection reason','select',false,['Wear & tear','End-user fault','Manufacturing fault','Power surge','Unforeseen event','Management fault','Other','Improper operation / misuse','Inadequate cleaning / decontamination','Unauthorized modification / repair','Failure to follow SOP / training','Poor preventive maintenance','Incorrect installation / commissioning','Overloading / excessive use','Flood / water ingress','Lightning / thunderstorm','Fire / smoke','Storm / wind damage','Accidental physical damage','Pest / rodent damage','Electrical supply instability']],['becRejectionDetails','Other rejection details','textarea'],['requestLetterUrl','Quotation request letter URL','text'],['quotationDocumentUrl','Quotation document URL','text'],['receiptLetterUrl','Receipt / retrieval letter URL','text'],['acceptanceLetterUrl','Acceptance letter URL','text'],['expectedDate','Expected date','date'],['receivedDate','Received date','date'],['notes','Notes','textarea']]},
 parts:{title:'Spare Parts & Accessories',subtitle:'Track stock quantities and reorder thresholds.',fields:[['partCode','Part code','text',true],['name','Part name','text',true],['category','Category','text'],['quantity','Available quantity','number'],['reorderLevel','Reorder level','number'],['unit','Unit','text'],['unitCost','Unit cost (LKR)','number'],['supplier','Supplier','text'],['storageLocation','Storage location','text']]},
 agreements:{title:'Warranties & Service Agreements',subtitle:'Track service coverage, providers and expiry dates.',fields:[['agreementNumber','Agreement number','text',true],['equipment','Equipment ID','select',true,[]],['title','Agreement title','text',true],['provider','Provider','text'],['type','Agreement type','select',false,['CMC','AMC','One-time service','Service by in-house technicians','Warranty']],['requesterRole','Requested by role','select',false,['End User','BMET']],['bmetApproval','BMET approval','select',false,['Not required','Pending','Approved','Rejected']],['procurementStage','Procurement stage','select',false,['Not started','Quotation requested','Quotation received','BEC pending','BEC valid','BEC invalid','PPC / PO placement','Accepted by company','Completed']],['serviceFrequency','Service frequency','select',false,['Yearly','Quarterly','Every 4 months','Half-yearly','Custom','Per service']],['servicesPerYear','Services per year','number'],['yearlyServiceLimit','Yearly service allowance','number'],['serviceRecordsText','Service visit records (date | work | provider, one per line)','textarea'],['startDate','Start date','date'],['endDate','End date','date'],['value','Agreement value (LKR)','number'],['contactDetails','Contact details','text'],['terms','Terms / notes','textarea']]}
};
export default function ModulePage({resource}) {
 const { user }=useAuth();
 const canManageEquipment=resource==='equipment' && ['Super Administrator','NMRA Administrator','admin','Biomedical Engineer','bme'].includes(user?.role);
 const canManageDivisions=resource==='divisions' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canManageComplaints=resource==='complaints' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canAddJobs=resource==='jobs' && ['Technician','technician'].includes(user?.role);
 const canManageJobs=resource==='jobs' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canAddProcurement=resource==='procurement' && ['Procurement Officer','procurement'].includes(user?.role);
 const canEditProcurement=resource==='procurement' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canDeleteProcurement=resource==='procurement' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canAddParts=resource==='parts' && ['Super Administrator','NMRA Administrator','admin','Biomedical Engineer','bme','Technician','technician','Inventory Officer','Department Head','division_user'].includes(user?.role);
 const canEditParts=resource==='parts' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canDeleteParts=resource==='parts' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canAddAgreement=resource==='agreements' && ['Super Administrator','NMRA Administrator','admin','Procurement Officer','procurement','Inventory Officer','inventory'].includes(user?.role);
 const canEditAgreement=resource==='agreements' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const canDeleteAgreement=resource==='agreements' && ['Super Administrator','NMRA Administrator','admin'].includes(user?.role);
 const def=defs[resource]; const [rows,setRows]=useState([]),[divisions,setDivisions]=useState([]),[equipmentOptions,setEquipmentOptions]=useState([]),[complaintOptions,setComplaintOptions]=useState([]),[technicianOptions,setTechnicianOptions]=useState([]),[statusData,setStatusData]=useState(null),[search,setSearch]=useState(''),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[form,setForm]=useState({}),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const selectedEquipment=equipmentOptions.find(e=>e._id===form.equipment);
 const relatedSuppliers=selectedEquipment?.supplier ? [selectedEquipment.supplier] : [];
 async function load(){try{const r=await api(`/${resource}?limit=300`);setRows(r.data||[]);if(resource==='equipment'){const d=await api('/divisions?limit=300');setDivisions(d.data||[])}if(['equipment','complaints','jobs','procurement','agreements'].includes(resource)){const e=await api('/equipment?limit=300');setEquipmentOptions(e.data||[])}if(['procurement','agreements'].includes(resource)){const dashboard=await api('/dashboard');setStatusData(dashboard.data)}}catch(e){setError(e.message)}}
 useEffect(()=>{load()},[resource]);
 useEffect(()=>{if(resource==='jobs'){api('/complaints?limit=300').then(r=>setComplaintOptions(r.data||[])).catch(e=>setError(e.message));api('/technicians?limit=300').then(r=>setTechnicianOptions(r.data||[])).catch(e=>setError(e.message));}},[resource]);
 const filtered=useMemo(()=>rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase())),[rows,search]);
 const columns=useMemo(()=> {
  const keys={equipment:['assetNumber','name','category','manufacturer','status','warrantyEnd'],divisions:['name','code','type','address','phone'],users:['name','email','role','active','lastLogin'],complaints:['complaintNumber','equipment','equipmentName','subject','priority','warrantyStatus','departmentHeadDecision','status','createdAt'],jobs:['jobNumber','jobDoneId','jobType','status','assignedTechnician','createdAt'],procurement:['referenceNumber','description','stage','supplier','expectedDate'],parts:['partCode','name','quantity','reorderLevel','unitCost'],agreements:['agreementNumber','equipment','title','provider','type','endDate','status']}[resource];
  return keys.map(key=>({key,label:key==='equipment'?'Equipment ID':key==='equipmentName'?'Equipment Name':key==='assignedTechnician'?'Technician Name':titleCase(key),render:r=>key==='createdAt'||key.toLowerCase().includes('date')||key==='warrantyEnd'||key==='lastLogin'?date(r[key]):key==='unitCost'?money(r[key]):key==='division'?r[key]?.name||'—':key==='equipment'?(Array.isArray(r[key])?r[key].map(e=>e?.assetNumber||e?.name).filter(Boolean).join(', '):r[key]?.assetNumber||'—'):key==='equipmentName'?r.equipment?.name||'—':key==='assignedTechnician'?r[key]?.name||'—':typeof r[key]==='object'&&r[key]!==null?JSON.stringify(r[key]):String(r[key]??'—')}))
 },[resource]);
 function open(row){setEditing(row||null);const initial={};def.fields.forEach(([k])=>initial[k]=k==='procurementRecordsText'?(row?.procurementRecords||[]).map(x=>x.documentUrl).join('\\n'):k==='serviceRecordsText'?(row?.serviceRecords||[]).map(x=>`${x.serviceDate?String(x.serviceDate).slice(0,10):''} | ${x.description||''} | ${x.performedBy||''}`).join('\\n'):k==='division'?(row?.division?._id||row?.division||''):k==='equipment'?(Array.isArray(row?.equipment)?row.equipment[0]?._id||row.equipment[0]||'':row?.equipment?._id||row?.equipment||''):k==='complaint'?(row?.complaint?._id||row?.complaint||''):k==='assignedTechnician'?(row?.assignedTechnician?._id||row?.assignedTechnician||''):k==='active'?(row?.[k]===undefined?'true':String(row[k])):(row?.[k]??''));if(!row&&resource==='users')initial.role='';if(resource==='procurement'){const selected=equipmentOptions.find(e=>e._id===initial.equipment);initial.supplier=selected?.supplier||''}setForm(initial);setError('');setModal(true)}
 function changeField(key,e){setForm(current=>{if(key==='equipment'){const selected=equipmentOptions.find(item=>item._id===e.target.value);return {...current,equipment:e.target.value,supplier: selected?.supplier||''};}return {...current,[key]:e.target.value}})}
 async function save(e){e.preventDefault();setBusy(true);setError('');try{const payload={...form};def.fields.forEach(([k, , type])=>{if(payload[k]==='')delete payload[k];else if(type==='number'&&payload[k]!=null)payload[k]=Number(payload[k]);else if(type==='select'&&['active','unlistedEquipment','technicianCanComplete','condemnedReview','beyondEconomicalRepair'].includes(k))payload[k]=payload[k]==='true'});if(resource==='agreements'&&payload.serviceRecordsText!==undefined){payload.serviceRecords=String(payload.serviceRecordsText).split('\n').filter(Boolean).map(line=>{const [serviceDate,description,performedBy]=line.split('|').map(v=>v?.trim());return {serviceDate:serviceDate?new Date(serviceDate):undefined,description,performedBy};});delete payload.serviceRecordsText;}if(resource==='equipment'&&payload.procurementRecordsText!==undefined){payload.procurementRecords=String(payload.procurementRecordsText).split('\n').filter(Boolean).map(documentUrl=>({title:'Procurement record',documentUrl}));delete payload.procurementRecordsText;}if(!payload.password)delete payload.password;await api(`/${resource}${editing?`/${editing._id}`:''}`,{method:editing?'PUT':'POST',body:JSON.stringify(payload)});setModal(false);load()}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function remove(row){if(!confirm(`Delete ${row.name||row.assetNumber||row.referenceNumber||'this record'}?`))return;try{await api(`/${resource}/${row._id}`,{method:'DELETE'});load()}catch(e){alert(e.message)}}
 const jobStatusMeta = {
  'Working': { icon: 'activity', tone: 'working', label: 'Working' },
  'Out of order': { icon: 'alert', tone: 'danger', label: 'Out of order' },
  'Follow Up': { icon: 'calendar', tone: 'follow', label: 'Follow up' },
  'Job Completed (by technicians)': { icon: 'check', tone: 'complete', label: 'Completed by technicians' },
  'Work Done': { icon: 'tool', tone: 'done', label: 'Work done' },
  'Need to purchase a part (by technicians)': { icon: 'cart', tone: 'purchase', label: 'Purchase required' },
  'Need local agent from company': { icon: 'building', tone: 'agent', label: 'Local agent required' },
  'Condemned': { icon: 'ban', tone: 'condemned', label: 'Condemned' }
 };

 function StatusIcon({type}) {
  const paths = {
   activity: <><path d="M3 12h4l2-5 4 10 2-5h6"/><circle cx="12" cy="12" r="9"/></>,
   alert: <><path d="M10.3 3.9 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></>,
   calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/><path d="M8 14h3M8 17h7"/></>,
   check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
   tool: <><path d="M14.7 6.3a4 4 0 0 0-5-5l2.1 2.1-2.8 2.8-2.1-2.1a4 4 0 0 0 5 5L19 16.2a2.1 2.1 0 0 1-3 3l-7.1-7.1"/><path d="m5 19 2-2"/></>,
   cart: <><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/><path d="M3 4h2l2.4 11.4A2 2 0 0 0 9.3 17H18a2 2 0 0 0 2-1.6L21 8H6"/></>,
   building: <><path d="M3 21h18M6 21V5l6-3 6 3v16"/><path d="M9 9h.01M15 9h.01M9 13h.01M15 13h.01M9 17h.01M15 17h.01"/></>,
   ban: <><circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/></>
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>;
 }
 return (
  <>
   {['procurement','agreements'].includes(resource) && <WorkflowStatus resource={resource} data={statusData}/>}
   {resource==='jobs' && <section className="panel job-overview"><div className="panel-head"><div><span className="section-kicker">Maintenance overview</span><h2>Overall Status</h2><p>Current maintenance workload and completed jobs</p></div><span className="job-total-badge"><strong>{rows.length}</strong> Total jobs</span></div><div className="job-status-grid">{['Working','Out of order','Follow Up','Job Completed (by technicians)','Work Done','Need to purchase a part (by technicians)','Need local agent from company','Condemned'].map(status=>{const meta=jobStatusMeta[status];const count=rows.filter(job=>job.status===status).length;return <div className={`job-status-item status-${meta.tone}`} key={status}><div className="job-status-top"><span className="job-status-icon"><StatusIcon type={meta.icon}/></span><span className="status-count-label">{count===1?'1 job':`${count} jobs`}</span></div><strong>{count}</strong><span className="job-status-name">{meta.label}</span></div>})}</div></section>}
   <DataTable
    title={def.title}
    subtitle={def.subtitle}
    columns={columns}
    rows={filtered}
    search={search}
    setSearch={setSearch}
    onAdd={resource==='users'||(resource==='agreements'&&!canAddAgreement)||(resource==='parts'&&!canAddParts)||(resource==='procurement'&&!canAddProcurement)||(resource==='equipment'&&!canManageEquipment)||(resource==='divisions'&&!canManageDivisions)||(resource==='jobs'&&!canAddJobs)?undefined:()=>open(null)}
    onEdit={(resource==='agreements'&&!canEditAgreement)||(resource==='parts'&&!canEditParts)||(resource==='procurement'&&!canEditProcurement)||(resource==='equipment'&&!canManageEquipment)||(resource==='divisions'&&!canManageDivisions)||(resource==='complaints'&&!canManageComplaints)||(resource==='jobs'&&!canManageJobs)?undefined:open}
    onDelete={resource==='agreements'?(canDeleteAgreement?remove:undefined):resource==='parts'?(canDeleteParts?remove:undefined):resource==='procurement'?(canDeleteProcurement?remove:undefined):(resource==='users'||(resource==='divisions'&&canManageDivisions)||(resource==='equipment'&&canManageEquipment)||(resource==='complaints'&&canManageComplaints)||(resource==='jobs'&&canManageJobs)?remove:undefined)}
    addLabel={`Add ${def.title.replace(/s$/,'')}`}
   />
   {modal && (
    <Modal title={`${editing?'Edit':'Add'} ${def.title}`} onClose={() => setModal(false)}>
     <form className="record-form" onSubmit={save}>
      {def.fields.map(([key,label,type,required,options]) => (
       <label key={key}>
        {label}
        {type==='textarea' ? (
         <textarea required={!!required} value={form[key]??''} onChange={e=>changeField(key,e)}/>
        ) : type==='select' ? (
         <select required={!!required} value={form[key]??''} onChange={e=>changeField(key,e)}>
          <option value="">Select...</option>
          {key==='division'
           ? divisions.map(d => <option key={d._id} value={d._id}>{d.code ? `${d.code} - ${d.name}` : d.name}</option>)
           : key==='equipment'
             ? equipmentOptions.map(e => <option key={e._id} value={e._id}>{e.assetNumber ? `${e.assetNumber} - ${e.name}` : e.name}</option>)
             : key==='supplier' && resource==='procurement'
             ? relatedSuppliers.map(supplier => <option key={supplier} value={supplier}>{supplier}</option>)
             : key==='complaint'
             ? complaintOptions.filter(c=>!form.equipment||(c.equipment?._id||c.equipment)===form.equipment).map(c => <option key={c._id} value={c._id}>{c.complaintNumber}</option>)
             : key==='assignedTechnician'
               ? technicianOptions.map(t => <option key={t._id} value={t._id}>{t.name}</option>)
               : (options||[]).map(o => <option key={o} value={o}>{o}</option>)}
         </select>
        ) : (
         <input type={type} required={!!required} value={form[key]??''} onChange={e=>changeField(key,e)}/>
        )}
       </label>
      ))}
      {error && <div className="alert">{error}</div>}
      <div className="form-actions">
       <button type="button" className="secondary-btn" onClick={() => setModal(false)}>Cancel</button>
       <button className="primary-btn" disabled={busy}>{busy?'Saving...':'Save record'}</button>
      </div>
     </form>
    </Modal>
   )}
  </>
 );
}
