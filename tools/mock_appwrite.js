// Minimale Appwrite-mock voor tests (REST): auth, tablesdb/databases, storage, functions.
// Controleert ook rechten (read/create/update/delete met any/users/user:ID/label:admin) en query-JSON.
const http=require('http'); const PORT=+process.env.PORT||8766; const LEGACY=!!process.env.LEGACY; const ADMIN=(process.env.ADMIN_EMAIL||'admin@example.com').toLowerCase();
const db={}; const users=[]; const sessions={}; const files={}; let seq=1; const uid=()=> 'id'+(seq++).toString(36)+Math.random().toString(36).slice(2,8);
const log=[]; 
function cors(req,res){ const o=req.headers.origin||'*'; res.setHeader('Access-Control-Allow-Origin',o); res.setHeader('Access-Control-Allow-Credentials','true'); res.setHeader('Access-Control-Allow-Headers','X-Appwrite-Project,X-Fallback-Cookies,Content-Type,X-Appwrite-Response-Format,X-Appwrite-Key'); res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,OPTIONS'); res.setHeader('Access-Control-Expose-Headers','X-Fallback-Cookies'); }
const send=(res,code,obj,raw)=>{ if(raw){res.writeHead(code,{'Content-Type':raw.type});return res.end(raw.body)} res.writeHead(code,{'Content-Type':'application/json'}); res.end(JSON.stringify(obj)); };
const err=(res,code,type,msg)=>send(res,code,{message:msg||type,type,code});
function who(req){ let tok=null; try{ const fb=JSON.parse(req.headers['x-fallback-cookies']||'{}'); tok=Object.values(fb)[0]; }catch(e){} const s=sessions[tok]; return s?users.find(u=>u.$id===s):null; }
const roles=(u)=>{ const r=['any']; if(u){ r.push('users','user:'+u.$id); (u.labels||[]).forEach(l=>r.push('label:'+l)); } return r; };
const parsePerm=(p)=>{ const m=p.match(/^(\w+)\("([^"]+)"\)$/); if(!m) throw new Error('bad permission '+p); return {a:m[1],r:m[2]}; };
const can=(coll,doc,action,u,server)=>{ if(server) return true; const R=roles(u); const ok=(ps)=>ps.some(p=>{const q=parsePerm(p); return (q.a===action||q.a==='write'&&['create','update','delete'].includes(action))&&R.includes(q.r)}); if(ok(coll.perms||[])) return true; return !!(coll.docSec&&doc&&ok(doc.$permissions||[])); };
function filter(rows,queries){ let out=rows.slice(); let limit=25, order=null; for(const q of queries){ const j=JSON.parse(q); if(j.method==='equal') out=out.filter(d=>j.values.includes(d[j.attribute])); else if(j.method==='limit') limit=j.values[0]; else if(j.method==='orderDesc') order=j.attribute; else throw new Error('query '+j.method); } if(order) out.sort((a,b)=>String(b[order]).localeCompare(String(a[order]))); return out.slice(0,limit); }
function body(req){ return new Promise(r=>{ const c=[]; req.on('data',d=>c.push(d)); req.on('end',()=>r(Buffer.concat(c))); }); }
http.createServer(async(req,res)=>{ cors(req,res); if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
  const url=new URL(req.url,'http://x'); const p=url.pathname.replace(/^\/v1/,''); const raw=await body(req); const ct=req.headers['content-type']||''; let b={}; if(ct.includes('json')&&raw.length) b=JSON.parse(raw.toString());
  const server=!!req.headers['x-appwrite-key']; const u=who(req); const qs=url.searchParams.getAll('queries[]').concat(url.searchParams.getAll('queries[0]'));
  log.push(req.method+' '+p);
  try{
  if(req.headers['x-appwrite-project']==null && !p.startsWith('/__')) return err(res,400,'general_argument_invalid','project header missing');
  if(p==='/__log') return send(res,200,log); if(p==='/__db') return send(res,200,db);
  let m;
  // ---- account
  if(p==='/account'&&req.method==='POST'){ if(users.some(x=>x.email===b.email)) return err(res,409,'user_already_exists','exists'); const nu={$id:b.userId==='unique()'?uid():b.userId,email:b.email,name:b.name||'',password:b.password,labels:b.email.toLowerCase()===ADMIN?['admin']:[]}; users.push(nu); return send(res,201,nu); }
  if(p==='/account'&&req.method==='GET'){ if(!u) return err(res,401,'general_unauthorized_scope','guests missing scope (account)'); return send(res,200,{$id:u.$id,email:u.email,name:u.name,labels:u.labels}); }
  if(p==='/account/sessions/email'){ const x=users.find(y=>y.email===b.email&&y.password===b.password); if(!x) return err(res,401,'user_invalid_credentials','Invalid credentials'); const t=uid(); sessions[t]=x.$id; res.setHeader('X-Fallback-Cookies',JSON.stringify({a_session_test:t})); return send(res,201,{$id:t,userId:x.$id}); }
  if(p==='/account/recovery'&&req.method==='POST'){ log.push('RECOVERY '+b.email+' '+b.url); const x=users.find(y=>y.email===b.email); if(x){ x._rec='sec'+x.$id; } return send(res,201,{$id:'t'}); }
  if(p==='/account/recovery'&&req.method==='PUT'){ const x=users.find(y=>y.$id===b.userId&&y._rec===b.secret); if(!x) return err(res,401,'user_invalid_token','Invalid token'); if(!b.password||b.password.length<8) return err(res,400,'password_invalid'); x.password=b.password; delete x._rec; return send(res,200,{}); }
  if(p==='/account/sessions/current'&&req.method==='DELETE'){ return send(res,204,{}); }
  // ---- database (tablesdb of legacy)
  const tdb=p.startsWith('/tablesdb'), ldb=p.startsWith('/databases'); if((tdb&&LEGACY)||(ldb&&false)) return err(res,404,'general_route_not_found','not found');
  if(tdb||ldb){ const base=tdb?'/tablesdb':'/databases', T=tdb?'tables':'collections', C=tdb?'columns':'attributes', R=tdb?'rows':'documents', idk=tdb?'rowId':'documentId', tid=tdb?'tableId':'collectionId', sec=tdb?'rowSecurity':'documentSecurity';
    if(p===base&&req.method==='POST'){ if(!server) return err(res,401,'x'); if(db[b.databaseId]) return err(res,409,'database_already_exists'); db[b.databaseId]={tables:{}}; return send(res,201,{$id:b.databaseId}); }
    if((m=p.match(new RegExp(`^${base}/([^/]+)/${T}$`)))&&req.method==='POST'){ const d=db[m[1]]; if(!d) return err(res,404,'database_not_found'); if(d.tables[b[tid]]) return err(res,409,'collection_already_exists'); d.tables[b[tid]]={perms:b.permissions,docSec:!!b[sec],cols:{},rows:[],idx:[]}; return send(res,201,{$id:b[tid]}); }
    if((m=p.match(new RegExp(`^${base}/([^/]+)/${T}/([^/]+)/${C}(?:/(\\w+))?$`)))){ const t=db[m[1]]&&db[m[1]].tables[m[2]]; if(!t) return err(res,404,'collection_not_found'); if(req.method==='GET') return send(res,200,{total:Object.keys(t.cols).length,[C]:Object.values(t.cols)}); if(t.cols[b.key]) return err(res,409,'attribute_already_exists'); if(m[3]==='string'&&!b.size) return err(res,400,'size required'); t.cols[b.key]=Object.assign({key:b.key,type:m[3],status:'available',required:!!b.required,size:b.size},{}); return send(res,202,t.cols[b.key]); }
    if((m=p.match(new RegExp(`^${base}/([^/]+)/${T}/([^/]+)/indexes$`)))&&req.method==='POST'){ const t=db[m[1]].tables[m[2]]; const cols=b.columns||b.attributes; if(!cols) return err(res,400,'columns/attributes required'); if(!tdb&&b.columns) return err(res,400,'legacy wants attributes'); t.idx.push(b.key); return send(res,202,{key:b.key}); }
    if((m=p.match(new RegExp(`^${base}/([^/]+)/${T}/([^/]+)/${R}(?:/([^/]+))?$`)))){ const d=db[m[1]]; const t=d&&d.tables[m[2]]; if(!t) return err(res,404,'collection_not_found','Collection not found'); const id=m[3];
      const check=(act,doc)=>{ if(!can(t,doc,act,u,server)) { err(res,u?401:401,'user_unauthorized','not authorized for '+act); return false; } return true; };
      const out=(doc)=>Object.assign({},doc,{$collectionId:m[2],$tableId:m[2],$databaseId:m[1]});
      for(const [k,v] of Object.entries(b.data||{})){ const col=t.cols[k]; if(!col&&!server) return err(res,400,'document_invalid_structure','Unknown attribute: '+k); if(col&&col.type==='string'&&typeof v==='string'&&v.length>col.size) return err(res,400,'document_invalid_structure','Attribute '+k+' too long'); if(col&&col.type==='string'&&v!=null&&typeof v!=='string') return err(res,400,'document_invalid_structure','Attribute '+k+' must be string'); }
      if(req.method==='GET'&&!id){ let rows=t.rows; if(!t.perms.some(p2=>{const q=parsePerm(p2);return q.a==='read'&&roles(u).includes(q.r)})&&!server){ rows=rows.filter(doc=>can(t,doc,'read',u,false)); if(!t.docSec) return err(res,401,'user_unauthorized'); } rows=filter(rows,qs); return send(res,200,{total:rows.length,[R]:rows.map(out)}); }
      if(req.method==='GET'){ const doc=t.rows.find(x=>x.$id===id); if(!doc) return err(res,404,'document_not_found','Document not found'); if(!check('read',doc)) return; return send(res,200,out(doc)); }
      if(req.method==='POST'){ if(!check('create',null)) return; const nid=b[idk]==='unique()'?uid():b[idk]; if(t.rows.some(x=>x.$id===nid)) return err(res,409,'document_already_exists'); const perms=b.permissions||[]; if(u&&!perms.length&&t.docSec) {} const doc=Object.assign({$id:nid,$createdAt:new Date().toISOString(),$updatedAt:new Date().toISOString(),$permissions:perms},{});
        for(const c of Object.values(t.cols)){ if(c.required&&!(c.key in b.data)) return err(res,400,'document_missing_data','Missing required '+c.key); doc[c.key]=c.key in b.data?b.data[c.key]:null; } t.rows.push(doc); return send(res,201,out(doc)); }
      if(req.method==='PATCH'){ const doc=t.rows.find(x=>x.$id===id); if(!doc) return err(res,404,'document_not_found'); if(!check('update',doc)) return; Object.assign(doc,b.data||{}); return send(res,200,out(doc)); }
      if(req.method==='DELETE'){ const i=t.rows.findIndex(x=>x.$id===id); if(i<0) return err(res,404,'document_not_found'); if(!check('delete',t.rows[i])) return; t.rows.splice(i,1); return send(res,204,{}); } } }
  // ---- storage
  if(p==='/storage/buckets'&&req.method==='POST'){ if(!server) return err(res,401,'x'); files.__bucket=b.bucketId; return send(res,201,{$id:b.bucketId}); }
  if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files$/))&&req.method==='POST'){ if(!u) return err(res,401,'user_unauthorized'); const s=raw.toString('latin1'); const fid=uid(); const perms=[...s.matchAll(/name="permissions\[\d\]"\r\n\r\n([^\r]+)/g)].map(x=>x[1]); if(!/name="file"; filename="foto.jpg"/.test(s)) return err(res,400,'file missing'); files[fid]={perms,size:raw.length,owner:u.$id}; return send(res,201,{$id:fid}); }
  if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files\/([^/]+)\/preview$/))){ if(!u||!files[m[2]]) return err(res,404,'storage_file_not_found'); return send(res,200,null,{type:'image/gif',body:Buffer.from('R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==','base64')}); }
  if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files\/([^/]+)$/))&&req.method==='DELETE'){ delete files[m[2]]; return send(res,204,{}); }
  // ---- functions
  if((m=p.match(/^\/functions\/([^/]+)\/executions$/))&&req.method==='POST'){ if(!u) return err(res,401,'user_unauthorized'); const inner=JSON.parse(b.body); log.push('FN '+JSON.stringify({lang:inner.lang,hasImage:!!inner.image,text:inner.text.slice(0,60)})); return send(res,201,{responseStatusCode:200,responseBody:JSON.stringify({diagnosis:'Mock: meeldauw',category:'disease',confidence:.8,severity:'medium',cause:'Mock oorzaak',steps:['a','b','c'],prevention:'p'})}); }
  // ---- users (setup)
  if(p==='/users'&&req.method==='GET'){ const q=qs[0]?JSON.parse(qs[0]):null; return send(res,200,{users:users.filter(x=>!q||q.values.includes(x.email))}); }
  if((m=p.match(/^\/users\/([^/]+)\/labels$/))&&req.method==='PUT'){ const x=users.find(y=>y.$id===m[1]); x.labels=b.labels; return send(res,200,x); }
  err(res,404,'general_route_not_found','Route not found: '+req.method+' '+p);
  }catch(e){ console.error(e); err(res,500,'server_error',e.message); } }).listen(PORT,()=>console.log('mock appwrite on',PORT));
