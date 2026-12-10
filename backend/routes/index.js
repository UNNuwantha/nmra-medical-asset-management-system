import { Router } from 'express';
import asyncHandler from 'express-async-handler';
import { protect, allowRoles } from '../middleware/auth.js';
import { login, me, register } from '../controllers/authController.js';
import * as ctrl from '../controllers/resourceController.js';
import { User } from '../models/index.js';
const router = Router();
router.post('/auth/login', asyncHandler(login));
router.post('/auth/register', asyncHandler(register));
router.use(protect);
router.get('/auth/me', asyncHandler(me));
router.get('/dashboard', asyncHandler(ctrl.dashboard));
const resources = ['users','divisions','equipment','complaints','jobs','procurement','parts','agreements'];
for (const resource of resources) {
  const cfg = ctrl.configFor(resource);
  const systemAdminRoles = ['Super Administrator','admin'];
  const administratorRoles = ['Super Administrator','NMRA Administrator','admin'];
  const biomedicalRoles = ['Biomedical Engineer','bme','Technician','technician'];
  const procurementRoles = ['Procurement Officer','procurement','Inventory Officer'];
  const departmentRoles = ['Department Head','division_user'];
  const equipmentRoles = ['Super Administrator','NMRA Administrator','admin','Biomedical Engineer','bme'];
  const divisionRoles = ['Super Administrator','NMRA Administrator','admin'];
  const writeRoles = cfg.admin
    ? resource === 'divisions' ? divisionRoles : systemAdminRoles
    : resource === 'equipment'
      ? equipmentRoles
      : resource === 'complaints' || resource === 'jobs'
        ? [...administratorRoles, ...biomedicalRoles, ...departmentRoles]
        : resource === 'procurement' || resource === 'parts'
          ? [...administratorRoles, ...procurementRoles, ...departmentRoles]
          : [...administratorRoles, ...departmentRoles];
  if (resource === 'users') {
    router.get(`/${resource}`, allowRoles(...systemAdminRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, asyncHandler((req,res) => res.status(403).json({ message: 'User accounts must be created through registration' })));
    router.put(`/${resource}/:id`, allowRoles(...systemAdminRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...systemAdminRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  } else if (resource === 'complaints') {
    router.get(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.createResource(req,res); }));
    router.put(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  } else if (resource === 'jobs') {
    router.get(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, allowRoles('Technician','technician'), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.createResource(req,res); }));
    router.put(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  } else if (resource === 'procurement') {
    router.get(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, allowRoles('Procurement Officer','procurement'), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.createResource(req,res); }));
    router.put(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  } else if (resource === 'parts') {
    const partsCreatorRoles = ['Super Administrator','NMRA Administrator','admin','Biomedical Engineer','bme','Technician','technician','Inventory Officer','Department Head','division_user'];
    router.get(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, allowRoles(...partsCreatorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.createResource(req,res); }));
    router.put(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  } else if (resource === 'agreements') {
    const agreementCreatorRoles = ['Super Administrator','NMRA Administrator','admin','Procurement Officer','procurement','Inventory Officer','inventory'];
    router.get(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, allowRoles(...agreementCreatorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.createResource(req,res); }));
    router.put(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...administratorRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  } else {
    router.get(`/${resource}`, asyncHandler((req,res) => { req.params.resource = resource; return ctrl.listResource(req,res); }));
    router.post(`/${resource}`, allowRoles(...writeRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.createResource(req,res); }));
    router.put(`/${resource}/:id`, allowRoles(...writeRoles), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.updateResource(req,res); }));
    router.delete(`/${resource}/:id`, allowRoles(...(resource === 'equipment' ? equipmentRoles : resource === 'divisions' ? divisionRoles : administratorRoles)), asyncHandler((req,res) => { req.params.resource = resource; return ctrl.deleteResource(req,res); }));
  }
}
router.get('/notifications', asyncHandler(ctrl.notifications));
router.patch('/notifications/:id/read', asyncHandler(ctrl.markNotification));
router.get('/audit', allowRoles('Super Administrator','NMRA Administrator','admin'), asyncHandler(ctrl.auditList));
router.get('/technicians', asyncHandler(async (req,res) => {
  const technicians = await User.find({ role: { $in: ['Technician','technician'] }, active: true }).select('_id name email role').sort({ name: 1 });
  res.json({ data: technicians });
}));
export default router;
