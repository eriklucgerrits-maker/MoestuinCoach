// Kleine Appwrite-nabootsing voor foto's en voorkeuren (alleen voor de test van photofix/profielfoto).
// Gedrag per abonnement: plan=free  -> /preview geeft 403 "storage_image_transformations_blocked" (zoals Appwrite Cloud Free), /view werkt
//                        plan=pro   -> /preview en /view werken
// Fouten voor de test: /__set?plan=..&failUpload=401|404|400|413|429|none&failPrefs=1|0&failView=1|0
const http=require('http'); const PORT=+process.env.PORT||8766;
let state={plan:'free',failUpload:'none',failPrefs:'0',failView:'0'}; const files={}; let prefs={}; let seq=1; const log=[];
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(obj===undefined?'':JSON.stringify(obj))};
const err=(res,code,type,msg)=>send(res,code,{message:msg||type,type,code});
const body=(req)=>new Promise(r=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>r(Buffer.concat(c)))});
function multipart(buf,ct){ const m=/boundary=(.+)$/.exec(ct||''); if(!m) return {}; const b=Buffer.from('--'+m[1]); const out={}; let pos=buf.indexOf(b);
  while(pos>=0){ const next=buf.indexOf(b,pos+b.length); if(next<0) break; const part=buf.slice(pos+b.length+2,next-2); const he=part.indexOf('\r\n\r\n'); const head=part.slice(0,he).toString(); const data=part.slice(he+4);
    const nm=/name="([^"]+)"/.exec(head); const fn=/filename="([^"]*)"/.exec(head); if(nm){ out[nm[1]]=fn?{filename:fn[1],data}:data.toString(); } pos=next; } return out; }
http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin',req.headers.origin||'*');res.setHeader('Access-Control-Allow-Credentials','true');res.setHeader('Access-Control-Allow-Headers','X-Appwrite-Project,X-Fallback-Cookies,Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,OPTIONS');res.setHeader('Access-Control-Expose-Headers','X-Fallback-Cookies');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  const url=new URL(req.url,'http://x'); const p=url.pathname.replace(/^\/v1/,''); const raw=await body(req); let m; log.push(req.method+' '+p);
  try{
    if(p==='/__set'){ for(const [k,v] of url.searchParams) state[k]=v; return send(res,200,state) }
    if(p==='/__reset'){ state={plan:'free',failUpload:'none',failPrefs:'0',failView:'0'}; prefs={}; Object.keys(files).forEach(k=>delete files[k]); log.length=0; return send(res,200,state) }
    if(p==='/__info') return send(res,200,{state,files:Object.keys(files).map(k=>({id:k,size:files[k].data.length,name:files[k].name,perms:files[k].perms})),prefs,log});
    if(req.headers['x-appwrite-project']==null) return err(res,400,'general_argument_invalid','project header missing');
    if(p==='/account/prefs'&&req.method==='GET') return send(res,200,prefs);
    if(p==='/account/prefs'&&req.method==='PATCH'){ if(state.failPrefs==='1') return err(res,500,'general_server_error','boom'); const b=JSON.parse(raw.toString()||'{}'); if(!b.prefs||typeof b.prefs!=='object') return err(res,400,'general_argument_invalid','prefs required'); prefs=b.prefs; return send(res,200,prefs) }
    if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files$/))&&req.method==='POST'){
      if(state.failUpload!=='none'){ const c=+state.failUpload; return err(res,c,{401:'general_unauthorized_scope',404:'storage_bucket_not_found',400:'storage_file_type_unsupported',413:'storage_invalid_file_size',429:'general_rate_limit_exceeded'}[c]||'x','forced '+c) }
      if(m[1]!=='photos') return err(res,404,'storage_bucket_not_found','Bucket not found');
      const f=multipart(raw,req.headers['content-type']); if(!f.file||!f.file.data) return err(res,400,'storage_file_empty','file missing');
      const ext=(/\.([a-z0-9]+)$/i.exec(f.file.filename)||[])[1]; if(!['jpg','jpeg','png','webp','heic'].includes((ext||'').toLowerCase())) return err(res,400,'storage_file_type_unsupported','extension');
      if(f.file.data.length>10*1024*1024) return err(res,413,'storage_invalid_file_size','too big');
      const id='f'+(seq++); files[id]={data:f.file.data,name:f.file.filename,perms:Object.keys(f).filter(k=>k.startsWith('permissions')).map(k=>f[k])}; return send(res,201,{$id:id,name:f.file.filename}) }
    if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files\/([^/]+)\/(preview|view)$/))){ const f=files[m[2]]; if(!f) return err(res,404,'storage_file_not_found','File not found');
      if(m[3]==='preview'&&state.plan==='free') return err(res,403,'storage_image_transformations_blocked','Image transformations are blocked on your current plan. Please upgrade to a higher plan.');
      if(m[3]==='view'&&state.failView==='1') return err(res,500,'general_server_error','boom');
      res.writeHead(200,{'Content-Type':'image/jpeg'}); return res.end(f.data) }
    if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files\/([^/]+)$/))&&req.method==='DELETE'){ if(!files[m[2]]) return err(res,404,'storage_file_not_found'); delete files[m[2]]; return send(res,204) }
    err(res,404,'general_route_not_found','Route not found '+req.method+' '+p);
  }catch(e){ console.error(e); err(res,500,'server_error',e.message) }
}).listen(PORT,()=>console.log('mock storage op',PORT));
