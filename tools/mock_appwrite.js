// Kleine Appwrite-nabootsing voor tests (REST): account, tablesdb rows, storage, functions. Geen rechtenmodel (zie README).
const http=require('http'); const PORT=+process.env.PORT||8766; const ADMIN='admin@example.com';
const T={}; const users=[]; const sess={}; const files={}; let seq=1; const uid=()=>'id'+(seq++).toString(36)+Math.random().toString(36).slice(2,7); const log=[];
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(obj===undefined?'':JSON.stringify(obj))};
const err=(res,code,type,msg)=>send(res,code,{message:msg||type,type,code});
const who=(req)=>{try{const fb=JSON.parse(req.headers['x-fallback-cookies']||'{}');return users.find(u=>u.$id===sess[Object.values(fb)[0]])}catch(e){return null}};
const body=(req)=>new Promise(r=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>r(Buffer.concat(c)))});
http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin',req.headers.origin||'*');res.setHeader('Access-Control-Allow-Credentials','true');res.setHeader('Access-Control-Allow-Headers','X-Appwrite-Project,X-Fallback-Cookies,Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,OPTIONS');res.setHeader('Access-Control-Expose-Headers','X-Fallback-Cookies');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end();}
  const url=new URL(req.url,'http://x');const p=url.pathname.replace(/^\/v1/,'');const raw=await body(req);let b={};if((req.headers['content-type']||'').includes('json')&&raw.length)b=JSON.parse(raw.toString());const u=who(req);let m;log.push(req.method+' '+p);
  try{
    if(p==='/__counts'){const o={};Object.keys(T).forEach(k=>o[k]=T[k].length);o.files=Object.keys(files).length;return send(res,200,o)}
    if(p==='/account'&&req.method==='POST'){if(users.some(x=>x.email===b.email))return err(res,409,'user_already_exists');const nu={$id:uid(),email:b.email,name:b.name,password:b.password,labels:b.email===ADMIN?['admin']:[]};users.push(nu);return send(res,201,nu)}
    if(p==='/account'&&req.method==='GET'){if(!u)return err(res,401,'general_unauthorized_scope');return send(res,200,{$id:u.$id,email:u.email,name:u.name,labels:u.labels})}
    if(p==='/account/sessions/email'){const x=users.find(y=>y.email===b.email&&y.password===b.password);if(!x)return err(res,401,'user_invalid_credentials');const t=uid();sess[t]=x.$id;res.setHeader('X-Fallback-Cookies',JSON.stringify({a_session:t}));return send(res,201,{$id:t})}
    if(p==='/account/sessions/current')return send(res,204);
    if((m=p.match(/^\/tablesdb\/([^/]+)\/tables\/([^/]+)\/rows(?:\/([^/]+))?$/))){const rows=T[m[2]]=T[m[2]]||[];const id=m[3];
      if(req.method==='GET'&&!id){let out=rows.slice();for(const q of url.searchParams.getAll('queries[]')){const j=JSON.parse(q);if(j.method==='equal')out=out.filter(d=>j.values.includes(d[j.attribute]));else if(j.method==='limit')out=out.slice(0,j.values[0])}return send(res,200,{total:out.length,rows:out})}
      if(req.method==='GET'){const d=rows.find(x=>x.$id===id);return d?send(res,200,d):err(res,404,'row_not_found')}
      if(req.method==='POST'){const nid=b.rowId==='unique()'?uid():b.rowId;if(rows.some(x=>x.$id===nid))return err(res,409,'row_already_exists');const d=Object.assign({$id:nid,$createdAt:new Date().toISOString()},b.data);rows.push(d);return send(res,201,d)}
      if(req.method==='PATCH'){const d=rows.find(x=>x.$id===id);if(!d)return err(res,404,'row_not_found');Object.assign(d,b.data);return send(res,200,d)}
      if(req.method==='DELETE'){const i=rows.findIndex(x=>x.$id===id);if(i<0)return err(res,404,'row_not_found');rows.splice(i,1);return send(res,204)}}
    if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files$/))&&req.method==='POST'){if(!u)return err(res,401,'x');const f=uid();files[f]=1;return send(res,201,{$id:f})}
    if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files\/([^/]+)\/preview$/))){if(!files[m[2]])return err(res,404,'file');res.writeHead(200,{'Content-Type':'image/gif'});return res.end(Buffer.from('R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==','base64'))}
    if((m=p.match(/^\/storage\/buckets\/([^/]+)\/files\/([^/]+)$/))&&req.method==='DELETE'){delete files[m[2]];return send(res,204)}
    if((m=p.match(/^\/functions\/([^/]+)\/executions$/))){return send(res,201,{responseStatusCode:200,responseBody:JSON.stringify({diagnosis:'Mock: meeldauw',category:'disease',confidence:.8,severity:'medium',cause:'c',steps:['a','b','c'],prevention:'p'})})}
    err(res,404,'general_route_not_found','Route not found '+p);
  }catch(e){console.error(e);err(res,500,'server_error',e.message)}
}).listen(PORT,()=>console.log('mock appwrite op',PORT));
