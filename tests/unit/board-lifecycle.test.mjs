import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import worker from '../../worker/index.js';
import {emptyRecipe} from '../../src/shared/recipe.js';

test('Worker receipts, weekly scores and charged quotas across removal, republication and pruning',async t=>{
  const db=new DatabaseSync(':memory:');t.after(()=>db.close());
  db.exec('PRAGMA foreign_keys=ON');
  const migrations=new URL('../../migrations/',import.meta.url);
  for(const file of readdirSync(migrations).filter(f=>f.endsWith('.sql')).sort())
    db.exec(readFileSync(new URL(file,migrations),'utf8'));
  const origin='http://localhost';
  const env={BOARD_WRITES:{limit:async()=>({success:true})},DB:{
    prepare(sql){
      const stmt=db.prepare(sql);
      function bound(args){
        return {
          bind:(...next)=>bound(next),
          all:async()=>({results:stmt.all(...args)}),
          first:async column=>{const row=stmt.get(...args);return (column?row?.[column]:row)??null;},
          run:async()=>({meta:{changes:stmt.run(...args).changes}})
        };
      }
      return bound([]);
    },
    batch:async statements=>Promise.all(statements.map(stmt=>stmt.run()))
  }};
  const original=Object.getOwnPropertyDescriptor(globalThis,'caches');
  Object.defineProperty(globalThis,'caches',{configurable:true,value:{default:{delete:async()=>true,match:async()=>null,put:async()=>{}}}});
  t.after(()=>{if(original)Object.defineProperty(globalThis,'caches',original);else delete globalThis.caches;});
  let now=Date.parse('2026-11-21T20:59:59Z');
  t.mock.method(Date,'now',()=>now);
  const ctx={waitUntil(){}};
  async function send(actor,path,method='POST',body={}){
    const response=await worker.fetch(new Request(origin+'/api/pano'+path,{
      method,headers:{Origin:origin,'Content-Type':'application/json',Cookie:'sofra-pano-dev='+actor.repeat(64)},
      ...(method==='GET'?{}:{body:JSON.stringify(body)})
    }),env,ctx);
    return {status:response.status,data:await response.json()};
  }
  const input={title:'Test sofrası',recipe:emptyRecipe(),pose:{yaw:0,elevation:1}};
  const large={...input,recipe:{...emptyRecipe(),strokes:Array.from({length:45},()=>({
    food:'ketcap',line:Array.from({length:150},(_,i)=>[700+i,800])
  }))}};
  assert.ok(JSON.stringify(large).length>48*1024);
  const painted=await send('b','','POST',large);
  assert.equal(painted.status,201);
  const loaded=await send('a','/'+painted.data.id,'GET');
  assert.equal(loaded.data.recipe.strokes.length,45);
  assert.equal((await send('b','','POST',large)).data.created,false);
  assert.equal((await send('b','/'+painted.data.id,'DELETE')).status,200);
  assert.equal((await send('b','','POST',{...input,padding:'x'.repeat(448*1024)})).status,413);
  const folded=Array.from({length:160},(_,i)=>[i%2?923:101,100+5*i]);
  const strokes=Array.from({length:200},()=>({food:'mayonez',line:folded}));
  const dense={...input,recipe:{...emptyRecipe(),strokes}};
  const firstDense=await send('c','','POST',dense);
  const secondDense=await send('c','','POST',{...dense,recipe:{...dense.recipe,cloth:'tokat'}});
  assert.equal(firstDense.status,201);assert.equal(secondDense.status,201);
  const page1=(await send('a','?sort=new','GET')).data;
  assert.equal(page1.posts.length,1);assert.ok(page1.after);
  const page2=(await send('a','?sort=new&after='+page1.after,'GET')).data;
  assert.equal(page2.after,null);
  assert.deepEqual(new Set([page1.posts[0].id,page2.posts[0].id]),new Set([firstDense.data.id,secondDense.data.id]));
  assert.deepEqual(page2.posts[0].recipe.strokes,strokes);
  for(const id of [firstDense.data.id,secondDense.data.id])assert.equal((await send('c','/'+id,'DELETE')).status,200);
  const publish=()=>send('a','','POST',input);
  const first=await publish();assert.equal(first.status,201);
  const post='/'+first.data.id,vote=actor=>send(actor,post+'/vote');
  const scores=()=>Object.fromEntries(db.prepare('SELECT period,total FROM scores').all().map(r=>[r.period,r.total]));
  const used=(kind,day)=>db.prepare('SELECT used FROM daily_usage WHERE bucket=? AND day=?').get(kind,day)?.used??0;
  assert.equal((await publish()).data.created,false);
  assert.equal((await vote('a')).status,403);
  assert.equal((await vote('b')).status,200);assert.equal((await vote('b')).status,200);
  now+=1000; // Sunday 00:00 in Istanbul
  await worker.scheduled({scheduledTime:now},env);
  assert.equal((await vote('b')).status,200);
  assert.deepEqual(scores(),{all:2,'d:2026-11-22':1,'w:2026-11-16':2});
  db.exec('UPDATE posts SET hidden=1');
  assert.equal((await vote('c')).status,404);assert.equal((await publish()).status,409);
  db.exec('UPDATE posts SET hidden=0');
  assert.equal((await vote('c')).status,200);
  now+=86400000; // Monday 00:00 in Istanbul
  assert.equal((await vote('b')).status,200);
  await worker.scheduled({scheduledTime:now},env);
  assert.deepEqual(scores(),{all:4,'d:2026-11-23':1,'w:2026-11-23':1});
  assert.equal((await vote('b')).status,200);
  assert.equal(used('vote','2026-11-23'),1);
  assert.equal((await send('b',post,'DELETE')).status,403);
  assert.equal((await send('a',post,'DELETE')).status,200);
  assert.equal((await vote('b')).status,404);
  assert.deepEqual(scores(),{});assert.equal(used('vote','2026-11-23'),1);
  assert.equal((await publish()).status,201);assert.equal((await vote('b')).status,200);
  assert.equal(used('vote','2026-11-23'),2);
  assert.deepEqual(scores(),{all:1,'d:2026-11-23':1,'w:2026-11-23':1});
});
