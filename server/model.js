const seed = [
  ['AST-001','Oxygen concentrator','Emergency','Respiratory','High','Out of service','2026-11-12','2026-12-04','2023-03-12',24000],
  ['AST-002','Dialysis machine','Dialysis','Treatment','High','Operational','2026-11-19','2026-12-08','2023-02-08',10000],
  ['AST-003','Generator','Facilities & Utilities','Power','High','Needs attention','2026-11-03','2026-11-28','2022-06-30',64500],
  ['AST-004','Ultrasound','Radiology','Imaging','Medium','Operational','2026-11-23','2026-12-10','2024-05-02',0],
  ['AST-005','Hematology analyser','Laboratory','Diagnostics','High','Operational','2026-11-17','2026-12-05','2023-12-15',6000],
  ['AST-006','Solar inverter','Facilities & Utilities','Power','Medium','Needs attention','2026-11-05','2026-12-12','2023-02-21',15000],
  ['AST-007','Infusion pump','Emergency','Infusion','High','Operational','2026-11-18','2026-12-14','2024-08-21',0],
  ['AST-008','Cold-chain refrigerator','Pharmacy','Cold chain','High','Needs attention','2026-11-10','2026-12-02','2022-04-13',26000],
  ['AST-009','Suction pump','Theatres','Respiratory','High','Operational','2026-11-22','2026-12-19','2023-06-11',0],
  ['AST-010','Blood pressure monitor','Outpatient','Monitoring','Medium','Operational','2026-11-20','2026-12-15','2024-05-18',0],
];
const roles = ['Facility Administrator','Biomedical Engineer','Facility Supervisor','State Oversight'];
const allowed = (role, ...accepted) => {
  if (!accepted.includes(role)) throw error(403, 'Switch to the required role to complete this action.');
};
const error = (status, message) => Object.assign(new Error(message), {status});
const value = (data, key, max, required = true) => {
  const answer = typeof data[key] === 'string' ? data[key].trim() : '';
  if ((required && !answer) || answer.length > max) throw error(400, `Check the ${key} field.`);
  return answer;
};
const time = () => new Date().toISOString();
const facility = {name:'Central Teaching Hospital (Demo)', reference:'HFR-DEMO-001', location:'Abuja, FCT'};
const read = (db, sql, ...params) => db.prepare(sql).bind(...params);
const success = (body, status = 200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
const ticket = row => ({...row, number:`WO-DEMO-${String(row.id + 183).padStart(4,'0')}`});

async function snapshot(db) {
  if (!(await read(db, 'SELECT id FROM assets LIMIT 1').first())) {
    await db.batch(seed.map(asset => read(db, 'INSERT OR IGNORE INTO assets VALUES (?,?,?,?,?,?,?,?,?,?)', ...asset)));
  }
  const [assets, orders] = await Promise.all([
    read(db,'SELECT * FROM assets ORDER BY id').all(),
    read(db,'SELECT * FROM orders ORDER BY id DESC').all()
  ]);
  const work = orders.results.map(ticket);
  const latest = new Map();
  for (const entry of work) if (!latest.has(entry.asset_id)) latest.set(entry.asset_id, entry);
  const equipment = assets.results.map(item => {
    const order = latest.get(item.id);
    const accumulated = work.filter(o => o.asset_id === item.id && o.status === 'Verified').reduce((sum, o) => sum + o.cost, item.cost);
    return {...item, status:order ? order.status === 'Verified' ? 'Operational' : item.initial_status === 'Out of service' || order.severity === 'High' ? 'Out of service' : 'Needs attention' : item.initial_status, cost:accumulated, last_check:order?.verified_at ?? null};
  });
  const totals = equipment.reduce((a, e) => ({...a,[e.status]:(a[e.status] ?? 0)+1}), {'Operational':204,'Needs attention':27,'Out of service':9,'Not verified':0});
  const oxygen = equipment.find(e => e.id === 'AST-001');
  const risks = oxygen.status === 'Operational' ? 0 : 1;
  return {equipment, work, totals, risks};
}

export async function api(request, env) {
  try {
    const user = request.headers.get('oai-authenticated-user-id') || env.LOCAL_USER;
    if (!user) throw error(401, 'Sign in to open the Traily workspace.');
    const url = new URL(request.url);
    if (request.method !== 'GET') {
      if (request.headers.get('Origin') !== url.origin) throw error(403,'Open the workspace directly before submitting changes.');
      if (!request.headers.get('Content-Type')?.startsWith('application/json')) throw error(415,'Use a JSON request.');
    }
    const db = env.DB;
    const role = (await read(db,'SELECT role FROM roles WHERE user_id=?',user).first())?.role ?? roles[0];
    if (request.method === 'GET' && url.pathname === '/api/workspace') {
      const {equipment,work,totals,risks} = await snapshot(db);
      const base = {role, roles, facility, totals, risks, asOf:time(), portfolio:[
        {name:facility.name, reference:facility.reference, area:'AMAC', available:totals.Operational, total:Object.values(totals).reduce((a,b)=>a+b,0), risks, linked:true},
        {name:'North District Hospital (Demo)', reference:'HFR-DEMO-002', area:'Bwari', available:6,total:8,risks:0},
        {name:'Capital General Hospital (Demo)', reference:'HFR-DEMO-003',area:'Gwagwalada',available:5,total:8,risks:1}
      ]};
      return success(role === 'State Oversight' ? base : {...base,equipment,work});
    }
    if (request.method !== 'POST') throw error(404,'This page was not found.');
    const body = await request.text();
    if (body.length > 10000) throw error(413,'The submitted details are too long.');
    let data;
    try { data = JSON.parse(body); } catch { throw error(400,'The submitted details are invalid.'); }
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw error(400,'The submitted details are invalid.');
    if (url.pathname === '/api/role') {
      if (!roles.includes(data.role)) throw error(400,'Choose a listed demo role.');
      await read(db,'INSERT INTO roles VALUES (?, ?) ON CONFLICT(user_id) DO UPDATE SET role=excluded.role',user,data.role).run();
      return success({role:data.role});
    }
    if (url.pathname === '/api/orders') {
      allowed(role, roles[0],roles[1]);
      const asset = value(data,'asset',24);
      const problem = value(data,'problem',500);
      const impact = value(data,'impact',500);
      const key = value(data,'requestKey',80);
      if (!['High','Medium','Low'].includes(data.severity)) throw error(400,'Select a priority.');
      if (!(await read(db,'SELECT id FROM assets WHERE id=?',asset).first())) throw error(404,'Equipment record not found.');
      let order = await read(db,'SELECT * FROM orders WHERE request_key=?',key).first();
      if (order) {
        if (order.asset_id !== asset) throw error(409,'This draft key is already in use.');
        return success({order:ticket(order)});
      }
      try {
        order = await read(db,`INSERT INTO orders (request_key,asset_id,problem,impact,severity,status,reporter,created_at)
          VALUES (?,?,?,?,?,'New',?,?) RETURNING *`,key,asset,problem,impact,data.severity,role,time()).first();
      } catch (failure) {
        order = await read(db,'SELECT * FROM orders WHERE request_key=?',key).first();
        if (order?.asset_id === asset) return success({order:ticket(order)});
        if (await read(db,"SELECT id FROM orders WHERE asset_id=? AND status <> 'Verified'",asset).first()) throw error(409,'This equipment already has an open work order.');
        throw failure;
      }
      return success({order:ticket(order)},201);
    }
    const operation = url.pathname.match(/^\/api\/orders\/(\d+)\/(assign|repair|verify)$/);
    if (!operation) throw error(404,'This action was not found.');
    const id = Number(operation[1]);
    let result;
    if (operation[2] === 'assign') {
      allowed(role,roles[0]);
      result = await read(db,`UPDATE orders SET status='In progress',assigned_to=?,assigned_at=?
        WHERE id=? AND status='New' RETURNING *`,'Biomedical Engineering',time(),id).first();
    } else if (operation[2] === 'repair') {
      allowed(role,roles[1]);
      const cost = Number(data.cost);
      if (!Number.isSafeInteger(cost) || cost < 0 || cost > 100000000) throw error(400,'Enter a whole-naira cost from 0 to 100,000,000.');
      result = await read(db,`UPDATE orders SET status='Pending verification',repair=?,part=?,cost=?,check_result=?,evidence=?,submitted_at=?
        WHERE id=? AND status='In progress' RETURNING *`,value(data,'repair',500),value(data,'part',200,false),cost,value(data,'check',500),value(data,'evidence',200,false),time(),id).first();
    } else {
      allowed(role,roles[2]);
      if (data.confirm !== true) throw error(400,'Confirm that you reviewed the functional check.');
      result = await read(db,`UPDATE orders SET status='Verified',verified_at=?,verification_note=?,verified_by=?
        WHERE id=? AND status='Pending verification' RETURNING *`,time(),value(data,'note',500),role,id).first();
    }
    if (!result) throw error(409,'This work order has already changed. Refresh the record and try again.');
    return success({order:ticket(result)});
  } catch (failure) {
    if (!failure.status) console.error('Traily API failure:', failure.message);
    return success({error:failure.status ? failure.message : 'The workspace could not load or save the request.'},failure.status ?? 500);
  }
}
