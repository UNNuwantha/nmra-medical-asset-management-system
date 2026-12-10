import { useEffect, useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { api } from '../services/api';
import { date, money, titleCase } from '../utils/format';
import { useAuth } from '../context/AuthContext';
const defs = {
 equipment:{title:'Medical Equipment',subtitle:'Register and monitor medical equipment across divisions and facilities.',fields:[['assetNumber','Asset number','text',true],['name','Equipment name','text',true],['category','Category','text'],['manufacturer','Manufacturer','text'],['model','Model','text'],['serialNumber','Serial number','text'],['division','Division','select',false,[]],['location','Location','text'],['purchaseDate','Purchase date','date'],['purchaseCost','Purchase cost (LKR)','number'],['warrantyEnd','Warranty end','date'],['status','Status','select',false,['Working','Out of order','Condemmed']],['condition','Condition','select',false,['New','Good','Fair','Poor','Damaged']],['supplier','Supplier','text'],['notes','Notes','textarea']]},
 divisions:{title:'Divisions & Facilities',subtitle:'Manage organizational divisions and facility records.',fields:[['name','Division / facility name','text',true],['code','Code','text'],['type','Type','select',false,['Biological','Chemical','Micro','Micro Biological']],['address','Address','text'],['contactPerson','Contact person','text'],['phone','Phone','text']]},
 users:{title:'User Management',subtitle:'Manage system accounts and login approval.',fields:[['name','Full name','text',true],['email','Email','email',true],['password','Temporary password','password'],['phone','Phone','text'],['active','Active','select',true,['true','false']]]},
 complaints:{title:'Complaints',subtitle:'Capture equipment faults and follow their resolution.',fields:[['equipment','Equipment','select',true,[]],['subject','Subject','text',true],['description','Description','textarea',true],['priority','Priority','select',false,['Critical','High','Medium','Low']],['status','Status','select',false,['Not Working','Out of order','Condemned']]]},
 jobs:{title:'Maintenance Jobs',subtitle:'Assign and track inspection, repair and preventive maintenance work.',fields:[['equipment','Equipment','select',true,[]],['complaint','Complaint','select',false,[]],['assignedTechnician','Technician Name','select',false,[]],['jobType','Job type','select',true,['Preventive Maintenance','Corrective Maintenance','Calibration','Inspection / Safety Check','Installation / Commissioning','Decommissioning / Condemnation']],['status','Status','select',true,['Working','Not Working','Out of order','Condemned']],['findings','Findings','textarea'],['workDone','Work completed','textarea'],['estimatedCost','Estimated cost (LKR)','number'],['actualCost','Actual cost (LKR)','number'],['remarks','Remarks','textarea']]},
 procurement:{title:'Procurement Tracking',subtitle:'Monitor procurement requests and key approval and delivery milestones.',fields:[['referenceNumber','Reference number','text',true],['description','Description','textarea',true],['equipment','Equipment ID','select',true,[]],['supplier','Supplier','select',false,[]],['estimatedValue','Estimated value (LKR)','number'],['poNumber','Purchase order number','text'],['stage','Stage','select',false,['Request Raised','Under Review','TEC','Approval Pending','PO Issued','Goods Arrived','Inspection','Completed','Cancelled']],['expectedDate','Expected date','date'],['receivedDate','Received date','date'],['notes','Notes','textarea']]},
 parts:{title:'Spare Parts & Accessories',subtitle:'Track stock quantities and reorder thresholds.',fields:[['partCode','Part code','text',true],['name','Part name','text',true],['category','Category','text'],['quantity','Available quantity','number'],['reorderLevel','Reorder level','number'],['unit','Unit','text'],['unitCost','Unit cost (LKR)','number'],['supplier','Supplier','text'],['storageLocation','Storage location','text']]},
 agreements:{title:'Warranties & Service Agreements',subtitle:'Track service coverage, providers and expiry dates.',fields:[['agreementNumber','Agreement number','text',true],['equipment','Equipment ID','select',true,[]],['title','Agreement title','text',true],['provider','Provider','text'],['type','Agreement type','select',false,['Warranty','Service Agreement','Maintenance Contract']],['startDate','Start date','date'],['endDate','End date','date'],['value','Agreement value (LKR)','number'],['contactDetails','Contact details','text'],['terms','Terms / notes','textarea']]}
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
 const def=defs[resource]; const [rows,setRows]=useState([]),[divisions,setDivisions]=useState([]),[equipmentOptions,setEquipmentOptions]=useState([]),[complaintOptions,setComplaintOptions]=useState([]),[technicianOptions,setTechnicianOptions]=useState([]),[search,setSearch]=useState(''),[modal,setModal]=useState(false),[editing,setEditing]=useState(null),[form,setForm]=useState({}),[error,setError]=useState(''),[busy,setBusy]=useState(false);
 const selectedEquipment=equipmentOptions.find(e=>e._id===form.equipment);
 const relatedSuppliers=selectedEquipment?.supplier ? [selectedEquipment.supplier] : [];
 async function load(){try{const r=await api(`/${resource}?limit=300`);setRows(r.data||[]);if(resource==='equipment'){const d=await api('/divisions?limit=300');setDivisions(d.data||[])}if(['equipment','complaints','jobs','procurement','agreements'].includes(resource)){const e=await api('/equipment?limit=300');setEquipmentOptions(e.data||[])}}catch(e){setError(e.message)}}
 useEffect(()=>{load()},[resource]);
 useEffect(()=>{if(resource==='jobs'){api('/complaints?limit=300').then(r=>setComplaintOptions(r.data||[])).catch(e=>setError(e.message));api('/technicians?limit=300').then(r=>setTechnicianOptions(r.data||[])).catch(e=>setError(e.message));}},[resource]);
 const filtered=useMemo(()=>rows.filter(r=>JSON.stringify(r).toLowerCase().includes(search.toLowerCase())),[rows,search]);
 const columns=useMemo(()=> {
  const keys={equipment:['assetNumber','name','category','manufacturer','status','warrantyEnd'],divisions:['name','code','type','address','phone'],users:['name','email','role','active','lastLogin'],complaints:['complaintNumber','equipment','equipmentName','subject','priority','status','createdAt'],jobs:['jobNumber','jobType','status','assignedTechnician','createdAt'],procurement:['referenceNumber','description','stage','supplier','expectedDate'],parts:['partCode','name','quantity','reorderLevel','unitCost'],agreements:['agreementNumber','equipment','title','provider','type','endDate','status']}[resource];
  return keys.map(key=>({key,label:key==='equipment'?'Equipment ID':key==='equipmentName'?'Equipment Name':key==='assignedTechnician'?'Technician Name':titleCase(key),render:r=>key==='createdAt'||key.toLowerCase().includes('date')||key==='warrantyEnd'||key==='lastLogin'?date(r[key]):key==='unitCost'?money(r[key]):key==='division'?r[key]?.name||'—':key==='equipment'?(Array.isArray(r[key])?r[key].map(e=>e?.assetNumber||e?.name).filter(Boolean).join(', '):r[key]?.assetNumber||'—'):key==='equipmentName'?r.equipment?.name||'—':key==='assignedTechnician'?r[key]?.name||'—':typeof r[key]==='object'&&r[key]!==null?JSON.stringify(r[key]):String(r[key]??'—')}))
 },[resource]);
 function open(row){setEditing(row||null);const initial={};def.fields.forEach(([k])=>initial[k]=k==='division'?(row?.division?._id||row?.division||''):k==='equipment'?(Array.isArray(row?.equipment)?row.equipment[0]?._id||row.equipment[0]||'':row?.equipment?._id||row?.equipment||''):k==='complaint'?(row?.complaint?._id||row?.complaint||''):k==='assignedTechnician'?(row?.assignedTechnician?._id||row?.assignedTechnician||''):k==='active'?(row?.[k]===undefined?'true':String(row[k])):(row?.[k]??''));if(!row&&resource==='users')initial.role='';if(resource==='procurement'){const selected=equipmentOptions.find(e=>e._id===initial.equipment);initial.supplier=selected?.supplier||''}setForm(initial);setError('');setModal(true)}
 function changeField(key,e){setForm(current=>{if(key==='equipment'){const selected=equipmentOptions.find(item=>item._id===e.target.value);return {...current,equipment:e.target.value,supplier: selected?.supplier||''};}return {...current,[key]:e.target.value}})}
 async function save(e){e.preventDefault();setBusy(true);setError('');try{const payload={...form};def.fields.forEach(([k, , type])=>{if(type==='number'&&payload[k]!==''&&payload[k]!=null)payload[k]=Number(payload[k]);if(type==='select'&&k==='active')payload[k]=payload[k]==='true'});if(!payload.password)delete payload.password;await api(`/${resource}${editing?`/${editing._id}`:''}`,{method:editing?'PUT':'POST',body:JSON.stringify(payload)});setModal(false);load()}catch(e){setError(e.message)}finally{setBusy(false)}}
 async function remove(row){if(!confirm(`Delete ${row.name||row.assetNumber||row.referenceNumber||'this record'}?`))return;try{await api(`/${resource}/${row._id}`,{method:'DELETE'});load()}catch(e){alert(e.message)}}
 return (
  <>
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
