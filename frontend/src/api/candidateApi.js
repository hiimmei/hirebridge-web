import client from './client';
import { USE_MOCK } from '@/mocks/utils';
import { getDb, saveDb, fail } from '@/mocks/db';
import { getJob } from './jobApi';
const key = user => user.email.toLowerCase();
function record(user) {
  const db = getDb(); db.candidates ??= {};
  return db.candidates[key(user)] ??= {id:user.id,email:user.email,role:'CANDIDATE',full_name:user.fullName || '',candidateProfile:{education:[],skills:[],experience:[],preferences:{},projects:[],is_public:false},saved:[]};
}
export async function getProfile(user) {
  return USE_MOCK ? structuredClone(record(user)) : (await client.get('/candidate/profile')).data.data;
}
export async function updateProfile(user, data) {
  if (!USE_MOCK) return (await client.put('/candidate/profile',data)).data.data;
  const r=record(user); const {full_name,...fields}=data;
  if(full_name!==undefined) r.full_name=full_name;
  Object.assign(r.candidateProfile,fields); saveDb(); return structuredClone(r);
}
function mockOnly(){if(!USE_MOCK) fail(501,'Chức năng Phase 2 chưa có API backend.');}
export async function updateExtras(user,data){mockOnly(); return updateProfile(user,data);}
export async function listSaved(user){mockOnly(); const jobs=await Promise.allSettled(record(user).saved.map(getJob));return jobs.filter(x=>x.status==='fulfilled').map(x=>x.value);}
export async function saveJob(user,id){mockOnly(); await getJob(id); const r=record(user);if(!r.saved.includes(String(id)))r.saved.push(String(id));saveDb();}
export async function unsaveJob(user,id){mockOnly();const r=record(user);r.saved=r.saved.filter(x=>x!==String(id));saveDb();}
export function completeness(r){const p=r?.candidateProfile||{};const checks=[r?.full_name,p.phone,p.address,p.bio,p.education?.length,p.skills?.length,p.experience?.length,Object.keys(p.preferences||{}).length,p.projects?.length,p.cv_url,p.avatar_url];return Math.round(checks.filter(Boolean).length/checks.length*100);}
