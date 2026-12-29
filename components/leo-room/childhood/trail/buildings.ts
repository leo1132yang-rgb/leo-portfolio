import * as T from "three";
import {Paint,seeded} from "./paint";

const wood="#854528",red="#d1341c",tile="#364459",oak="#502d1f",sand="#dda66b";
export function sign(root:T.Object3D,label:string,x:number,y:number,z:number,w:number,h:number,color:string,text="#ffe3a0"){
 const c=document.createElement("canvas");c.height=160;c.width=Math.floor(160*w/h);
 const g=c.getContext("2d")!;
 g.fillStyle=color;g.fillRect(0,0,c.width,160);g.strokeStyle=text;g.lineWidth=3;g.strokeRect(6,6,c.width-12,148);
 g.fillStyle=text;g.textAlign="center";g.textBaseline="middle";
 g.font='bold 97px "STKaiti","KaiTi","Songti SC",serif';g.fillText(label,c.width/2,83,c.width-35);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
 m.position.set(x,y,z);root.add(m);return m;
}
export function lantern(p:Paint,x:number,h:number,z:number){
 p.cyl(oak,x,h+.48,z,.022,.68);
 p.ball("#d7361e",x,h,z,.257,.324,.257);
 p.cyl("#f65121",x,h,z,.259,.18);
 for(const d of [-1,1])p.cyl("#fea932",x,h+d*.302,z,.12,.067);
 p.cyl("#ffb228",x,h-.468,z,.033,.271);
 p.cyl(red,x,h-.62,z,.055,.18);
}

function roof(p:Paint,x:number,y:number,z:number,w:number,snow:boolean){
 p.box(oak,x,y,z,w+.7,.16,5.65);
 for(const s of [-1,1]){
 const pitch=s*.396;
 p.box(tile,x,y+.6,z+s*1.46,w+.95,.225,3.34,[pitch,0,0]);
 for(let i=-w/2-.46;i<=w/2+.51;i+=.21){
 p.cyl(snow?"#fff4e7":i%1>.6?"#495263":"#353f51",x+i,y+.725,z+s*1.46,.114,3.31,"round",[pitch+Math.PI/2,0,0]);
 }
 p.box(snow?"#e6edf2":"#5b6171",x,y+.073,z+s*2.984,w+.99,.142,.14);
 }
 p.cyl("#515567",x,y+1.342,z,.123,w+1.1,"round",[0,0,Math.PI/2]);
 for(const s of [-1,1]){
 const X=x+s*(w/2+.26);
 p.box("#fae4bf",X,y+.12,z,.26,.52,5.72);
 p.box("#ead7b8",X,y+.57,z,.26,.86,4.28);
 p.box("#fff1d4",X,y+.95,z,.26,1.01,2.32);
 for(const d of [-1,1])p.box(tile,X,y+.83,z+d*1.52,.35,.16,3.48,[d*.449,0,0]);
 p.box(tile,X,y+1.54,z,.37,.2,1.44);
 }
}
export function home(root:T.Group,p:Paint,x:number,z:number,w:number,name:string,style:"house"|"shop"|"school"|"arcade"|"winter"="house"){
 const store=style!=="house", upper=style==="school"||style==="winter";
 const h=upper?6.6:3.5;
 const random=seeded((x+15)*1231);
 const ivory=store?"#e4bf88":"#ffecd1";
 p.box(ivory,x,h/2,z-2.2,w,h,4.4);
 p.box("#77746b",x,.294,z-2.14,w+.046,.588,4.55);
 for(let i=0;i<48;i++){
 const xx=(random()-.5)*w, yy=.16+Math.floor(random()*4)*.149;
 p.box(i%3?"#958777":"#746f67",x+xx,yy,z+.14,.2+random()*.28,.132,.026);
 }
 roof(p,x,h,z-2.15,w,upper);
 function windowGrid(X:number,Y:number){
 p.box(oak,X,Y,z+.035,1.74,1.71,.14);
 p.box(upper?"#82a5ae":"#49352f",X,Y,z+.123,1.57,1.54,.057);
 p.box(upper?"#f7dbaf":"#cb7430",X,Y-.51,z+.158,1.55,.42,.01);
 for(let i=-2;i<=2;i++)p.box(wood,X+i*.269,Y,z+.171,.048,1.56,.057);
 for(const d of [-1,1])p.box(wood,X,Y+d*.274,z+.178,1.59,.048,.061);
 p.box("#554238",X,Y-.928,z+.125,1.96,.113,.38);
 }
 if(upper)for(let i=-1;i<=1;i++)windowGrid(x+i*w*.32,5);
 p.box(oak,x,3.02,z+.092,w,.237,.21);
 p.box("#4a332a",x,1.38,z+.187,store?w-.63:2.32,2.75,.17);
 for(const d of [-1,1]){
 const X=x+d*(w/2-.24);
 p.cyl(wood,X,1.65,z+.426,.107,3.6);
 p.cyl("#827872",X,.22,z+.426,.162,.44);
 lantern(p,x+d*(store?w*.41:1.51),2.44,z+.87);
 if(!store){
 windowGrid(x+d*w*.335,1.87);
 p.box(wood,x+d*.514,1.3,z+.3,.979,2.462,.092);
 for(const j of [-1,1])p.box("#683525",x+d*.514,1.336+j*.608,z+.352,.794,.99,.032);
 p.box(red,x+d*1.147,1.48,z+.306,.19,2.44,.065);
 for(let j=0;j<7;j++)p.box("#ea993b",x+d*1.147,2.454-j*.308,z+.343,.098,.088,.011,[0,0,.73]);
 p.cyl("#c48b31",x+d*.147,1.28,z+.399,.057,.12);
 }
 }
 if(!store){
 p.box(red,x,1.78,z+.389,.53,.53,.037,[0,0,.785]);
 sign(root,"福",x,1.78,z+.416,.459,.459,"#c82416");
 p.box("#beaca0",x,.108,z+.428,2.72,.214,.955);
 p.box("#92877b",x,.256,z+.307,2.53,.119,.646);
 if(name)sign(root,name,x+2.58,2.936,z+.21,1.16,.445,"#287484","#fdf9de");
 // Peppers drying on the beam.
 for(let i=0;i<4;i++)for(let j=0;j<6;j++)p.bud(i%2?"#e6441f":"#ba2616",x-w*.226+.06*Math.sin(j*2)+i*.122,2.94-j*.141,z+.47,.063,.154,.057,[.15,.15,.33]);
 }else{
 const trim=style==="school"?"#236969":style==="arcade"?"#25586b":"#b53825";
 sign(root,name,x,3.31,z+.265,w-.37,.762,trim);
 p.box(trim,x,2.822,z+.628,w+.22,.129,1.486,[.169,0,0]);
 for(let i=0;i<w*2;i++)p.box(i%2?"#ffe8b4":trim,x-w/2+.244+i*.5,2.613,z+1.349,.49,.27,.065);
 for(let i=0;i<9;i++)p.box(i%2?"#744431":"#996441",x-w*.439+i*w*.108,.18,z+.297,.102,.323,.112);
 if(style==="shop"||style==="winter"){
 for(const d of [-1,1]){
 const X=x+d*w*.31;
 p.box("#95582e",X,1.349,z+.35,w*.269,2.527,.315);
 for(let i=0;i<6;i++)for(let j=0;j<2;j++)
 p.box(["#dfa56a","#ce5c43","#39827e","#e4d2ac","#627395"][(i+j)%5],X+(j-.5)*w*.118,.467+i*.343,z+.491,w*.109,.29,.332);
 }
 }else if(style==="school"){
 for(const d of [-1,1])windowGrid(x+d*w*.292,1.52);
 p.cyl("#c2c0ab",x+3.5,4.32,z+1.33,.046,8.64);
 p.box("#e33323",x+4.12,8.1,z+1.33,1.26,.84,.046);
 p.bud("#ffdc52",x+3.752,8.302,z+1.373,.121,.123,.025);
 }
 }
}
export function cabinet(p:Paint,x:number,z:number){
 p.box("#1e2e43",x,.886,z,.93,1.742,.775);
 for(const s of [-1,1])p.box("#a53929",x+s*.473,.927,z,.105,1.858,.851);
 p.box("#eed04a",x,1.67,z+.377,.844,.134,.069);
 p.box("#234458",x,1.24,z+.401,.792,.624,.115);
 p.box("#23608d",x,1.232,z+.464,.689,.514,.052);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)p.box(["#d34628","#ffcf35","#54dabb"][j],x-.236+i*.121,1.405-.077*j,z+.5,.095,.041,.01);
 p.box("#fff0be",x,.807,z+.498,.86,.126,.4);
 p.cyl(wood,x-.235,.942,z+.57,.029,.158);
 p.ball("#ed3e2c",x-.235,1.04,z+.57,.081);
 for(let i=0;i<3;i++)p.cyl(i?"#ec5831":"#1f79bc",x+.067+i*.103,.892,z+.602,.043,.061);
}
export function table(p:Paint,x:number,z:number,kind:"food"|"coats"|"bed"|"stove"|"seat"){
 const bed=kind==="bed"||kind==="seat",w=bed?2.5:1.78,y=bed?.41:.77;
 for(const d of [-1,1])for(const b of [-1,1])p.box(wood,x+d*(w/2-.184),y/2,z+b*.348,.122,y,.12);
 for(let i=0;i<7;i++)p.box(i%2?"#ad6233":"#c97b3b",x,y,z-.429+i*.143,w,.126,.138);
 if(kind==="bed")p.ball("#f9c787",x-.898,y+.17,z,.297,.116,.36);
 if(kind==="food"){
 for(let i=0;i<4;i++){
 const X=x+(i-1.5)*.36;
 p.cyl("#faf0d4",X,y+.152,z,.15,.142,"skirt",[Math.PI,0,0]);
 p.ball(i%2?sand:"#e9efe3",X,y+.233,z,.144,.059,.145);
 }
 }else if(kind==="coats"){
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)p.box(["#a63427","#406986","#ffe59f"][(i+j)%3],x+(i-1)*.54,y+.124+j*.138,z,.504,.133,.643);
 }else if(kind==="stove"){
 p.box("#9b7157",x,.379,z,1.755,.758,.946);
 p.box(oak,x,.335,z+.484,.588,.438,.048);
 for(let i=0;i<4;i++)p.bud(i%2?"#ffcd44":"#e85123",x-.18+.124*i,.272,z+.521,.082,.173,.06);
 p.ball("#373b3d",x-.247,.885,z,.405,.234,.405);
 p.cyl("#deb36b",x-.247,1.062,z,.402,.124);
 p.cyl(wood,x-.247,1.144,z,.08,.079);
 p.cyl("#e37438",x+.482,.99,z,.191,.308,"skirt");
 }
}
