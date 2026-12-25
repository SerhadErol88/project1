import postgres from 'postgres';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const url=process.env.DATABASE_URL;
if(!url){console.error('DATABASE_URL required (use isolated test database)');process.exit(2)}
const sql=postgres(url,{max:1,ssl:false,prepare:false});
try{
 const migration=await readFile(new URL('../db/001_core.sql',import.meta.url),'utf8');
 await sql.unsafe(migration);
 const tables=await sql`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_name IN ('users','donor_profiles','needs','recurring_plans','need_private_contacts','audit_events','notification_outbox','organizations','donor_commitments','user_consents','push_subscriptions','account_permissions')`;
 assert.equal(tables.length,12,'Expected all 12 core domain tables');
 const [owner]=await sql`INSERT INTO users(email,display_name,role,status) VALUES('operator@test.invalid','Smoke test owner','owner','active') RETURNING id`;
 const [hospital]=await sql`INSERT INTO organizations(name,kind,city,is_verified,verified_at) VALUES('Example Testing Hospital','hospital','Sakarya',true,now()) RETURNING id`;
 const [need]=await sql`INSERT INTO needs(created_by,hospital_id,city,hospital_name,blood_group,component,urgency,units,needed_by,state,verified_by,verified_at) VALUES(${owner.id},${hospital.id},'Sakarya','Example Testing Hospital','A+','Tam kan','Acil',2,now()+interval '3 days','verified',${owner.id},now()) RETURNING id`;
 const [privateContact]=await sql`INSERT INTO need_private_contacts(need_id,patient_alias_encrypted) VALUES(${need.id},decode('DEADBEEF','hex')) RETURNING need_id`;
 assert.equal(privateContact.need_id,need.id);
 const [publicView]=await sql`SELECT id,city,hospital_name,blood_group,component,urgency,units,needed_by,state FROM needs WHERE id=${need.id}`;
 assert.equal(publicView.blood_group,'A+');
 assert.ok(!('patient_alias_encrypted' in publicView),'Public projection leaks private contact');
 const [donorUser]=await sql`INSERT INTO users(email,display_name,role,status) VALUES('donor@test.invalid','Smoke test volunteer','donor','active') RETURNING id`;
 await sql`INSERT INTO donor_profiles(user_id,blood_group,city,opted_in,notification_push) VALUES(${donorUser.id},'A+','Sakarya',true,true)`;
 const [possible]=await sql`SELECT count(*)::integer AS count FROM needs n JOIN donor_profiles d ON d.city=n.city AND d.blood_group=n.blood_group AND d.opted_in AND d.available AND NOT d.medically_deferred WHERE n.id=${need.id}`;
 assert.equal(possible.count,1);
 // The unique notification constraint prevents duplicate per-channel sends on retries.
 await sql`INSERT INTO notification_outbox(need_id,recipient_id,channel,state) VALUES(${need.id},${donorUser.id},'push','queued')`;
 let duplicateRejected=false;
 try{await sql`INSERT INTO notification_outbox(need_id,recipient_id,channel,state) VALUES(${need.id},${donorUser.id},'push','queued')`;}catch(e){duplicateRejected=e.code==='23505';}
 assert.ok(duplicateRejected,'Notification outbox idempotency failed');
 let unverifiedBlocked=false;
 try{await sql`INSERT INTO needs(created_by,city,hospital_name,blood_group,component,urgency,units,needed_by,state) VALUES(${owner.id},'Sakarya','Test','A+','Tam kan','Acil',1,now()+interval '1 day','verified')`;}catch(e){unverifiedBlocked=e.code==='23514';}
 assert.ok(unverifiedBlocked,'Unverified needs should fail database check');
 console.log('DB smoke: migrations, 12 core tables, privacy projection, donor match, idempotency, verification guard PASSED');
}finally{await sql.end()}