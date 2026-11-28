import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {calendar,feedQuery,normalizePost} from '../../worker/index.js';
import {emptyRecipe,readRecipe,shareableRecipe,recipeFromHash} from '../../src/shared/recipe.js';
import {alongPath} from '../../src/scene/food-marks.js';
import {readTable} from '../../src/table/model.js';

function migrate(db,name){
  db.exec(readFileSync(new URL('../../migrations/'+name+'.sql',import.meta.url),'utf8'));
}

test('Istanbul voting day and Monday week change at local midnight',()=>{
  assert.deepEqual(calendar(Date.parse('2026-11-22T20:59:59Z')),{day:'2026-11-22',week:'2026-11-16'});
  assert.deepEqual(calendar(Date.parse('2026-11-22T21:00:00Z')),{day:'2026-11-23',week:'2026-11-23'});
});
test('rankings show new recipes at zero and retain older recipes voted on in the period',()=>{
  const db=new DatabaseSync(':memory:');
  for(const name of ['0001_pano','0002_storage_budget','0003_browser_post_limit'])migrate(db,name);
  const today=Date.parse('2026-11-25T00:00:00+03:00'),time=calendar(today);
  const id=n=>n.toString(16).padStart(32,'0');
  const post=(n,created,hidden=0)=>db.prepare('INSERT INTO posts VALUES(?,?,?,?,?,?,?,?)')
    .run(id(n),'author'+n,'tarif','{}',created,calendar(created).day,'net'+n,hidden);
  const vote=n=>db.prepare('INSERT INTO votes VALUES(?,?,?,?,?)').run(id(n),'voter',time.day,time.week,'wifi');
  const page=(sort,cursor)=>{
    const {sql,values}=feedQuery(sort,time,cursor);
    return db.prepare(sql).all(...values).map(row=>[parseInt(row.id,16),row.total]);
  };
  post(1,today-8*86400000);vote(1); // Last week's recipe earns a vote today.
  post(2,today-1);post(3,today-8*86400000);post(4,today+1,1);vote(4);
  for(let n=5;n<16;n++)post(n,today); // Identical timestamps exercise the ID tiebreak.
  assert.deepEqual(page('day').slice(0,3),[[1,1],[15,0],[14,0]]);
  const cursor='0.'+today+'.'+id(9);
  assert.deepEqual(page('day',cursor),[[8,0],[7,0],[6,0],[5,0]]);
  assert.deepEqual(page('week',cursor).at(-1),[2,0]);
  assert.deepEqual(page('all',cursor).slice(-2),[[2,0],[3,0]]);
  assert.deepEqual(page('day','1.'+(today-8*86400000)+'.'+id(1))[0],[15,0]);
  vote(7);
  assert.deepEqual(page('day').slice(0,3),[[7,1],[1,1],[15,0]]);
  db.close();
});
test('valid long strokes share and invalid recipe data is rejected',()=>{
  const recipe=emptyRecipe();
  assert.equal(readRecipe({...recipe,bread:['simit']}),null);
  assert.equal(readRecipe({...recipe,pieces:[{food:['muz'],x:0,z:0,a:0}]}),null);
  const line=Array.from({length:160},(_,i)=>i%2?[0,0]:[1024,1024]);
  const painted={...recipe,strokes:[{food:'cream',line}]};
  assert.deepEqual(shareableRecipe(painted).strokes,painted.strokes);
  assert.deepEqual(recipeFromHash('#simit='+btoa(JSON.stringify(painted))).strokes,painted.strokes);
  assert.equal(shareableRecipe({...recipe,strokes:[{food:'cream',line:[[1025,0]]}]}),null);
  assert.equal(readTable({v:1,cloth:['brick'],dishes:[]}),null);
  assert.equal(readRecipe({...recipe,bread:undefined}).bread,'simit');
  const input={title:'  Simit  sofram ',pose:{yaw:0,elevation:1},recipe};
  assert.equal(normalizePost(input).title,'Simit sofram');
  assert.throws(()=>normalizePost({...input,pose:{}}));
});
test('the brush samples ordinary gestures at normal spacing and caps work along long gestures',()=>{
  const samples=(line,spacing,limit)=>{
    const visits=[];alongPath(line,spacing,limit,(x,y)=>visits.push([x,y]));return visits;
  };
  assert.deepEqual(samples([[0,0],[0,12],[8,12]],5,32),[[0,0],[0,5],[0,10],[3,12],[8,12]]);
  assert.deepEqual(samples([[7,9],[7,9]],3,32),[[7,9]]);
  const zigzag=Array.from({length:160},(_,i)=>[i%2?1024:0,i]);
  const visits=samples(zigzag,3,32);
  assert.ok(visits.length<=32);assert.deepEqual(visits[0],[0,0]);assert.ok(visits.at(-1)[1]>158);
  const ribbon=[];
  alongPath([[0,0],[8,0],[8,1000]],1,4,(x,y)=>ribbon.push([x,y]),true);
  assert.ok(ribbon.some(([x,y])=>x===8&&y===0),'a sharp turn between impressions survives');
});
test('large paintings publish with every stroke and topping and keep old album originals intact',()=>{
  const stroke=()=>({food:'ketcap',line:Array.from({length:150},(_,i)=>[700+i,800+Math.min(i,149-i)])});
  const recipe={...emptyRecipe(),pieces:[{food:'kasar',x:0,z:0,a:.4,marks:Array.from({length:45},stroke)}]};
  const input={title:'Kafam cok karisik',recipe,pose:{yaw:.2,elevation:1}};
  assert.ok(JSON.stringify(input).length>48*1024);
  const {scene}=normalizePost(input),marks=JSON.parse(scene).recipe.pieces[0].marks;
  assert.equal(marks.length,45);
  for(const mark of marks){
    assert.deepEqual(mark.line[0],[700,800]);assert.deepEqual(mark.line.at(-1),[849,800]);
    assert.ok(mark.line.some(([,y])=>y>=873));
  }
  assert.equal(recipe.pieces[0].marks[0].line.length,150);
  assert.equal(normalizePost({...input,recipe:JSON.parse(scene).recipe}).scene,scene);
  // A large scene already within the point budget stays lossless on the wire.
  const strokes=Array.from({length:32},()=>({food:'jam',line:Array.from({length:156},()=>[1024,1024])}));
  const big={...emptyRecipe(),strokes};
  assert.ok(JSON.stringify(big).length>48*1024);
  assert.deepEqual(JSON.parse(normalizePost({...input,recipe:big}).scene).recipe.strokes,strokes);
});
test('votes are atomic, credited to the vote date, immutable on retry and removed with the post',()=>{
  const db=new DatabaseSync(':memory:');db.exec('PRAGMA foreign_keys=ON');
  for(const name of ['0001_pano','0002_storage_budget','0003_browser_post_limit'])migrate(db,name);
  const put=db.prepare('INSERT INTO posts VALUES (?, ?, ?, ?, ?, ?, ?, 0)');
  put.run('p','author','Kahvaltı','{}',1,'2026-11-01','net');
  const vote=db.prepare('INSERT INTO votes VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING');
  const cast=(who,day,week)=>vote.run('p',who,day,week,'net');
  cast('a','2026-11-22','2026-11-16');cast('a','2026-11-22','2026-11-16');
  cast('a','2026-11-23','2026-11-23');cast('b','2026-11-23','2026-11-23');
  const scores=Object.fromEntries(db.prepare('SELECT period,total FROM scores').all().map(s=>[s.period,s.total]));
  assert.deepEqual(scores,{'all':3,'d:2026-11-22':1,'d:2026-11-23':2,'w:2026-11-16':1,'w:2026-11-23':2});
  db.prepare("UPDATE daily_usage SET used=ceiling WHERE day=? AND bucket='vote'").run('2026-11-23');
  assert.throws(()=>cast('c','2026-11-23','2026-11-23'),/board_daily_limit/);
  assert.equal(db.prepare("SELECT total FROM scores WHERE period='all'").get().total,3);
  db.exec("DELETE FROM posts WHERE id='p'");
  for(const table of ['votes','scores'])assert.equal(db.prepare('SELECT count(*) AS c FROM '+table).get().c,0);
  assert.equal(db.prepare('SELECT bytes FROM board_size').get().bytes,0);
  db.close();
});

test('publishing allows ten per browser per day, including mid-day upgrades',()=>{
  const db=new DatabaseSync(':memory:');
  migrate(db,'0001_pano');
  migrate(db,'0002_storage_budget');
  const publish=db.prepare('INSERT INTO posts VALUES (?, ?, ?, ?, 1, ?, ?, 0) ON CONFLICT(id) DO NOTHING');
  const post=(id,owner='author',day='2026-11-25')=>publish.run(id,owner,'Sofram','{}',day,'wifi');
  for(let i=1;i<=5;i++)post('p'+i);
  assert.throws(()=>post('p6'),/board_daily_limit/);
  migrate(db,'0003_browser_post_limit');
  for(let i=6;i<=10;i++)post('p'+i);
  assert.equal(post('p10').changes,0);
  db.exec("DELETE FROM posts WHERE id='p1'");
  assert.throws(()=>post('p11'),/board_daily_limit/);
  for(let i=1;i<=8;i++)post('other'+i,'neighbor');
  assert.throws(()=>post('other9','neighbor'),/board_daily_limit/);
  assert.equal(post('p11','author','2026-11-26').changes,1);
  db.close();
});
