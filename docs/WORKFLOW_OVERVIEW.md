# Workflow overview

## Equipment
Create a unique asset number for each item. Capture identity, category, manufacturer, model, serial number, facility/division, location, acquisition, warranty, condition and operational status. Confirm the official asset-numbering convention before importing records.

## Complaints and maintenance
A user reports a complaint against an equipment record. The complaint receives a generated complaint reference. Authorized staff review and update its status. A maintenance job can be created against the equipment and optionally linked to the complaint. Technicians record findings, work completed, parts and costs. Close the job only after the required internal approval.

## Procurement
Record the request reference, description, estimated value, supplier, purchase order number and stage. Stages included: Request Raised, Under Review, TEC, Approval Pending, PO Issued, Goods Arrived, Inspection, Completed and Cancelled. These stages are configurable in code and must be aligned with approved NMRA procurement procedures.

## Spare parts
Maintain part code, description, quantity, reorder level, unit, cost, supplier and storage location. The dashboard reports items at or below their reorder level. Stock deductions and approvals should be added after the official store workflow is confirmed.

## Agreements
Track warranty, service agreement or maintenance contract references, coverage, provider, start/end dates, value and terms. Review expiry alerts and escalation rules with the responsible division.

## Access roles
- admin: full user/division administration, audit access and deletion
- bme: equipment and operational records
- technician: maintenance-related operational records
- procurement: procurement and operational records
- division_user: intended for future scoped division access
- viewer: intended for future read-only access

Important: this starter enforces role checks on write routes, but does not yet enforce per-division data scoping for division_user/viewer. Complete and test that policy before deployment.
