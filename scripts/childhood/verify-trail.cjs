const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
require.extensions[".ts"]=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,filename);
const {Motion}=require('../../components/leo-room/childhood/trail/motion.ts');
const {fresh,restore,sites,approach,planes,stamps,visits,canStand,nearby,distance}=require('../../components/leo-room/childhood/trail/route.ts');
let target=-1,collected=0,retrieved=0;
function spawn(p){
  return new Motion(p,{sound:()=>{},arrive:s=>{target=s.index;},pickup:()=>{collected++;},fetched:()=>{retrieved++;}});
}
assert.equal(sites.length,24);
assert.deepEqual(restore("{"),fresh());
assert.deepEqual(restore(JSON.stringify({x:0,z:-1,seen:[-1,0,0,4,99]})).seen,[0,4]);
assert.equal(restore(JSON.stringify({x:0,z:-1})).z,fresh().z);
const p=fresh(), walk=spawn(p);
for(const site of sites){
 assert(canStand(approach(site)),site.label);
 assert.equal(nearby(approach(site)).index,site.index);
 walk.visit(site);
 for(let tick=0;target!==site.index&&tick<500;tick++)walk.update(1/60);
 assert.equal(target,site.index,site.label);p.seen.push(site.index);
}
assert.equal(stamps(p),6);
for(let i=0;i<6;i++)assert.equal(visits(p,i),4);
assert.deepEqual(restore(JSON.stringify(p)),p);
for(const dest of planes){
 assert(canStand(dest),JSON.stringify(dest));walk.moveTo(dest);
 for(let tick=0;tick<2400&&walk.steps.length;tick++)walk.update(1/60);
 assert(distance(p,dest)<.001);
}
assert.equal(collected,18);
for(const hz of [24,60,120]){
 const game=spawn(fresh());
 game.keys.add("KeyW");game.jump();game.update(1/hz);
 assert(game.height>0);
 for(let i=0;i<2*hz;i++)game.update(1/hz);
 assert.equal(game.height,0);
 assert(canStand(game.p));
 game.visit(sites[20]);game.keys.add("KeyA");game.update(1/hz);
 assert(!game.steps.length&&!game.goal,"manual input cancels navigation");
 game.stop();game.p.seen=[3];
 for(let k=0;k<8;k++){
 game.p.yaw+=Math.PI/4;
 game.throwStick();assert(game.fetchRun);
 for(let i=0;i<hz*4;i++)game.update(1/hz);
 assert(!game.fetchRun);
 }
}
assert.equal(retrieved,24);
console.log("PASS: 24 visits, all paths, pickup of all 18 planes, 6 stamps, dog, collision, jump, steering and saved state");
