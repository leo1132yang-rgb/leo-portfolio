import * as T from "three";
import {Paint,seeded,group} from "./paint";
import {home,sign,table,cabinet} from "./buildings";
import {sites,lane,trunks} from "./route";

function ground(area:number){
 const rand=seeded(823+area), winter=area===5;
 const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=768;
 const g=canvas.getContext("2d")!;
 g.scale(1024/24,768/18);g.translate(12,10);
 g.fillStyle=winter?"#edeae1":"#95b85a";g.fillRect(-12,-10,24,18);
 function dash(x:number,z:number,w:number,d:number,color:string){
 g.fillStyle=color;g.beginPath();g.ellipse(x,z,w,d,rand()*.4,0,Math.PI*2);g.fill();
 }
 for(let i=0;i<650;i++)dash(rand()*24-12,rand()*18-10,.28+rand()*1.5,.21+rand()*.72,winter?(i%2?"#fefeff44":"#a0bad022"):(i%2?"#c7c84956":"#467c373d"));
 const road=area>3?"#c6af91":"#e0b778", edge=winter?"#c9c3b9":"#d4bb6c";
 for(const spot of sites.slice(area*4,area*4+4)){
 const X=spot.x-area*24;
 for(let i=0;i<=42;i++){
 const k=i/42;
 dash(X+(rand()-.5)*.39,.6+(spot.z-.6)*k,.96+rand()*.4,.82,i%3?road:edge);
 }
 }
 if(area===0||area===4||area===5){
 dash(0,-4.7,area?14:7.68,3.42,road);
 }
 if(area>=4){
 g.fillStyle="#9f8979";g.fillRect(-12,-7,24,5.8);
 for(let j=0;j<14;j++)for(let i=-1;i<28;i++){
 g.fillStyle=(winter?["#efe7d9","#ece5d9","#ded3bd"]:["#b39d83","#d5b89f","#c2a78a"])[Math.floor(rand()*3)];
 g.fillRect(-12+.9*i+(j%2)*.45,-7+j*.427,.877,.405);
 }
 }
 for(let j=0;j<2;j++)for(let i=-150;i<=150;i++){
 const x=i/11,z=.68+Math.sin(x*.523599)*.53;
 dash(x,z,1.23,1.64+rand()*.44-j*.41,j?road:edge);
 }
 for(let i=0;i<3600;i++){
 const x=rand()*24-12,z=rand()*18-10;
 dash(x,z,rand()**3*.217+.012,.013+rand()**3*.07,i%2?"#fff0ba35":"#72492220");
 }
 // Broken stone edging follows the bend in the lane.
 for(let i=0;i<48;i++){
 const x=-12+i*.5;
 if(rand()<.37||Math.abs(x)<1.3)continue;
 const z=-.79+Math.sin(x*.523599)*.53;
 g.fillStyle="#76543c75";g.fillRect(x,z,.42,.26);
 g.fillStyle="#ffe1acaa";g.fillRect(x,z-.04,.4,.205);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const plane=new T.Mesh(new T.PlaneGeometry(24.02,18),new T.MeshLambertMaterial({map}));
 plane.rotation.x=-Math.PI/2;plane.position.set(area*24,0,-1);plane.receiveShadow=true;return plane;
}

function tree(p:Paint,x:number,z:number,s:number,seed:number,fruit=false,snow=false){
 const rnd=seeded(seed);
 p.rod("#663c23",[x,0,z],[x-.14*s,2.71*s,z+.05],s*.298,true);
 for(let k=0;k<5;k++){
 const a=k*2.4,tx=x+Math.sin(a)*1.12*s,tz=z+Math.cos(a)*1.12*s;
 p.rod("#805634",[x-.07,1.65*s,z],[tx,s*(3.16+rnd()*.78),tz],.144*s,true);
 p.rod("#61412b",[x,0,z],[x+Math.sin(a)*.575*s,.015,z+Math.cos(a)*.53*s],.116*s,true);
 }
 const colors=snow?["#8fa6ac","#b9cdcf","#ebeee5","#fffeec"]:seed%3===0?["#637a24","#8a9d22","#b8bd32","#e6cb4c"]:["#26634b","#3f8738","#71a936","#acc939"];
 for(let k=0;k<19;k++){
 const a=k*2.4,r=(.6+rnd()*1.36)*(1-k*.028),y=2.79+k*.105+rnd()*.69;
 const X=x+Math.sin(a)*r*s,Z=z+Math.cos(a)*r*s;
 const color=colors[Math.min(3,Math.floor(k/6))];
 p.lump(color,X,y*s,Z,(.82+rnd()*.65)*s,(.7+rnd()*.49)*s,1.12*s,[rnd()*.42,a,.18]);
 for(let h=0;h<4;h++)p.bud(k>10?colors[3]:colors[1],X+s*(rnd()*2-1),(y+rnd()-.42)*s,Z+s*(rnd()*2-1),.43*s,.37*s,.46*s);
 if(fruit&&k<11){
 for(let i=0;i<3;i++)p.lump(i%2?"#ed8024":"#ffa81b",X+(rnd()-.5)*s,(y-.78-rnd()*.36)*s,Z+(rnd()-.5)*s,.145);
 }
 }
}

export function valley(scene:T.Scene,mat:T.Material){
 const horizon=group(scene);
 const landscape=new Paint(),rand=seeded(271);
 const trees:{object:T.Mesh;x:number;z:number}[]=[];
 const signs:T.Group[]=[];
 for(let x=-48;x<181;x+=4){
 for(const s of [-1,1]){
 const z=(28+rand()*17)*s;
 landscape.lump(s===1?"#77a783":"#57997e",x,0,z,11,3+rand()*7.5,9,[0,rand(),.33-rand()*.66]);
 landscape.lump("#517797",x,1,s*(58+rand()*8),16,13+rand()*15,13);
 landscape.bud("#fff9e4",x,13+rand()*12,s*(37+rand()*19),5+rand()*7,1+rand()*3.8,4.8);
 }
 }
 for(const end of [-35,152])for(let i=0;i<14;i++){
 landscape.lump("#579072",end+rand()*8,-.14,rand()*46-23,8,4+rand()*6,7);
 const near=end<0?-14:134;
 const x=near+rand()*5*(end<0?-1:1);
 landscape.lump("#79a346",x,.61,i*1.48-8,2,1.7,2);
 if(i%2)tree(landscape,x,i*1.34-8,.75+rand()*.32,i,false,end>0);
 }
 landscape.box("#90ad4d",57,-.7,-29,211,1,52);
 landscape.box("#9caf45",57,-1.07,32,211,1,30);
 for(const x of [-31,151])landscape.box("#96b44d",x,-.53,1,38,1,17);
 for(let i=0;i<20;i++)landscape.box(i%2?"#cebc42":"#a9b346",60,-.466,18+i*1.488,198,.33,1.32);
 const stream=new T.Mesh(new T.PlaneGeometry(202,11),new T.MeshPhongMaterial({color:"#49afbe",shininess:18,specular:"#aadecc"}));
 stream.rotation.x=-Math.PI/2;stream.position.set(60,-.39,12.81);scene.add(stream);
 for(let i=0;i<570;i++)landscape.box(i%2?"#95dbcd":"#73c9c6",rand()*174-23,-.376,rand()*9.3+8,.19+rand()*1.32,.015,.038+rand()*.089);
 landscape.mesh(horizon,mat,false);
 const areas:T.Group[]=[];
 for(let a=0;a<6;a++){
 const x0=lane*a,p=new Paint(),grass=new Paint(),backdrop=new Paint(),details=new Paint();
 const region=group(scene);areas.push(region);
 const rnd=seeded(453+a*323),snow=a===5;
 const floor=ground(a);region.add(floor);
 const signsAndHomes=group(region);signs.push(signsAndHomes);
 for(let j=0;j<7;j++){
 const x=x0-11+j*3.57;
 for(const side of [-1,1]){
 const z=side*(17.6+rnd()*5), h=1.64+rnd()*2.18;
 backdrop.box("#f1dbb1",x,h/2-.3,z,3.44,h,3.25);
 for(const d of [-1,1]){
 backdrop.box("#435566",x,h+.14,z+d*.88,3.95,.24,2.18,[d*.46,0,0]);
 backdrop.box("#624339",x+.62,h-.86,z+1.633*d,.65,.87,.031);
 backdrop.box("#84624d",x-.74,.81,z+1.633*d,.84,2.23,.038);
 backdrop.box("#a49375",x,.16,z+1.658*d,3.41,.45,.043);
 }
 if(j%2)tree(backdrop,x+1.58,z-side*1.76,.82,j+a*11,false,snow);
 if(side===1){
 backdrop.lump("#6a993e",x,0,17.79,2.15,.65,1.26);
 for(let k=0;k<7;k++)backdrop.bud("#94af46",x+rnd()*2-.9,.33,17.27,.38,.62*rnd()+.17,.45);
 }
 }
 }
 backdrop.mesh(region,mat,false);
 if(a===0){
 home(signsAndHomes,p,-.7,-5.55,9.5,"白马李家");
 home(signsAndHomes,p,-9.17,-6.97,6.38,"");
 table(details,-6,-3.3,"stove");table(details,-7.5,3.6,"food");
 for(const x of [-8.59,-6.42]){details.cyl("#844327",x,.189,3.61,.187,.382);details.cyl("#d18840",x,.392,3.61,.244,.083);}
 // Sun-dried laundry beside the yard.
 for(const x of [4.58,9.75])details.cyl("#846035",x,1.19,-4.97,.055,2.39);
 details.rod("#493d31",[4.58,2.23,-4.97],[9.75,2.23,-4.97],.019);
 for(let i=0;i<5;i++){
 const x=5.11+i*.97;
 details.box(["#f5ca54","#bc5b37","#fdf0cf","#378497","#e4d3a1"][i],x,1.77,-4.97,.772,.94,.047,[0,0,.03]);
 details.box("#fcdfbc",x,1.416,-4.94,.767,.075,.016);
 }
 }else if(a===1){
 home(signsAndHomes,p,x0-7.45,-6.05,7.12,"");
 const chalk=new T.TorusGeometry(.95,.027,5,40);
 details.add(chalk,"#fff4bd",[21.2,.038,3.81],[1,1,1],[Math.PI/2,0,0]);
 for(let i=0;i<7;i++)details.ball(["#bc2c1c","#2479aa","#efbc2d"][i%3],21.18+rnd()*1.2-.6,.08,3.36+rnd(),.075);
 for(let i=0;i<5;i++)details.cyl(i%2?"#ee7352":"#f9e47c",27+rnd()*.94,.046,-1.55+rnd()*.52,.136,.035);
 }else if(a===2){
 for(let i=0;i<4;i++){
 details.box("#805135",39.31+.56*i,.109,-2.27,.518,.202,1.24);
 for(let j=0;j<4;j++)details.lump("#437a30",39.31+.56*i,.22,-2.69+.295*j,.251,.247,.227);
 }
 for(let i=0;i<7;i++)tree(p,37+i*3.43,-7.6-rnd(),.74+rnd()*.34,43+i,true);
 for(let i=0;i<16;i++)details.box("#a26432",54+.07*i,.055,6.98+i*.19,3.46,.17,.174);
 details.rod("#8b562c",[57,.14,5.8],[57.4,1.84,8.54],.039);
 details.rod("#f3eac4",[57.4,1.84,8.54],[57.4,-.32,8.54],.014);
 }else if(a===3){
 for(let i=0;i<9;i++){
 const angle=i*2.4;
 details.lump("#766d60",70+Math.sin(angle)*.816,.153,-1+Math.cos(angle)*.816,.203,.195,.213);
 details.rod("#744025",[70,.571,-1],[70+Math.sin(angle)*.685,.111,-1+Math.cos(angle)*.685],.091);
 }
 const x=77;
 for(let i=0;i<8;i++){
 details.lump("#4d8b33",x+Math.sin(i)*1.2,2.62,-2.55+Math.cos(i)*1.2,.48,.13,1.38,[.28,i,0]);
 details.bud("#ffd14b",x+Math.sin(i)*.35,1.98,-2.55+Math.cos(i)*.35,.155,.34,.109,[.38,i,0]);
 }
 details.cyl("#63832c",x,1.32,-2.55,.24,2.64,"skirt");
 for(const x of [73,81])p.cyl("#f7d68e",x,1.64,-6.7,.12,3.28);
 p.box("#b94532",77,3.33,-7.28,10.76,.4,4.19);
 sign(signsAndHomes,"加 油 站",77,3.31,-5.146,3.8,.494,"#a42b21");
 }else if(a===4){
 home(signsAndHomes,p,88.25,-5.9,6.2,"游戏机厅","arcade");home(signsAndHomes,p,95.2,-5.87,6.22,"恒源祥","shop");home(signsAndHomes,p,103,-6.12,7.8,"赣东商城","shop");
 for(let i=0;i<4;i++)cabinet(p,86.25+i*1.32,-5.13);
 cabinet(details,88,-2.65);table(details,100,-3.05,"coats");table(details,104.25,3.9,"bed");
 }else{
 home(signsAndHomes,p,113.74,-6.05,8.33,"鸭鸭羽绒服","winter");home(signsAndHomes,p,124,-6.16,10,"二二三队学校","school");
 for(let i=0;i<3;i++)details.box("#b78655",111.55+i*.477,.288,-2.91,.444,.546,.654);
 table(details,129.1,4.3,"seat");
 }
 p.mesh(signsAndHomes,mat);
 for(const [x,z] of trunks){
 if(x<x0-12||x>=x0+12)continue;
 const bark=new Paint();tree(bark,x,z,x===8||x===-10.1?1.47:1.05+rnd()*.25,Math.round(x+59),x===46.7,snow);
 trees.push({object:bark.mesh(region,mat),x,z});
 }
 // Grass, river stones, fences and clumps of tiny wildflowers.
 for(let i=0;i<48;i++){
 const x=x0-12+i*.5;
 details.lump(i%3?"#948973":"#b1a183",x,-.196,7.88+rnd()*.31,.45,.27+rnd()*.31,.468);
 if(i%3===0&&a!==2){
 details.cyl("#87532c",x,.428,7.67,.077,.882);
 for(let j=0;j<2;j++)details.rod("#ae7748",[x,.38+j*.338,7.67],[x+1.52,.38+j*.338,7.67],.052);
 }
 if(i%3===0&&a<4){
 const z=-6.43-rnd()*.64;
 details.lump("#46772e",x,.424,z,1.53,.933,1.15);details.lump("#709f2f",x+.503,.917,z+.221,.785,.566,.943);
 }
 }
 for(let i=0;i<790;i++){
 const x=x0+rnd()*24,z=rnd()<.52?-(2.154+rnd()*2.98):3.22+rnd()*4.48;
 if((a>=4&&z<0)||sites.some(s=>Math.abs(s.x-x)<1.45&&Math.abs(s.z-z)<1.68))continue;
 const h=.063+rnd()**2*.308;
 const col=snow?"#bcb994":i%3?"#668c25":"#8aa536";
 grass.bud(col,x,h*.35,z,.044,h*.815,.042,[.24,0,rnd()-.5]);
 if(i%6===0&&!snow){
 grass.bud(i%4?"#f8a832":"#fff5ce",x,h+.031,z,.078,.056,.078);
 grass.bud("#ef8525",x+.062,h+.028,z,.041);
 }
 }
 grass.mesh(region,mat,false);details.mesh(region,mat);
 }
 return {areas,trees,signs,stream};
}
