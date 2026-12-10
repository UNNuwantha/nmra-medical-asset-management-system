import { Search } from 'lucide-react';
export default function DataTable({title,subtitle,columns,rows,search,setSearch,onAdd,addLabel='Add record',onEdit,onDelete,canEdit=true}) {
 return <section className="panel"><div className="panel-head"><div><h2>{title}</h2><p>{subtitle}</p></div>{onAdd&&canEdit&&<button className="primary-btn" onClick={onAdd}>＋ {addLabel}</button>}</div>
 <div className="table-tools"><div className="searchbox"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search records..."/></div><span>{rows.length} records</span></div>
 <div className="table-wrap"><table><thead><tr>{columns.map(c=><th key={c.key}>{c.label}</th>)}{(onEdit||onDelete)&&<th>Actions</th>}</tr></thead><tbody>{rows.length?rows.map((row,i)=><tr key={row._id||i}>{columns.map(c=><td key={c.key}>{c.render?c.render(row):row[c.key] ?? '—'}</td>)}{(onEdit||onDelete)&&<td><div className="actions">{onEdit&&<button onClick={()=>onEdit(row)}>Edit</button>}{onDelete&&<button className="danger-link" onClick={()=>onDelete(row)}>Delete</button>}</div></td>}</tr>):<tr><td colSpan={columns.length+1} className="empty">No records found. Add a record or change your search.</td></tr>}</tbody></table></div>
 </section>;
}
