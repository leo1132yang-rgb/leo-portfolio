import {stops} from "../journey";

export type Point={x:number;z:number};
export type Villager="leo"|"grandpa"|"grandma"|"friend"|"girl"|"dad"|"black";
export const lane=24, minX=-11, maxX=131, back=-4.5, front=7.1;
export const regionAt=(x:number)=>clamp(Math.floor((x+lane/2)/lane),0,5);
export const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z);
export const saveKey="leo-village-trail-v1";

type StopSpec=[number,number,string,Villager|null,string,string,string];
const locations:StopSpec[]=[
  [0,-1.1,"爷爷","grandpa","回来啦。跑得满头是汗，来，先歇一歇。","爷爷，我回来啦！","爷爷张开双手。绕了这么远，还是家门口最熟悉。"],
  [-6,-3.3,"灶台",null,"锅里咕嘟咕嘟响。土豆、鸡蛋、五花肉，搭把手吧。","帮爷爷备菜",""],
  [-7.5,3.6,"小饭桌",null,"筷子伸过来，碗里多了一块肉。","夹回爷爷碗里","「我不爱吃，你吃。」说着，爷爷又把肉夹了回来。"],
  [3.85,2.35,"小黑","black","小黑把爪子搁在石头上，眼巴巴地看着我手里的碗。","分给它一块骨头","小黑摇着尾巴跟了上来。走，带它一起去玩！"],
  [-8,-2.55,"奶奶","grandma","别跑远了，记得回来吃饭！","回头应一声","「好嘞！」我朝门口使劲挥挥手，脚下已经跑了起来。"],
  [-2.8,2.9,"弹珠","friend","粉笔圈画好了。谁先把四颗弹珠撞出去？","蹲下弹一局",""],
  [3.4,-2.15,"圆卡","girl","我把圆卡全扣过来了。你还记得它们在哪儿吗？","翻一局圆卡",""],
  [8.5,3.95,"板栗树",null,"拿稳竹篮，我去摇树！","接住板栗",""],
  [-7.8,-2.3,"菜地",null,"顺着藤往下找，底下藏了不少红薯。","扒开泥土",""],
  [-1.3,-2.5,"橘子树",null,"树枝都压弯了。别让橘子摔到地上。","提起竹篮",""],
  [3.1,5.65,"水库","friend","还记得我们下水的地方吗？把那年夏天拼回来吧。","拼回水库",""],
  [9,5.8,"钓虾的竹竿",null,"一根竹竿，一截棉线。别急，等它咬住。","坐下钓虾",""],
  [-8,3.7,"蝉鸣",null,"听，知了就藏在枝叶里。找找看！","找知了",""],
  [-2,-1,"篝火",null,"红薯埋进灰里，记得翻面，别烤焦了。","烤红薯",""],
  [5,-2.55,"香蕉树",null,"加油站边上的香蕉熟了。帮我接住！","接香蕉",""],
  [9.3,3.65,"分辣条","friend","这包辣条，你一根，我一根。还剩最后一根。","掰成两半","一人一半。辣得直吸气，还要笑对方满嘴红油。"],
  [-8,-2.65,"游戏厅",null,"硬币在口袋里叮当响。来，试试这台街机。","投一枚硬币",""],
  [-2.1,-2.2,"父亲","dad","来，站到我旁边。就在店门口，拍张照。","和父亲合影",""],
  [4,-3.05,"服装摊",null,"把这件衣服放好，我们歇一会儿。","帮父亲理货",""],
  [8.25,3.9,"竹床",null,"打烊了。走廊里支起一张竹床，风吹过来，刚好不热。","靠在父亲身上","耳边是父亲一下一下的心跳。我就这样睡着了。"],
  [-8,-2.9,"阁楼",null,"楼下是羽绒服店。上了楼，厨房后面还有一道门。","推开小门","床边堆着一箱箱衣服。这里是仓库，也是我们的家。"],
  [-2.3,2.6,"早饭","dad","Leo，起床啦。汤和小笼包都热着。","接过热汤","捧住碗，手心暖了。那天的雪，下得好大好大。"],
  [4,-2.6,"校门",null,"背上书包。今天从新家出发，走一小段就到学校了。","拼回上学路",""],
  [9.1,4.3,"回望村庄",null,"从这里，还能望见白马李家的屋顶。","坐下来看看","童年就这样慢慢结束了。但那些日子，一直都在。"]
];
export const sites=locations.map(([x,z,label,actor,line,action,reply],i)=>({
  x:x+Math.floor(i/4)*lane,z,label,actor,line,action,reply,index:i,moment:stops[i],
}));
export type Site=typeof sites[number];
export const planes=Array.from({length:18},(_,i)=>({
  x:Math.floor(i/3)*lane+[-9.7,1.4,10.6][i%3],z:(i%3===1?5.75: i%3===0?0.6:-3.15)
}));
export type Journey={x:number;z:number;yaw:number;seen:number[];planes:number[]};
export const fresh=():Journey=>({x:-.8,z:4.6,yaw:.065,seen:[],planes:[]});
export function restore(raw:string|null):Journey{
 const empty=fresh();
 if(!raw)return empty;
 try{
 const r=JSON.parse(raw);
 const valid=(values:unknown,n:number)=>Array.isArray(values)?[...new Set<number>(values.filter(v=>Number.isInteger(v)&&v>=0&&v<n))]:[];
 const ok=Number.isFinite(r.x)&&Number.isFinite(r.z)&&canStand(r);
 return {x:ok?r.x:empty.x,z:ok?r.z:empty.z,yaw:Number.isFinite(r.yaw)?r.yaw:0,seen:valid(r.seen,24),planes:valid(r.planes,18)};
 }catch{return empty;}
}
export const visits=(state:Journey,area:number)=>state.seen.filter(i=>Math.floor(i/4)===area).length;
export const stamps=(state:Journey)=>Array.from({length:6},(_,a)=>visits(state,a)>=2).filter(Boolean).length;
export function suggestion(state:Journey){
 const area=regionAt(state.x);
 for(let t=0;t<6;t++){
 const a=(area+t)%6;
 if(visits(state,a)<2)return sites.find(s=>s.moment.chapter===a&&!state.seen.includes(s.index))!;
 }
 return sites.find(s=>s.moment.chapter===area&&!state.seen.includes(s.index)) ?? sites.find(s=>!state.seen.includes(s.index));
}

// A walkable lane has a broad centre and pockets on both sides. Keep clearance
// for the child's shoulders in the same data used for steering and foot travel.
export const trunks=[[-10.1,-3.3],[8,-3.65],[14,5.95],[22,-3.9],[32.5,3.95],[37.1,-4],[46.7,-2.5],[64,3.7],[68,5.8],[81.6,-4.25],[87,5.9],[108.6,5.85],[129,-3.2]];
const radii:{[key:number]:[number,number]}={1:[1.05,.7],2:[1.21,1],5:[.42,.42],6:[.5,.5],7:[.75,.75],8:[1.22,.85],9:[.8,.8],13:[1.2,1.15],14:[.7,.7],16:[.84,.84],18:[1.32,.85],19:[1.65,1],20:[.9,.65],22:[1,.45],23:[1.48,.68]};
export const blocks=[...sites.map(({x,z,index})=>{const [w,h]=radii[index]??[.52,.5];return {x,z,w,h}}),...trunks.map(([x,z])=>({x,z,w:.76,h:.76}))];
export function canStand(p:Point){
 return p.x>=minX&&p.x<=maxX&&p.z>=back&&p.z<=front&&!blocks.some(b=>Math.abs(p.x-b.x)<b.w&&Math.abs(p.z-b.z)<b.h);
}
export const approach=(p:Site)=>({x:p.x,z:p.z+(p.z<0?1:-1)*(p.index===13?1.68:1.44)});
export const nearby=(p:Point,following=false)=>sites.filter(s=>(!following||s.index!==3)&&distance(p,s)<2.32).sort((a,b)=>distance(p,a)-distance(p,b))[0];

function clear(a:Point,b:Point){
 const count=Math.ceil(distance(a,b)*6);
 for(let i=1;i<count;i++)if(!canStand({x:a.x+(b.x-a.x)*i/count,z:a.z+(b.z-a.z)*i/count}))return false;
 return true;
}
// Pointer paths use a half-metre grid. Smooth out the corners after the search.
export function pathTo(start:Point,end:Point):Point[]{
 if(!canStand(end))return [];
 if(clear(start,end))return [end];
 const queue:Point[]=[start],parents=[-1],seen=new Set<number>();
 for(let i=0;i<queue.length;i++){
 const p=queue[i];
 if(distance(p,end)<1 && clear(p,end)){
 const path=[end];let k=i;
 while(k>=0){path.push(queue[k]);k=parents[k];}
 const result:Point[]=[];
 for(let a=path.length-1;a>0;){
 let j=0;while(j<a-1&&!clear(path[a],path[j]))j++;
 result.push(path[j]);a=j;
 }
 return result;
 }
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
 const x=Math.round(p.x*2)+dx,z=Math.round(p.z*2)+dz,key=x*64+z;
 if(seen.has(key))continue;
 const next={x:x/2,z:z/2};
 if(!canStand(next)||!clear(p,next))continue;
 seen.add(key);queue.push(next);parents.push(i);
 }
 }
 return [];
}
