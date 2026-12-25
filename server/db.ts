import postgres from 'postgres';
let client:ReturnType<typeof postgres>|undefined;
export function getDb(){const url=process.env.DATABASE_URL;if(!url)return null;if(!client)client=postgres(url,{max:3,idle_timeout:10,connect_timeout:8,ssl:'require',prepare:false});return client;}
export function isLive(){return process.env.KANBAGI_LIVE_ENABLED==='true'&&!!getDb();}