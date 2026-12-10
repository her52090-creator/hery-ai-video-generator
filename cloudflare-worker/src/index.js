const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,PUT,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization"};
const json=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{"Content-Type":"application/json",...cors}});
const uid=()=>crypto.randomUUID();
async function userFromRequest(req,env){
  const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token||!env.FIREBASE_API_KEY)return null;
  try{
    const r=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+encodeURIComponent(env.FIREBASE_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:token})});
    if(!r.ok)return null;
    const d=await r.json(),u=d.users?.[0];
    if(!u||u.emailVerified!==true||u.disabled)return null;
    return {uid:u.localId,email:u.email};
  }catch{return null;}
}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(req.method==="OPTIONS")return new Response(null,{headers:cors});
 if(u.pathname==="/api/health"&&req.method==="GET")return json({app:"HERY AI VIDEO GENERATOR",status:"online",emailLogin:!!env.FIREBASE_API_KEY});
 if(u.pathname==="/api/auth/me"&&req.method==="GET"){
   const user=await userFromRequest(req,env);
   return user?json({authenticated:true,user}):json({error:"Sesi tidak valid atau email belum diverifikasi. Periksa email verifikasi lalu masuk kembali."},401);
 }
 if(u.pathname==="/api/jobs"&&req.method==="POST"){
   const user=await userFromRequest(req,env);if(!user)return json({error:"Login dengan email terverifikasi diperlukan."},401);
   let b;try{b=await req.json()}catch{return json({error:"JSON tidak valid"},400)}
   const prompt=String(b.prompt||"").trim(),duration=Number(b.duration);
   if(!prompt||prompt.length>3000)return json({error:"Prompt wajib diisi, maksimal 3000 karakter"},400);
   if(![10,15,30,60].includes(duration))return json({error:"Durasi tidak didukung"},400);
   const j={id:uid(),userId:user.uid,email:user.email,prompt,duration,ratio:["16:9","9:16","1:1"].includes(b.ratio)?b.ratio:"16:9",resolution:["720p","1080p"].includes(b.resolution)?b.resolution:"720p",status:"queued",createdAt:new Date().toISOString()};
   await env.JOBS.put("job:"+j.id,JSON.stringify(j),{expirationTtl:86400});
   await env.JOBS.put("queue:"+j.id,j.id,{expirationTtl:86400});
   return json({id:j.id,status:j.status},202);
 }
 if(u.pathname.startsWith("/api/jobs/")&&req.method==="GET"){
   const user=await userFromRequest(req,env);if(!user)return json({error:"Login diperlukan."},401);
   const id=u.pathname.split("/").pop(),raw=await env.JOBS.get("job:"+id);if(!raw)return json({error:"Job tidak ditemukan"},404);
   const j=JSON.parse(raw);if(j.userId!==user.uid)return json({error:"Akses ditolak"},403);
   return json({...j,email:undefined,videoUrl:j.objectKey?env.PUBLIC_BASE_URL+"/api/videos/"+encodeURIComponent(j.objectKey):null});
 }
 if(u.pathname.startsWith("/api/colab/")){
   if(!env.COLAB_WORKER_TOKEN||req.headers.get("Authorization")!=="Bearer "+env.COLAB_WORKER_TOKEN)return json({error:"Unauthorized"},401);
   if(u.pathname==="/api/colab/claim"&&req.method==="POST"){
     const q=await env.JOBS.list({prefix:"queue:",limit:25});
     for(const x of q.keys){const id=x.name.slice(6),raw=await env.JOBS.get("job:"+id);await env.JOBS.delete(x.name);if(!raw)continue;const j=JSON.parse(raw);if(j.status!=="queued")continue;j.status="processing";j.startedAt=new Date().toISOString();await env.JOBS.put("job:"+id,JSON.stringify(j),{expirationTtl:86400});return json({job:j});}
     return json({job:null});
   }
   if(u.pathname==="/api/colab/upload"&&req.method==="PUT"){
     const max=Number(env.MAX_UPLOAD_MB||200)*1024*1024,len=Number(req.headers.get("Content-Length")||0);if(len>max)return json({error:"File terlalu besar"},413);
     const key="videos/"+uid()+".mp4";await env.VIDEOS.put(key,req.body,{httpMetadata:{contentType:"video/mp4"}});return json({objectKey:key});
   }
   if(u.pathname.startsWith("/api/colab/jobs/")&&req.method==="POST"){
     const id=u.pathname.split("/").pop(),raw=await env.JOBS.get("job:"+id);if(!raw)return json({error:"Job tidak ditemukan"},404);
     const j=JSON.parse(raw);let b={};try{b=await req.json()}catch{}
     if(b.status==="failed"){j.status="failed";j.error=String(b.error||"Gagal").slice(0,500)}
     else if(b.status==="completed"&&typeof b.objectKey==="string"&&b.objectKey.startsWith("videos/")){j.status="completed";j.objectKey=b.objectKey;j.completedAt=new Date().toISOString()}
     else return json({error:"Status tidak valid"},400);
     await env.JOBS.put("job:"+id,JSON.stringify(j),{expirationTtl:86400});return json({ok:true,status:j.status});
   }
   return json({error:"Endpoint tidak ditemukan"},404);
 }
 if(u.pathname.startsWith("/api/videos/")&&req.method==="GET"){
   const user=await userFromRequest(req,env);if(!user)return json({error:"Login diperlukan."},401);
   const key=decodeURIComponent(u.pathname.slice(11));if(!key.startsWith("videos/"))return json({error:"Not found"},404);
   const obj=await env.VIDEOS.get(key);if(!obj)return json({error:"Video tidak ditemukan"},404);
   return new Response(obj.body,{headers:{"Content-Type":"video/mp4","Cache-Control":"private, max-age=3600",...cors}});
 }
 return json({error:"Not found"},404);
}};