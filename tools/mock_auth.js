// Nagebootste Appwrite-account-API voor tests (REST). Volgt het gedrag uit de Appwrite-documentatie:
//  - POST /account/recovery: URL-host moet toegestaan zijn (platform), onbekend adres = 404, link 1 uur geldig, mail bevat userId/secret/expire
//  - PUT /account/recovery: ongeldige/verlopen/gebruikte token = 401 user_invalid_token; wachtwoordregels (lengte, woordenboek, persoonlijke gegevens, geschiedenis)
//  - verificatie, wachtwoord wijzigen, sessies verwijderen, prefs
// Testbesturing: /__set?key=value, /__reset, /__mails, /__info
const http=require('http'); let m; const PORT=+process.env.PORT||8766;
const FRESH=()=>({allowedHosts:['localhost'],rl:'0',dict:['zebra-puzzel-99'],invalidate:'0',expireMs:3600e3,netdown:'0',sessfail:'0',delfail:'0',loginfail:'0'});
let origins=[]; let state=FRESH(); let users=[]; let sessions={}; let tokens=[]; let mails=[]; let log=[]; let seq=1;
const uid=()=>'u'+(seq++).toString(36)+Math.random().toString(36).slice(2,6); const rnd=(n=32)=>[...Array(n)].map(()=>Math.floor(Math.random()*16).toString(16)).join('');
const send=(res,code,obj)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(obj===undefined?'':JSON.stringify(obj))};
const err=(res,code,type,msg)=>send(res,code,{message:msg||type,type,code});
const body=(req)=>new Promise(r=>{const c=[];req.on('data',d=>c.push(d));req.on('end',()=>r(Buffer.concat(c)))});
const who=(req)=>{try{const fb=JSON.parse(req.headers['x-fallback-cookies']||'{}');const t=Object.values(fb)[0];const s=sessions[t];return s?{u:users.find(x=>x.$id===s.u),t,s}:null}catch(e){return null}};
const pub=(u)=>({$id:u.$id,email:u.email,name:u.name,emailVerification:u.emailVerification,$createdAt:u.$createdAt,registration:u.$createdAt,passwordUpdate:u.passwordUpdate,labels:u.labels,prefs:u.prefs});
function pwCheck(pw,u){ pw=String(pw||''); if(pw.length<8||pw.length>256) return ['general_argument_invalid','Invalid `password` param: Password must be between 8 and 256 characters long.']; const l=pw.toLowerCase();
  if(state.dict.includes(l)) return ['password_in_dictionary','Password must not be one of the commonly used password.']; const local=u.email.split('@')[0].toLowerCase(); if((local.length>=4&&l.includes(local))||(u.name&&u.name.length>=4&&l.includes(u.name.toLowerCase()))) return ['user_password_personal_data','Password must not contain personal data.'];
  if(u.history.includes(pw)) return ['password_recently_used','Password was recently used.']; return null; }
http.createServer(async(req,res)=>{
  res.setHeader('Access-Control-Allow-Origin',req.headers.origin||'*');res.setHeader('Access-Control-Allow-Credentials','true');res.setHeader('Access-Control-Allow-Headers','X-Appwrite-Project,X-Fallback-Cookies,Content-Type');res.setHeader('Access-Control-Allow-Methods','GET,POST,PUT,PATCH,DELETE,OPTIONS');res.setHeader('Access-Control-Expose-Headers','X-Fallback-Cookies');
  if(req.method==='OPTIONS'){res.writeHead(204);return res.end()}
  const url=new URL(req.url,'http://x'); const p=url.pathname.replace(/^\/v1/,''); const raw=await body(req); let b={}; if((req.headers['content-type']||'').includes('json')&&raw.length){try{b=JSON.parse(raw.toString())}catch(e){}} const sess=who(req); log.push(req.method+' '+p); if(p==='/account/recovery'&&req.method==='POST') origins.push(req.headers.origin||'(geen)');
  try{
    if(p==='/__set'){for(const [k,v] of url.searchParams){ if(k==='allowedHosts') state.allowedHosts=v.split(','); else if(k==='dict') state.dict=v.split(','); else if(k==='expireMs') state.expireMs=+v; else state[k]=v } return send(res,200,state)}
    if(p==='/__reset'){state=FRESH();users=[];sessions={};tokens=[];mails=[];log=[];origins=[];return send(res,200,state)}
    if(p==='/__origins') return send(res,200,origins); if(p==='/__mails') return send(res,200,mails); if(p==='/__info') return send(res,200,{state,users:users.map(u=>({id:u.$id,email:u.email,verified:u.emailVerification,pwLen:u.password.length})),sessions:Object.keys(sessions).length,tokens:tokens.length,log});
    if(state.netdown==='1') return err(res,503,'general_service_unavailable','down');
    if(!req.headers['x-appwrite-project']) return err(res,400,'general_argument_invalid','project');
    if(p==='/account'&&req.method==='POST'){ if(users.some(x=>x.email===b.email)) return err(res,409,'user_already_exists','A user with the same id, email, or phone already exists in this project.'); const tmp={email:b.email,name:b.name,history:[]}; const e=pwCheck(b.password,tmp); if(e) return err(res,400,e[0],e[1]);
      const now=new Date().toISOString(); const u={$id:uid(),email:b.email,name:b.name||'',password:b.password,history:[b.password],emailVerification:false,$createdAt:now,passwordUpdate:now,labels:[],prefs:{}}; users.push(u); return send(res,201,pub(u)) }
    if(p==='/account'&&req.method==='GET'){ if(!sess) return err(res,401,'general_unauthorized_scope','User (role: guests) missing scope (account)'); return send(res,200,pub(sess.u)) }
    if(p==='/account/sessions/email'){ if(state.loginfail==='1'&&sess===null) return err(res,500,'general_server_error','boom'); if(sess) return err(res,401,'user_session_already_exists','Creation of a session is prohibited when a session is active.'); const u=users.find(x=>x.email===b.email&&x.password===b.password); if(!u) return err(res,401,'user_invalid_credentials','Invalid credentials. Please check the email and password.'); const t=rnd(20); sessions[t]={u:u.$id,at:new Date().toISOString(),ua:req.headers['x-test-device']||''}; res.setHeader('X-Fallback-Cookies',JSON.stringify({a_session_t:t})); return send(res,201,{$id:t,userId:u.$id}) }
    if(p==='/account/sessions/token'){ return err(res,401,'user_invalid_token','Invalid token passed in the request.') }
    
    if(p==='/account/sessions'&&req.method==='GET'){ if(!sess) return err(res,401,'general_unauthorized_scope'); if(state.sessfail==='1') return err(res,500,'general_server_error','boom'); return send(res,200,{total:0,sessions:Object.keys(sessions).filter(k=>sessions[k].u===sess.u.$id).map(k=>({$id:k,$createdAt:sessions[k].at,userId:sess.u.$id,current:k===sess.t}))}) }
    if(p==='/account/sessions'&&req.method==='DELETE'){ if(!sess) return err(res,401,'general_unauthorized_scope'); Object.keys(sessions).forEach(k=>{ if(sessions[k].u===sess.u.$id) delete sessions[k] }); return send(res,204) }
    if((m=p.match(/^\/account\/sessions\/([^/]+)$/))&&req.method==='DELETE'){ if(!sess) return err(res,401,'general_unauthorized_scope'); if(state.delfail==='1') return err(res,500,'general_server_error','boom'); const id=m[1]==='current'?sess.t:m[1]; if(!sessions[id]||sessions[id].u!==sess.u.$id) return err(res,404,'user_session_not_found','Session not found'); delete sessions[id]; return send(res,204) }
    if(p==='/account/prefs'){ if(!sess) return err(res,401,'general_unauthorized_scope'); if(req.method==='PATCH'){ sess.u.prefs=b.prefs||{}; return send(res,200,sess.u.prefs)} return send(res,200,sess.u.prefs) }
    if(p==='/account/recovery'&&req.method==='POST'){
      let host=''; try{host=new URL(b.url).hostname}catch(e){} if(!state.allowedHosts.includes(host)) return err(res,400,'general_argument_invalid','Invalid `url` param: URL host must be one of: '+state.allowedHosts.join(', '));
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email||'')) return err(res,400,'general_argument_invalid','Invalid `email` param: Value must be a valid email address');
      if(state.rl==='1') return err(res,429,'general_rate_limit_exceeded','Rate limit for the current endpoint has been exceeded. Please try again after some time.');
      const u=users.find(x=>x.email===b.email); if(!u) return err(res,404,'user_not_found','User with the requested ID could not be found.');
      const secret=rnd(32), expire=new Date(Date.now()+state.expireMs); tokens.push({kind:'recovery',userId:u.$id,secret,expire:+expire}); mails.push({kind:'recovery',to:u.email,link:b.url+(b.url.includes('?')?'&':'?')+`userId=${u.$id}&secret=${secret}&expire=${encodeURIComponent(expire.toISOString())}`,at:Date.now()});
      return send(res,201,{$id:rnd(8),userId:u.$id,secret:'',expire:expire.toISOString()}) }
    if(p==='/account/recovery'&&req.method==='PUT'){
      const i=tokens.findIndex(x=>x.kind==='recovery'&&x.userId===b.userId&&x.secret===b.secret); if(i<0||tokens[i].expire<Date.now()) return err(res,401,'user_invalid_token','Invalid token passed in the request.');
      const u=users.find(x=>x.$id===b.userId); const e=pwCheck(b.password,u); if(e) return err(res,400,e[0],e[1]); u.password=b.password; u.history.push(b.password); tokens.splice(i,1);
      u.passwordUpdate=new Date().toISOString(); if(state.invalidate==='1') Object.keys(sessions).forEach(k=>{ if(sessions[k].u===u.$id) delete sessions[k] }); return send(res,200,{$id:rnd(8),userId:u.$id}) }
    if(p==='/account/verification'&&req.method==='POST'){ if(!sess) return err(res,401,'general_unauthorized_scope'); const secret=rnd(32); tokens.push({kind:'verify',userId:sess.u.$id,secret,expire:Date.now()+3600e3}); mails.push({kind:'verify',to:sess.u.email,link:b.url+(b.url.includes('?')?'&':'?')+`userId=${sess.u.$id}&secret=${secret}&expire=x`,at:Date.now()}); return send(res,201,{$id:rnd(8)}) }
    if(p==='/account/verification'&&req.method==='PUT'){ const i=tokens.findIndex(x=>x.kind==='verify'&&x.userId===b.userId&&x.secret===b.secret); if(i<0||tokens[i].expire<Date.now()) return err(res,401,'user_invalid_token','Invalid token passed in the request.'); users.find(x=>x.$id===b.userId).emailVerification=true; tokens.splice(i,1); return send(res,200,{$id:rnd(8)}) }
    if(p==='/account/password'&&req.method==='PATCH'){ if(!sess) return err(res,401,'general_unauthorized_scope'); if(b.oldPassword!==sess.u.password) return err(res,401,'user_invalid_credentials','Invalid credentials. Please check the email and password.'); const e=pwCheck(b.password,sess.u); if(e) return err(res,400,e[0],e[1]); sess.u.password=b.password; sess.u.history.push(b.password); sess.u.passwordUpdate=new Date().toISOString(); return send(res,200,pub(sess.u)) }
    err(res,404,'general_route_not_found','Route not found '+req.method+' '+p);
  }catch(e){console.error(e);err(res,500,'server_error',e.message)}
}).listen(PORT,()=>console.log('mock auth op',PORT));
