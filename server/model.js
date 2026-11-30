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
// The additional records represent equipment already counted in the facility totals.
const extraEquipment = [
  ['AST-011','Portable ventilator','Emergency','Respiratory','High','Out of service','2026-10-29','2026-11-27','2023-05-17',32000],
  ['AST-012','Patient monitor','Intensive Care','Monitoring','High','Needs attention','2026-11-08','2026-11-30','2024-01-26',16000],
  ['AST-013','Steam sterilizer','Sterile Services','Sterilization','High','Out of service','2026-11-07','2026-12-02','2022-03-10',48000],
  ['AST-014','Defibrillator','Theatres','Resuscitation','High','Operational','2026-11-20','2026-12-03','2024-02-01',12000],
  ['AST-015','Centrifuge','Laboratory','Diagnostics','Medium','Needs attention','2026-11-04','2026-12-05','2023-03-11',8000],
  ['AST-016','Vaccine refrigerator','Pharmacy','Cold chain','High','Out of service','2026-11-01','2026-12-06','2023-10-07',19500],
  ['AST-017','Digital X-ray unit','Radiology','Imaging','High','Needs attention','2026-11-16','2026-12-07','2021-09-16',88000],
  ['AST-018','Electric delivery bed','Maternity','Patient care','Medium','Operational','2026-11-24','2026-12-08','2023-01-20',4800],
  ['AST-019','Water treatment pump','Facilities & Utilities','Water','High','Out of service','2026-11-04','2026-12-10','2022-05-19',22000],
  ['AST-020','Syringe pump','Intensive Care','Infusion','High','Needs attention','2026-11-03','2026-12-12','2024-06-02',14500],
  ['AST-021','Dental suction unit','Dental','Respiratory','Medium','Operational','2026-11-26','2026-12-15','2024-01-08',7500],
  ['AST-022','Ward medication cart','Pharmacy','Patient care','Low','Operational','2026-11-27','2026-12-17','2024-11-14',4500],
  ['AST-023','Isolation-room airflow monitor','Facilities & Utilities','Monitoring','High','Not verified','2026-10-30','2026-12-21','2023-10-09',0],
  ['AST-024','Portable spirometer','Outpatient','Diagnostics','Medium','Not verified','2026-11-11','2027-01-05','2024-09-10',0]
];
const facilitySamples = [
  ['North District Hospital','FCT','Bwari',6,8,0],
  ['Capital General Hospital','FCT','Gwagwalada',5,8,1],
  ['Abaji Community Hospital','FCT','Abaji',19,24,1],
  ['Kuje District Hospital','FCT','Kuje',32,37,0],
  ['Kwali Specialist Centre','FCT','Kwali',21,29,2],
  ['East Ridge General Hospital','Kaduna','Kaduna North',42,50,1],
  ['Zaria District Hospital','Kaduna','Zaria',37,45,1],
  ['Kano Central Community Hospital','Kano','Kano Municipal',51,58,0],
  ['Dala Diagnostic Centre','Kano','Dala',18,22,1],
  ['Ikeja Metropolitan Hospital','Lagos','Ikeja',83,94,2],
  ['Harbour District Hospital','Lagos','Apapa',33,37,0],
  ['Riverside General Hospital','Rivers','Port Harcourt',58,69,2],
  ['Garden District Health Centre','Rivers','Obio-Akpor',27,30,0],
  ['Lakeview District Hospital','Plateau','Jos North',31,42,2]
];
const orderSamples = [
  ['AST-011','New','High',29,'Ventilator display fails during startup','Emergency equipment availability is reduced.'],
  ['AST-013','New','High',28,'Sterilizer cycle stops before completion','This sterilizer is unavailable for planned loads.'],
  ['AST-015','New','Medium',27,'Centrifuge vibration during operation','Some laboratory workloads have been reassigned.'],
  ['AST-012','In progress','Medium',27,'Patient monitor battery does not hold charge','Mobile monitoring capacity is reduced.'],
  ['AST-016','In progress','High',26,'Refrigerator temperature alarm recurs','Pharmacy shifted stock to backup storage.'],
  ['AST-017','In progress','Medium',25,'X-ray workstation loses network connection','Intermittent delays transferring images.'],
  ['AST-019','Pending verification','High',24,'Water treatment pump controller fault','Backup pump is supporting the facility.','Replaced the controller and logged an equipment check.','Pump controller',42500],
  ['AST-020','Pending verification','Medium',23,'Syringe pump display flickers','The unit remains held for supervisor review.','Replaced the display connector and completed a bench check.','Display connector',9500],
  ['AST-014','Verified','High',19,'Defibrillator self-test warning','Theatres used a backup unit until closure.','Replaced the battery and logged the self-test.','Battery pack',28000],
  ['AST-018','Verified','Medium',20,'Delivery bed height control fails','One maternity bed was unavailable.','Replaced the pendant and recorded movement checks.','Hand control',12500],
  ['AST-021','Verified','Medium',21,'Dental suction unit loses vacuum','The dental room shared backup equipment.','Replaced the vacuum seal and logged the equipment check.','Vacuum seal',6500],
  ['AST-022','Verified','Low',22,'Medication cart drawer latch sticks','One drawer could not be secured reliably.','Replaced the latch and checked drawer operation.','Drawer latch',4200]
];
const baseline = {'Operational':210,'Needs attention':28,'Out of service':10,'Not verified':2};
const background = {...baseline};
for (const asset of [...seed,...extraEquipment]) background[asset[5]]--;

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
const ticket = row => ({...row, number:`WO-DEMO-${String(row.id < 0 ? -row.id : row.id + 183).padStart(4,'0')}`});

async function seedWorkspace(db) {
  // The last asset is inserted in the same batch as the sample orders.
  if (await read(db,"SELECT id FROM assets WHERE id='AST-024'").first()) return;
  const statements = [...seed,...extraEquipment].map(asset =>
    read(db,'INSERT OR IGNORE INTO assets VALUES (?,?,?,?,?,?,?,?,?,?)', ...asset)
  );
  for (const [index, sample] of orderSamples.entries()) {
    const [asset, status, severity, day, problem, impact, repair, part, cost] = sample;
    const stamp = (date, hour) => `2026-11-${date}T${hour}:00:00.000Z`;
    const assigned = status !== 'New';
    const verified = status === 'Verified';
    statements.push(read(db,`INSERT OR IGNORE INTO orders
      (id,request_key,asset_id,problem,impact,severity,status,reporter,created_at,assigned_at,assigned_to,
       repair,part,cost,check_result,evidence,submitted_at,verified_at,verification_note,verified_by)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      -101-index,`seed:expanded-v1:${asset}`,asset,problem,impact,severity,status,'Facility Administrator',stamp(day,'08'),
      assigned?stamp(day,'09'):null,assigned?'Biomedical Engineering':null,
      repair??null,part??null,cost??null,
      repair?'Engineering documented a functional check.':null,repair?`DEMO-CHECK-${asset}`:null,
      repair?stamp(day+1,'10'):null,verified?stamp(day+2,'11'):null,
      verified?'Reviewed the documented functional check and approved closure.':null,verified?'Facility Supervisor':null));
  }
  await db.batch(statements);
}

async function snapshot(db) {
  await seedWorkspace(db);
  const [assets, orders] = await Promise.all([
    read(db,'SELECT * FROM assets ORDER BY id').all(),
    read(db,'SELECT * FROM orders ORDER BY created_at DESC, id DESC').all()
  ]);
  const work = orders.results.map(ticket);
  const latest = new Map();
  for (const entry of work) if (!latest.has(entry.asset_id)) latest.set(entry.asset_id, entry);
  const equipment = assets.results.map(item => {
    const order = latest.get(item.id);
    const accumulated = work.filter(o => o.asset_id === item.id && o.status === 'Verified').reduce((sum, o) => sum + o.cost, item.cost);
    return {...item, status:order ? order.status === 'Verified' ? 'Operational' : item.initial_status === 'Out of service' || order.severity === 'High' ? 'Out of service' : 'Needs attention' : item.initial_status, cost:accumulated, last_check:order?.verified_at ?? null};
  });
  const totals = equipment.reduce((a, e) => ({...a,[e.status]:(a[e.status] ?? 0)+1}), background);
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
        {name:facility.name, reference:facility.reference, region:'FCT',area:'AMAC', available:totals.Operational, total:Object.values(totals).reduce((a,b)=>a+b,0), risks, linked:true},
        ...facilitySamples.map(([name,region,area,available,total,risks],i)=>({
          name:`${name} (Demo)`,reference:`HFR-DEMO-${String(i+2).padStart(3,'0')}`,region,area,available,total,risks
        }))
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
      if (key.startsWith('seed:')) throw error(400,'This draft key is reserved.');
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
    const operation = url.pathname.match(/^\/api\/orders\/(-?\d+)\/(assign|repair|verify)$/);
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
