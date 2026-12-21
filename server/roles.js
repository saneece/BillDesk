'use strict';
// Rights, and the roles that bundle them. Admin always has every right, so nobody can lock the household out.
const RIGHTS = [
  ['pay', 'Pay bills, record payments and add confirmation numbers'],
  ['sort', 'Sort bank activity'],
  ['buy', 'Add purchases'],
  ['balances', 'Update balances'],
  ['month', 'Adjust this month’s budget'],
  ['sites', 'Change payee websites'],
  ['plan', 'Edit trackables, categories and every month’s budget'],
  ['accounts', 'Edit accounts, groups, income, loans and payoff plans'],
  ['fix', 'Correct or remove any recorded payment'],
  ['banks', 'Connect banks and change bank settings'],
  ['data', 'Import and export data, add past payments, connect other PCs'],
  ['people', 'Manage users and roles, and read the change log']
];
const ALL = RIGHTS.map(r => r[0]);
const BUILT = [{ id: 'Admin', name: 'Admin', rights: ALL }, { id: 'Member', name: 'Member', rights: ['pay', 'sort', 'buy', 'balances', 'month', 'sites'] }, { id: 'Read-only', name: 'Read-only', rights: [] }];
// Roles saved before 1.6 were fixed; the first start gives them their old rights.
const ensure = db => { db.roles ??= BUILT.map(r => ({ ...r, rights: [...r.rights] })); const a = db.roles.find(r => r.id == 'Admin'); if (a) a.rights = [...ALL]; else db.roles.unshift({ id: 'Admin', name: 'Admin', rights: [...ALL] }); return db.roles; };
const rightsOf = (roles, id) => id == 'Admin' ? [...ALL] : [...((roles || BUILT).find(r => r.id == id)?.rights || [])];
module.exports = { RIGHTS, ALL, BUILT, ensure, rightsOf };
