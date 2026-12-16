const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {performance} = require('node:perf_hooks');
const seed = require('../shared/seed-data');
const preview = process.argv.includes('--preview');
const port = Number(process.env.WEB_PORT || 3001);
let integration, db;
const assets = {'/images/hero.jpg':['images/hero.jpg','image/jpeg'], '/':['index.html','text/html'], '/styles.css':['styles.css','text/css'], '/app.js':['app.js','text/javascript']};
for(let i=1;i<=6;i++){
 const id='S'+String(i).padStart(3,'0');
 assets['/images/'+id+'.jpg']=['images/'+id+'.jpg','image/jpeg'];
}
function send(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
async function handler(req,res){
 try{
  const p=new URL(req.url,'http://localhost').pathname;
  if(req.method==='GET' && Object.hasOwn(assets,p)){
   const [file,type]=assets[p]; const bytes=fs.readFileSync(path.join(__dirname,'public',file));res.writeHead(200,{'Content-Type':type+'; charset=utf-8'});return res.end(bytes);
  }
  if(req.method==='GET' && p==='/api/catalog'){
   const [sites,cities]=preview?[seed.sites,seed.cities]:await Promise.all([db.collection('Sites').find({}).sort({site_id:1}).toArray(),db.collection('Cities').find({}).toArray()]);
   return send(res,200,{mode:preview?'PREVIEW':'LIVE',sites,cities});
  }

  const journeyRoute = p.match(
    /^\/api\/journey\/(DEMO[1-3])(?:\/(S\d{3}))?$/
  );

  if(journeyRoute){
    if(preview){
      return send(res,409,{error:'Redis unavailable in preview'});
    }

    const visitor = journeyRoute[1];
    const siteId = journeyRoute[2];

    if(!((req.method==='GET' && !siteId) ||
         (req.method==='POST' && siteId))){
      return send(res,405,{error:'Method not allowed'});
    }

    const {client,connectRedis} =
      require('../redis/masa-redis/config/redis');

    const {createRedisService} =
      require('../redis/masa-redis/redis/service');

    await connectRedis();

    const prefix = 'heritage:web-journey';
    const service = createRedisService(prefix);

    const sites = await db.collection('Sites').find({}).toArray();
    const ids = sites.map(s=>s.site_id);

    if(ids.length){
      await service.addHeritageSites(ids);
    }

    if(req.method==='POST'){
      if(!ids.includes(siteId)){
        return send(res,404,{error:'Site not found'});
      }

      await client.sendCommand([
        'EVAL',
        "local added=redis.call('SADD',KEYS[1],ARGV[1]); if added==1 then redis.call('ZINCRBY',KEYS[2],1,ARGV[1]); end; return added;",
        '2',
        prefix+':visitor:'+visitor+':visited',
        prefix+':sites:popular',
        siteId
      ]);
    }

    const [visited,unvisited,popular] = await Promise.all([
      service.getVisitedSites(visitor),
      service.getUnvisitedSites(visitor),
      service.getPopularSites(Math.max(1,ids.length))
    ]);

    return send(res,200,{
      visitor,
      total:ids.length,
      visited:ids.filter(id=>visited.includes(id)),
      unvisited:ids.filter(id=>unvisited.includes(id)),
      popular:popular.filter(s=>ids.includes(s.site_id)),
      source:'Redis'
    });
  }

  const m=p.match(/^\/api\/site-page\/(S\d{3})(\/cache)?$/);
  if(m && req.method==='POST' && m[2]){
   if(preview)return send(res,409,{error:'Cache unavailable in preview.'});
   await integration.clearSiteCache(m[1]);return send(res,200,{ok:true});
  }
  if(m && req.method==='GET' && !m[2]){
   const id=m[1];
   if(preview){const details=seed.sites.find(s=>s.site_id===id);if(!details)return send(res,404,{error:'Site not found.'});return send(res,200,{source:'PREVIEW',elapsedMs:null,data:{details,reviews:seed.reviews.filter(r=>r.site_id===id).sort((a,b)=>b.rating-a.rating).slice(0,3),graph:null,analytics:null}});}
   const start=performance.now();const result=await integration.getSitePage(db,id);if(!result.data.details)return send(res,404,{error:'Site not found.'});return send(res,200,{...result,elapsedMs:Number((performance.now()-start).toFixed(2))});
  }
  send(res,404,{error:'Not found.'});
 }catch(e){console.error(e.message);send(res,503,{error:'Database request failed. Check the terminal and Docker containers.'});}
}
async function main(){
 if(!preview){integration=require('../integration/site-page.cjs');try{db=await integration.connectAll();}catch(e){console.error('Connection failed:',e.message);await integration.closeAll();process.exit(1);}}
 const server=http.createServer(handler);server.on('error',async e=>{console.error(e.message);if(integration)await integration.closeAll();process.exit(1)});
 server.listen(port,'127.0.0.1',()=>console.log(`Discover Palestine: http://localhost:${port} (${preview?'PREVIEW / seed data':'LIVE / four databases'})`));
 for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(async()=>{if(integration)await integration.closeAll();process.exit(0)}));
}
main().catch(e=>{console.error(e.message);process.exit(1)});
