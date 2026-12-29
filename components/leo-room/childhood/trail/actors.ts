import * as T from 'three';
import type {Villager} from './route';
import {Paint,group,contact,pinwheel} from './paint';

const ink="#242130", shoe="#332b30", rice="#fff1cb", tan="#f3ab77", hair="#231e27";
export function human(parent:T.Object3D,id:Exclude<Villager,"black">,mat:T.Material,shade:T.Material){
 const leo=id==="leo",dad=id==="dad", elder=id==="grandpa"||id==="grandma",boy=leo||id==="friend",girl=id==="girl";
 const child=boy||girl, leg=child?.43:.68,body=child?.44:.61, skin=elder?"#df9360":tan;
 const root=group(parent),torso=group(root,0,leg), head=group(torso,0,body+.255,.018);
 const top=leo?rice:dad?"#8595ad":id==="friend"?"#e05a37":girl?"#ffe284":id==="grandma"?"#b25d67":"#3f6193";
 const pants=leo?"#38588e":dad?"#414a61":girl?"#bc5337":"#454356";
 const wool=elder?"#b0a999":hair;
 const limbs:T.Group[]=[],arms:T.Group[]=[];
 const p=new Paint(),h=new Paint();
 const shadow=contact(root,shade,1,.59);
 p.cyl(pants,0,.016,0,.187,.138);
 p.cyl(dad?"#334972":top,0,body*.52,0,.205,body*.93,"skirt");
 p.ball(top,0,body*.79,0,.216,.13,.159);
 p.cyl(skin,0,body+.025,0,.094,.14);
 p.cyl(leo?"#e9683a":rice,0,body,0,.11,.033);
 if(dad){
 p.cyl("#364e76",0,.32,0,.195,.5,"skirt");
 p.cyl(ink,0,.095,0,.2,.06);
 p.box("#f4c283",0,.094,.202,.076,.042,.014);
 for(const s of [-1,1]){
 p.ball(top,s*.148,.295,.08,.104,.35,.121,[.04,0,-s*.046]);
 p.box("#a9b8cb",s*.109,.455,.19,.061,.27,.038,[0,0,-s*.265]);
 }
 }else if(!child){
 for(let i=0;i<4;i++)p.ball("#ead199",0,.18+i*.087,.19-i*.007,.013);
 }else if(leo){
 // Canvas school bag, leather fasteners and rolled side pocket.
 p.box("#1c3556",0,.24,-.227,.399,.397,.225);
 p.ball("#385987",0,.41,-.23,.202,.105,.12);
 p.box("#3d6393",0,.16,-.353,.308,.154,.074);
 p.box("#668bb2",0,.349,-.341,.36,.125,.057);
 p.box("#ffe0a9",0,.353,-.38,.103,.052,.013);
 p.box("#bf562d",0,.358,-.389,.067,.01,.007);
 for(const s of [-1,1]){
 p.box("#bb6130",s*.116,.27,-.391,.035,.11,.015);
 p.box("#ffd38a",s*.116,.243,-.404,.047,.036,.014);
 p.rod("#33517c",[s*.142,.475,-.22],[s*.154,.437,.116],.037);
 p.rod("#33517c",[s*.154,.437,.116],[s*.15,.132,.151],.03);
 }
 p.cyl("#eca344",.204,.203,-.247,.049,.2);
 p.cyl("#f6e1b4",.204,.322,-.247,.042,.04);
 p.rod("#c0843a",[-.17,.27,-.233],[-.494,.973,-.246],.013);
 }
 p.mesh(torso,mat);
 const mill=leo?pinwheel(torso,mat,-.486,.966,-.25,.158):null;
 if(mill)mill.rotation.y=Math.PI;
 // Rounded cheeks, a sculpted fringe, brows and tiny catchlights.
 const r=child?.304:.26;
 h.ball(skin,0,0,0,r,.301,r*.91);
 h.ball(skin,0,-.106,.052,r*.88,.19,r*.76);
 h.ball(skin,0,-.09,r*.91,.035,.029,.039);
 h.ball("#863c33",0,-.159,r*.80,.044,.009,.014);
 h.ball(wool,0,.129,-.042,r*1.07,.243,r);
 h.ball(wool,0,.005,-.105,r*.99,.259,r*.72);
 if(leo||id==="friend"){
 for(let i=0;i<10;i++){
 const a=i*Math.PI/5;
 h.lump(hair,Math.sin(a)*r*.8,.177+.021*Math.cos(i*11),Math.cos(a)*r*.82,.139,.16,.105,[.15,a,.36]);
 }
 h.lump("#322532",-.045,.334,-.04,.158,.064,.114,[.09,0,-.29]);
 h.lump(hair,.084,.356,-.015,.123,.051,.052,[0,.2,.48]);
 }else{
 h.ball(wool,-.043,.219,.153,r*.91,.111,.121,[.044,0,.163]);
 if(girl||id==="grandma")h.ball(wool,0,.17,-.27,.162);
 }
 for(const s of [-1,1]){
 h.ball(skin,s*r,-.066,0,.052,.068,.042);
 h.ball(wool,s*r*.92,.062,.063,.049,.113,.066);
 h.ball(ink,s*.113,-.041,r*.85,.028,.045,.026);
 h.ball("#fffbf1",s*.113+.006,-.027,r*.85+.023,.009);
 h.ball(wool,s*.118,.035,r*.844,.052,.012,.017,[0,0,s*.06]);
 h.ball("#ef855e",s*.166,-.098,r*.731,.031,.013,.012,[0,s*.65,0]);
 if(girl){h.ball("#b53225",s*.218,-.105,-.15,.067);h.ball(hair,s*.233,-.191,-.135,.08,.112,.092);}
 if(id==="grandpa"){
 h.add(new T.TorusGeometry(.081,.009,5,14),shoe,[s*.111,-.041,.26]);
 h.rod(shoe,[-.037,-.026,.26],[.037,-.026,.26],.008);
 }
 const limb=group(root,s*.106,leg);
 const l=new Paint();
 l.cyl(pants,0,child?-.084:-.28,0,child?.094:.105,child?.217:.583);
 if(child){l.cyl(tan,0,-.239,0,.065,.137);l.cyl(rice,0,-.318,0,.063,.102);}
 l.ball(shoe,0,-leg+.067,.04,.089,.068,.139);l.box(child?"#ffe2a6":ink,0,-leg+.028,.041,.163,.046,.238);
 if(leo)l.box("#d2754b",0,-leg+.124,.064,.112,.012,.058);
 l.mesh(limb,mat);limbs.push(limb);
 const a=new Paint(),arm=group(torso,s*.215,body*.83,0);
 const length=child?.326:.479;
 a.rod(top,[0,.01,0],[s*.041,-length*.61,0],child?.079:.087);
 a.ball(top,0,0,0,.083);
 a.rod(child?skin:top,[s*.04,-length*.54,0],[dad?-s*.108:s*.052,-length,dad?-.22:.043],child?.049:.069);
 a.ball(skin,dad?-s*.16:s*.05,-length,dad?-.232:.05,.064,.076,.065);
 a.mesh(arm,mat);arms.push(arm);
 }
 h.mesh(head,mat);
 if(!child){head.scale.setScalar(.96);root.scale.setScalar(dad?1.09:1);}
 return {root,animate(t:number,stride=0,phase=0,lift=0,wave=false){
 shadow.scale.setScalar(1-lift*.29);
 const step=Math.sin(phase)*stride;
 limbs[0].rotation.x=.69*step+lift*.59;limbs[1].rotation.x=-.69*step-lift*.6;
 arms[0].rotation.x=-.56*step;arms[1].rotation.x=.56*step;
 arms[0].rotation.z=wave?-2.3-.18*Math.sin(t*11):-.12-lift*.82;arms[1].rotation.z=.12+lift*.82;
 torso.position.y=leg+.012*Math.sin(t*3)+.032*Math.abs(step)+lift;
 limbs.forEach(l=>l.position.y=leg+lift);
 head.rotation.y=Math.sin(t*1.54)*.102;
 head.rotation.x=.034*Math.sin(t*3.1)+stride*.06;
 torso.rotation.x=.105*stride;
 if(mill)mill.rotation.z=t*1.4+phase*.72;
 }};
}

export function puppy(parent:T.Object3D,mat:T.Material,shade:T.Material){
 const root=group(parent),body=group(root,0,.32),tail=group(body,0,.06,-.29);
 const p=new Paint(),w=new Paint(),feet:T.Group[]=[];
 contact(root,shade,.92,1.33);
 p.ball(ink,0,0,0,.179,.192,.365);
 p.ball("#443437",0,.028,.261,.158,.19,.143);
 p.ball("#281e26",0,.209,.296,.227,.199,.206);
 p.ball("#5d433b",0,.152,.457,.13,.082,.113);
 p.ball("#100f17",0,.19,.542,.057,.042,.041);
 p.ball("#f78b81",0,.108,.522,.043,.061,.04);
 p.cyl("#da4634",0,.088,.27,.186,.06);
 p.ball("#ffbd23",0,.045,.463,.039);
 for(const s of [-1,1]){
 p.ball("#151320",s*.184,.244,.29,.084,.146,.093,[.1,0,s*.47]);
 p.ball("#15121b",.095*s,.233,.458,.032);
 p.ball("#fff6da",.095*s+.006,.24,.486,.012);
 for(const a of [-1,1]){
 const f=group(body,s*.104,-.072,a*.188),paw=new Paint();
 paw.cyl(ink,0,-.108,0,.059,.192);
 paw.ball("#594337",0,-.193,.019,.066,.053,.081);paw.mesh(f,mat);feet.push(f);
 }}
 p.mesh(body,mat);w.rod(ink,[0,0,0],[0,.17,-.145],.049);w.rod(ink,[0,.17,-.145],[0,.28,-.082],.046);w.ball("#66514a",0,.28,-.082,.05);w.mesh(tail,mat);
 return {root,animate(t:number,moving:number){
 tail.rotation.z=.83*Math.sin(t*10);
 body.position.y=.32+Math.abs(.025*Math.sin(t*14)*moving);
 feet.forEach((f,i)=>f.rotation.x=(i===1||i===2?1:-1)*moving*Math.sin(t*14)*.61);
 }};
}
