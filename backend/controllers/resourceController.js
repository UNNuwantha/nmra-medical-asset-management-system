import bcrypt from 'bcryptjs';
import { User, Division, Equipment, Complaint, Job, Procurement, Part, Agreement, Notification, AuditLog } from '../models/index.js';
import { makeNumber } from '../utils/number.js';
import { audit } from '../services/auditService.js';

const configs = {
  users: { Model: User, populate: 'division', admin: true },
  divisions: { Model: Division, admin: true },
  equipment: { Model: Equipment, populate: 'division', prefix: 'AST', required: ['assetNumber','name'] },
  complaints: { Model: Complaint, populate: 'equipment division reportedBy departmentHead serviceAgreement', prefix: 'CMP', required: ['subject','description'] },
  jobs: { Model: Job, populate: 'equipment assignedTechnician complaint procurementOfficer', prefix: 'JOB', required: ['equipment'] },
  procurement: { Model: Procurement, populate: 'equipment division requestedBy', prefix: 'PRC', required: ['referenceNumber','description'] },
  parts: { Model: Part, prefix: 'PRT', required: ['partCode','name'] },
  agreements: { Model: Agreement, populate: 'equipment division bmetApprover procurementOfficer', required: ['agreementNumber','title'] }
};
const pick = (obj, keys) => Object.fromEntries(keys.filter(k => obj[k] !== undefined).map(k => [k, obj[k]]));
const sanitizeEmptyValues = body => {
  Object.keys(body).forEach(key => {
    if (typeof body[key] === 'string' && body[key].trim() === '') delete body[key];
  });
  return body;
};
export async function listResource(req, res) {
  const { Model, populate } = configs[req.params.resource];
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.params.resource === 'complaints' && req.query.equipment) filter.equipment = req.query.equipment;
  if (req.query.search) {
    const rx = new RegExp(req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const fields = { equipment: ['assetNumber','name','serialNumber'], complaints: ['complaintNumber','subject'], jobs: ['jobNumber'], parts: ['partCode','name'], divisions: ['name','code'], procurement: ['referenceNumber','description'], agreements: ['agreementNumber','title'], users: ['name','email'] }[req.params.resource] || [];
    if (fields.length) filter.$or = fields.map(f => ({ [f]: rx }));
  }
  let query = Model.find(filter).sort({ createdAt: -1 }).limit(Math.min(Number(req.query.limit) || 200, 500));
  if (populate) query = query.populate(populate);
  res.json({ data: await query });
}
export async function createResource(req, res) {
  const resource = req.params.resource, cfg = configs[resource], body = sanitizeEmptyValues({ ...req.body });
  if (cfg.required) {
    const missing = cfg.required.filter(k => !body[k]);
    if (missing.length) return res.status(400).json({ message: `Required fields: ${missing.join(', ')}` });
  }
  if (resource === 'users') {
    if (!body.password || body.password.length < 10) return res.status(400).json({ message: 'Password must contain at least 10 characters' });
    body.password = await bcrypt.hash(body.password, 12);
  }
  if (resource === 'complaints') { if (!body.unlistedEquipment && !body.equipment) return res.status(400).json({ message: 'Select registered equipment or mark it as unlisted' }); body.complaintNumber ||= makeNumber('CMP'); body.reportedBy = req.user._id; }
  if (resource === 'jobs') { body.jobNumber ||= makeNumber('JOB'); body.procurementOfficer ||= ['Procurement Officer','procurement'].includes(req.user.role) ? req.user._id : undefined; }
  if (resource === 'equipment') body.createdBy = req.user._id;
  if (resource === 'equipment' && body.division) {
    let division = null;
    if (/^[a-f\d]{24}$/i.test(body.division)) division = await Division.findById(body.division);
    if (!division) division = await Division.findOne({ $or: [{ code: body.division.toUpperCase() }, { name: body.division }] });
    if (!division) return res.status(400).json({ message: 'Please select a valid division' });
    body.division = division._id;
  }
  if (resource === 'agreements' && body.equipment) {
    const equipmentId = Array.isArray(body.equipment) ? body.equipment[0] : body.equipment;
    let equipment = null;
    if (/^[a-f\d]{24}$/i.test(equipmentId)) equipment = await Equipment.findById(equipmentId);
    if (!equipment) equipment = await Equipment.findOne({ $or: [{ assetNumber: equipmentId }, { name: equipmentId }] });
    if (!equipment) return res.status(400).json({ message: 'Please select a valid equipment item' });
    body.equipment = [equipment._id];
  }
  if (['complaints','jobs','procurement'].includes(resource) && body.equipment) {
    let equipment = null;
    if (/^[a-f\d]{24}$/i.test(body.equipment)) equipment = await Equipment.findById(body.equipment);
    if (!equipment) equipment = await Equipment.findOne({ $or: [{ assetNumber: body.equipment }, { name: body.equipment }] });
    if (!equipment) return res.status(400).json({ message: 'Please select a valid equipment item' });
    body.equipment = equipment._id;
  }
  if (resource === 'jobs' && body.complaint) {
    let complaint = null;
    if (/^[a-f\d]{24}$/i.test(body.complaint)) complaint = await Complaint.findById(body.complaint);
    if (!complaint) complaint = await Complaint.findOne({ complaintNumber: body.complaint });
    if (!complaint) return res.status(400).json({ message: 'Please select a valid complaint' });
    body.complaint = complaint._id;
  }
  if (resource === 'jobs' && body.assignedTechnician) {
    let technician = null;
    if (/^[a-f\d]{24}$/i.test(body.assignedTechnician)) technician = await User.findOne({ _id: body.assignedTechnician, role: { $in: ['Technician','technician'] }, active: true });
    if (!technician) technician = await User.findOne({ name: body.assignedTechnician, role: { $in: ['Technician','technician'] }, active: true });
    if (!technician) return res.status(400).json({ message: 'Please select a valid technician' });
    body.assignedTechnician = technician._id;
  }
  if (resource === 'procurement' && body.equipment) {
    const equipment = await Equipment.findById(body.equipment);
    if (body.supplier) {
      if (!equipment?.supplier || String(body.supplier).trim() !== String(equipment.supplier).trim()) {
        return res.status(400).json({ message: 'Please select a supplier associated with the selected equipment' });
      }
      body.supplier = equipment.supplier;
    }
  }
  const doc = await cfg.Model.create(body);
  await audit(req, 'CREATE', resource, doc._id, body.name || body.assetNumber || body.subject || '');
  const safe = doc.toObject();
  if (resource === 'users') delete safe.password;
  res.status(201).json({ data: safe });
}
export async function updateResource(req, res) {
  const resource = req.params.resource, cfg = configs[resource], body = sanitizeEmptyValues({ ...req.body });
  if (resource === 'users' && body.password) body.password = await bcrypt.hash(body.password, 12);
  if (resource === 'users' && !body.password) delete body.password;
  if (resource === 'users') delete body.role;
  if (resource === 'equipment' && body.division) {
    let division = null;
    if (/^[a-f\d]{24}$/i.test(body.division)) division = await Division.findById(body.division);
    if (!division) division = await Division.findOne({ $or: [{ code: body.division.toUpperCase() }, { name: body.division }] });
    if (!division) return res.status(400).json({ message: 'Please select a valid division' });
    body.division = division._id;
  }
  if (resource === 'agreements' && body.equipment) {
    const equipmentId = Array.isArray(body.equipment) ? body.equipment[0] : body.equipment;
    let equipment = null;
    if (/^[a-f\d]{24}$/i.test(equipmentId)) equipment = await Equipment.findById(equipmentId);
    if (!equipment) equipment = await Equipment.findOne({ $or: [{ assetNumber: equipmentId }, { name: equipmentId }] });
    if (!equipment) return res.status(400).json({ message: 'Please select a valid equipment item' });
    body.equipment = [equipment._id];
  }
  if (['complaints','jobs','procurement'].includes(resource) && body.equipment) {
    let equipment = null;
    if (/^[a-f\d]{24}$/i.test(body.equipment)) equipment = await Equipment.findById(body.equipment);
    if (!equipment) equipment = await Equipment.findOne({ $or: [{ assetNumber: body.equipment }, { name: body.equipment }] });
    if (!equipment) return res.status(400).json({ message: 'Please select a valid equipment item' });
    body.equipment = equipment._id;
  }
  if (resource === 'jobs' && body.complaint) {
    let complaint = null;
    if (/^[a-f\d]{24}$/i.test(body.complaint)) complaint = await Complaint.findById(body.complaint);
    if (!complaint) complaint = await Complaint.findOne({ complaintNumber: body.complaint });
    if (!complaint) return res.status(400).json({ message: 'Please select a valid complaint' });
    body.complaint = complaint._id;
  }
  if (resource === 'jobs' && body.assignedTechnician) {
    let technician = null;
    if (/^[a-f\d]{24}$/i.test(body.assignedTechnician)) technician = await User.findOne({ _id: body.assignedTechnician, role: { $in: ['Technician','technician'] }, active: true });
    if (!technician) technician = await User.findOne({ name: body.assignedTechnician, role: { $in: ['Technician','technician'] }, active: true });
    if (!technician) return res.status(400).json({ message: 'Please select a valid technician' });
    body.assignedTechnician = technician._id;
  }
  if (resource === 'procurement' && body.equipment) {
    const equipment = await Equipment.findById(body.equipment);
    if (body.supplier) {
      if (!equipment?.supplier || String(body.supplier).trim() !== String(equipment.supplier).trim()) {
        return res.status(400).json({ message: 'Please select a supplier associated with the selected equipment' });
      }
      body.supplier = equipment.supplier;
    }
  }
  let doc;
  if (resource === 'jobs') {
    doc = await cfg.Model.findById(req.params.id);
    if (doc) { Object.assign(doc, body); await doc.save(); }
  } else {
    doc = await cfg.Model.findByIdAndUpdate(req.params.id, body, { new: true, runValidators: true }).select(resource === 'users' ? '-password' : '');
  }
  if (!doc) return res.status(404).json({ message: 'Record not found' });
  await audit(req, 'UPDATE', resource, doc._id, JSON.stringify(Object.keys(body)));
  res.json({ data: doc });
}
export async function deleteResource(req, res) {
  const cfg = configs[req.params.resource];
  const doc = await cfg.Model.findByIdAndDelete(req.params.id);
  if (!doc) return res.status(404).json({ message: 'Record not found' });
  await audit(req, 'DELETE', req.params.resource, doc._id);
  res.json({ message: 'Record deleted' });
}
export async function dashboard(req, res) {
  const [equipment, complaints, openJobs, users, procurement, parts, procurementStages, agreementStatuses, expiringAgreements] = await Promise.all([
    Equipment.countDocuments(), Complaint.countDocuments({ status: { $nin: ['Resolved','Rejected'] } }),
    Job.countDocuments({ status: { $nin: ['Completed','Cancelled'] } }), User.countDocuments({ active: true }),
    Procurement.countDocuments({ stage: { $nin: ['Completed','Cancelled'] } }),
    Part.countDocuments({ $expr: { $lte: ['$quantity','$reorderLevel'] } }),
    Procurement.aggregate([{ $group: { _id: '$stage', count: { $sum: 1 } } }]),
    Agreement.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Agreement.countDocuments({ status: 'Active', endDate: { $gte: new Date(), $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } })
  ]);
  const recentComplaints = await Complaint.find().populate('equipment','assetNumber name').sort({ createdAt: -1 }).limit(5);
  const recentJobs = await Job.find().populate('equipment','assetNumber name').sort({ createdAt: -1 }).limit(5);
  res.json({ data: {
    equipment, complaints, openJobs, users, procurement, lowStock: parts,
    procurementTotal: procurementStages.reduce((total, item) => total + item.count, 0),
    procurementStages: Object.fromEntries(procurementStages.map(item => [item._id, item.count])),
    agreementTotal: agreementStatuses.reduce((total, item) => total + item.count, 0),
    agreementStatuses: Object.fromEntries(agreementStatuses.map(item => [item._id, item.count])),
    expiringAgreements, recentComplaints, recentJobs
  } });
}
export async function notifications(req, res) {
  res.json({ data: await Notification.find({ $or: [{ user: req.user._id }, { user: null }] }).sort({ createdAt: -1 }).limit(100) });
}
export async function markNotification(req, res) {
  const doc = await Notification.findOneAndUpdate({ _id: req.params.id, $or: [{ user: req.user._id }, { user: null }] }, { read: true }, { new: true });
  if (!doc) return res.status(404).json({ message: 'Notification not found' });
  res.json({ data: doc });
}
export async function auditList(req, res) {
  res.json({ data: await AuditLog.find().populate('actor','name email').sort({ createdAt: -1 }).limit(300) });
}
export function configFor(resource) { return configs[resource]; }
