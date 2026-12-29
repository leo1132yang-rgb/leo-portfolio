"use client";
import {useEffect,useRef,useState,type PointerEvent} from "react";
import {Icon,Pinwheel} from "../SummerIcons";
import {chapters,numbered,type Moment} from "../journey";
import {fresh,saveKey,restore,nearby,sites,regionAt,visits,stamps,suggestion,lane,type Site} from "./route";
import {Motion} from "./motion";
import {setup} from "./scene";
import type {Tone} from "../summerPlay";
import v from "./village.module.css";

type Props={
  sound:(tone:Tone)=>void;active:boolean;play:(m:Moment)=>void;keep:(m:Moment)=>void;
  album:()=>void;close:()=>void;enabled:boolean;toggle:()=>void;
  reward?:number;acknowledge:()=>void;
};
type Overlay="map"|"settings"|"celebrate"|null;

export default function Village(props:Props){
 const canvas=useRef<HTMLCanvasElement>(null),pins=useRef<(HTMLButtonElement|null)[]>([]);
 const [warning,warn]=useState(false);
 const [p]=useState(()=>{try{return restore(localStorage.getItem(saveKey));}catch{return fresh();}});
 const [motion]=useState(()=>new Motion(p,{sound:props.sound,arrive:s=>{setDialog(s);reply(false);props.sound("turn")},pickup:()=>announce("捡到纸飞机 · 顺风跑起来！"),fetched:()=>announce("小黑叼回了树枝！")}));
 const [hud,publish]=useState(""),[message,setMessage]=useState("");
 const [ready,setReady]=useState(false),[failed,fail]=useState(false);
 const [panel,show]=useState<Overlay>(null),[dialog,setDialog]=useState<Site>(),[answered,reply]=useState(false);
 const [area,select]=useState(0),[rules,help]=useState(!p.seen.length&&!p.planes.length);
 const notice=useRef<ReturnType<typeof setTimeout>|null>(null);
 const region=regionAt(p.x),close=motion.near,goal=motion.goal??suggestion(p);
 const view=useRef<ReturnType<typeof setup>|null>(null);
 const interact=useRef(()=>{});
 const down=useRef<{id:number;x:number;y:number;delta:number}|null>(null);
 const stick=useRef<number|null>(null);
 const frozen=!props.active||!!panel;
 const latest=useRef({dialog,frozen});
 latest.current={dialog,frozen};
 const persist=()=>{try{localStorage.setItem(saveKey,JSON.stringify(p))}catch{warn(true)}};
 function announce(text:string){
 if(notice.current)clearTimeout(notice.current);
 setMessage(text);notice.current=setTimeout(()=>setMessage(""),3050);
 }
 function complete(site:Site){
 if(p.seen.includes(site.index))return;
 p.seen.push(site.index);persist();
 if(site.index===3){motion.dog={x:site.x,z:site.z};}
 const got=visits(p,site.moment.chapter)===2;
 if(got&&stamps(p)===6)show("celebrate");
 else announce(got?"点亮风车 · "+chapters[site.moment.chapter].label+"   "+stamps(p)+" / 6":"收下回忆 · "+site.moment.name);
 props.sound(got?"win":"hit");
 }
 useEffect(()=>{
 if(props.reward!==undefined){complete(sites[props.reward]);props.acknowledge();}
 },[props.active,props.reward]);
 function leave(){
 if(dialog){setDialog(undefined);return;}
 if(panel){show(null);return;}
 show("settings");
 }
 interact.current=()=>{
 if(!ready||panel||!props.active)return;
 if(dialog){
 if(dialog.moment.mode!=="story"){
 persist();setDialog(undefined);props.play(dialog.moment);
 }else if(!answered){reply(true);props.sound("turn");}
 else{setDialog(undefined);complete(dialog);props.keep(dialog.moment);}
 }else{
 const spot=motion.near;
 if(spot)motion.talk(spot);
 else if(motion.steps.length)motion.stop();
 else if(goal)motion.visit(goal);
 else motion.jump();
 }
 };

 useEffect(()=>{
 if(frozen||dialog){motion.stop();down.current=null;stick.current=null;}
 },[frozen,dialog]);
 useEffect(()=>{
 const node=canvas.current;if(!node)return;
 let last=0,raf=0,saved=0,hudKey="";
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 function draw(now:number){
 const dt=last?Math.min((now-last)*.001,.06):.016;
 last=now;
 const status=latest.current;
 if(!status.frozen&&!document.hidden&&view.current){
 if(!status.dialog)motion.update(dt);
 else motion.time+=dt;
 view.current.frame(dt,status.dialog);
 const key=[regionAt(p.x),motion.near?.index,motion.goal?.index,p.seen.length,p.planes.length,!!motion.steps.length,!!motion.boost,!!motion.fetchRun,p.z>4.2&&Math.cos(p.yaw)<-.45].join("-");
 if(key!==hudKey){publish(key);hudKey=key;}
 if(now-saved>1800){persist();saved=now;}
 }
 raf=requestAnimationFrame(draw);
 }
 function initialize(){
 try{
 view.current=setup(node!,motion,pins.current as HTMLElement[],reduced);draw(performance.now());setReady(true);
 }catch(error){console.error("Village renderer",error);fail(true);}
 }
 function blur(){motion.stop();last=0;persist();}
 function lost(e:Event){e.preventDefault();cancelAnimationFrame(raf);blur();fail(true);}
 function wheel(e:WheelEvent){e.preventDefault();view.current?.zoom(e.deltaY);}
 node.addEventListener("wheel",wheel,{passive:false});node.addEventListener("webglcontextlost",lost);
 window.addEventListener("blur",blur);window.addEventListener("pagehide",blur);
 document.addEventListener("visibilitychange",blur);
 raf=requestAnimationFrame(initialize);
 return ()=>{
 cancelAnimationFrame(raf);if(notice.current)clearTimeout(notice.current);
 node.removeEventListener("wheel",wheel);node.removeEventListener("webglcontextlost",lost);
 window.removeEventListener("blur",blur);window.removeEventListener("pagehide",blur);document.removeEventListener("visibilitychange",blur);
 persist();view.current?.dispose();view.current=null;
 };
 },[motion,p]);
 useEffect(()=>{
 if(!props.active)return;
 function key(e:KeyboardEvent){
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 const press=e.type==="keydown";
 if(e.code==="Escape"){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&press)leave();return;}
 if(!ready||panel)return;
 if(e.code==="KeyF"&&!dialog){if(press&&!e.repeat)motion.throwStick();return;}
 if(e.code==="KeyM"&&!dialog){if(press&&!e.repeat){select(regionAt(p.x));show("map");}return;}
 if(["KeyE","Enter","Space"].includes(e.code)){
 if(e.code!=="KeyE"&&e.target instanceof HTMLButtonElement)return;
 e.preventDefault();
 if(press&&!e.repeat){if(e.code==="Space"&&!dialog)motion.jump();else interact.current();}
 return;
 }
 if(dialog||!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","KeyA","KeyD","KeyS","KeyW","KeyQ","KeyR"].includes(e.code))return;
 e.preventDefault();
 if(press){motion.keys.add(e.code);help(false);}else motion.keys.delete(e.code);
 }
 window.addEventListener("keydown",key,true);window.addEventListener("keyup",key,true);
 return ()=>{window.removeEventListener("keydown",key,true);window.removeEventListener("keyup",key,true);};
 },[props.active,ready,panel,dialog]);
 function startLook(e:PointerEvent<HTMLCanvasElement>){
 if(e.button!==0||dialog||panel)return;
 e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);
 down.current={x:e.clientX,y:e.clientY,id:e.pointerId,delta:0};
 }
 function drag(e:PointerEvent<HTMLCanvasElement>){
 const d=down.current;if(!d||e.pointerId!==d.id)return;
 const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;d.delta+=Math.hypot(dx,dy);
 if(d.delta>5)view.current?.rotate(dx,dy);
 }
 function moveStick(e:PointerEvent<HTMLDivElement>){
 if(stick.current!==e.pointerId)return;
 const b=e.currentTarget.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2;
 const max=b.width*.33,s=Math.max(max,Math.hypot(x,z));
 motion.stick={x:x/s,z:z/s};
 e.currentTarget.style.setProperty("--sx",x/s*max+"px");e.currentTarget.style.setProperty("--sy",z/s*max+"px");
 }
 function resetStick(e:PointerEvent<HTMLDivElement>){
 stick.current=null;motion.stick={x:0,z:0};e.currentTarget.style.removeProperty("--sx");e.currentTarget.style.removeProperty("--sy");
 }
 function travel(){
 motion.stop();motion.fetchRun=undefined;p.x=area*lane;p.z=4.6;
 motion.dog={x:p.x+.83,z:p.z+.69};
 motion.look=Math.PI;view.current?.center();persist();show(null);props.sound("turn");
 }
 function visit(s:Site){
 show(null);help(false);canvas.current?.focus({preventScroll:true});
 motion.visit(s);
 }
 const heading=chapters[region];
 return <main className={v.world} hidden={!props.active} inert={!props.active} data-trail={ready?"ready":"loading"} data-region={region} data-status={hud}>
 <canvas tabIndex={0} ref={canvas} className={v.field} aria-label="白马李家，点地面行走，拖动环顾，方向键移动，空格跳跃，E 互动，M 打开地图"
 onPointerDown={startLook} onPointerMove={drag} onPointerCancel={()=>{down.current=null}}
 onPointerUp={e=>{if(down.current?.id!==e.pointerId)return;if(down.current.delta<7)view.current?.tap(e.clientX,e.clientY);down.current=null;}}
 />
 <div className={v.hud} inert={!!dialog||!!panel||!ready} hidden={!!dialog||!!panel||!ready}>
 {sites.map(s=><button key={s.index} className={v.marker} data-place={s.moment.id} data-seen={p.seen.includes(s.index)} data-focus={s===goal||s===close} aria-label={"走到"+s.label}
 ref={el=>{pins.current[s.index]=el;}} onClick={()=>visit(s)}>
 <i>{p.seen.includes(s.index)?<Icon name="check"/>:s.moment.mode==="story"?"✦":<Icon name="game"/>}</i><span>{s.label}</span>
 </button>)}
 <div className={v.left}>
 <button className={v.location} onClick={()=>{select(region);show("map")}} aria-label="村庄地图">
 <Pinwheel/><span><strong>{heading.label}</strong><small>风车 {stamps(p)} / 6　·　纸飞机 {p.planes.length} / 18</small></span><Icon name="map"/>
 </button>
 {goal&&<button className={v.guide} onClick={()=>{if(motion.goal)motion.stop();else visit(goal)}}>
 <span>{motion.goal?"停下脚步":(goal.x<p.x?"← ":"")+"去找"+goal.label+(goal.x>=p.x?" →":"")}</span>
 <small>{motion.goal?"正在带路":numbered(visits(p,region))+" / 04"}</small>
 </button>}
 </div>
 <div className={v.controls}>
 <button onClick={()=>view.current?.center()} aria-label="摆正视角"><Icon name="replay"/></button>
 <button onClick={props.toggle} aria-label={props.enabled?"关闭声音":"打开声音"}><Icon name={props.enabled?"sound":"mute"}/></button>
 <button onClick={()=>show("settings")} aria-label="暂停"><Icon name="pause"/></button>
 </div>
 <div className={v.stick} onPointerDown={e=>{stick.current=e.pointerId;help(false);e.currentTarget.setPointerCapture(e.pointerId);moveStick(e);}} onPointerMove={moveStick} onLostPointerCapture={resetStick}><i/></div>
 <div className={v.bottom}>
 {motion.following&&<button className={v.throw} aria-label="扔树枝" onClick={()=>{motion.throwStick();canvas.current?.focus({preventScroll:true})}} disabled={!!motion.fetchRun}><kbd>F</kbd>{motion.fetchRun?"快去捡！":"扔树枝"}</button>}
 <button className={v.jump} onClick={()=>{motion.jump();canvas.current?.focus({preventScroll:true})}}><kbd>空格</kbd>跳跃</button>
 <button className={v.action} onClick={()=>{canvas.current?.focus({preventScroll:true});interact.current();}}><kbd>E</kbd>{close?"互动 · "+close.label:motion.steps.length?"停下":goal?"去找"+goal.label:"跳一下"}</button>
 </div>
 <div className={v.keys}><kbd>W A S D</kbd> 移动　拖动环顾　点地面行走</div>
 {message?<div role="status" className={v.toast}><Pinwheel/>{message}</div>:p.z>4.2&&Math.cos(p.yaw)<-.45?<span className={v.toast}>点河面，打个水漂</span>:rules&&<button className={v.help} onClick={()=>help(false)}>点人物走过去，拖动画面环顾四周 <b>×</b></button>}
 {warning&&<span className={v.warning}>当前浏览器无法保存探索进度</span>}
 </div>
 {dialog&&<section className={v.conversation} role="dialog" aria-label={dialog.label}>
 <img src={dialog.moment.art} alt={dialog.moment.name}/>
 <div><b>{answered?dialog.moment.name:dialog.label}</b>
 <p aria-live="polite">{answered?dialog.reply:dialog.line}</p>
 <footer>
 <button onClick={()=>setDialog(undefined)}>{answered?"再看看":"先去别处"}</button>
 <button className={v.primary} onClick={()=>interact.current()}>{answered?"继续逛":dialog.action}<Icon name="next"/></button>
 </footer></div>
 </section>}
 {(!ready||failed||panel)&&<div className={v.veil}>
 {failed?<div className={v.menu}><h2>暂时无法显示村庄</h2><button onClick={props.album}>去童年地图玩小游戏</button><button onClick={props.close}>返回首页</button></div>:
 !ready?<div className={v.loading}><Pinwheel/>沿着小路，走回白马李家…</div>:
 panel==="settings"?<section className={v.menu} role="dialog" aria-label="暂停菜单">
 <Pinwheel/><h2>歇一会儿</h2>
 <button className={v.primary} onClick={leave}>继续逛 <Icon name="next"/></button>
 <button onClick={()=>{select(region);show("map")}}>村庄地图</button>
 <button onClick={props.album}>童年地图与小游戏</button>
 <button onClick={props.close}>回到首页</button>
 <small>点地面行走，拖动画面环顾。靠近后点「互动」。<br/>方向键或 WASD 移动，空格跳跃，E 互动。</small>
 </section>:panel==="celebrate"?<section className={v.menu} role="dialog" aria-label="旅程纪念">
 <Pinwheel/><h2>风又吹回来了</h2>
 <img src={stopsEnd} alt="夕阳下的村子"/>
 <div>你点亮了全部六枚风车。</div>
 <small>{p.seen.length} 段回忆　·　{p.planes.length} 架纸飞机</small>
 <button className={v.primary} onClick={leave}>留下来走走</button>
 <button onClick={props.album}>翻看记忆</button>
 </section>:<section className={v.map} role="dialog" aria-label="村庄地图">
 <header><h2>村庄地图</h2><button aria-label="关闭地图" onClick={leave}><Icon name="close"/></button></header>
 <p>每处体验两段记忆，点亮一枚风车。可以随时去任何地方。</p>
 <div className={v.areas}>
 {chapters.map((ch,i)=><button key={ch.label} aria-pressed={i===area} onClick={()=>select(i)}>
 <img alt="" src={sites[i*4].moment.art}/><span>{ch.label}</span>
 <small>{visits(p,i)>=2?"✦ ":""}{visits(p,i)} / 4</small>
 </button>)}
 </div>
 <div className={v.targets}>
 {sites.slice(area*4,area*4+4).map(s=><button key={s.index} onClick={()=>visit(s)} aria-label={"带路到"+s.label}>
 {p.seen.includes(s.index)?<Icon name="check"/>:s.moment.mode==="story"?<Icon name="walk"/>:<Icon name="game"/>}
 <b>{s.label}</b>{s.index===3&&motion.following?"扔树枝":"带路"} <Icon name="next"/></button>)}
 </div>
 <footer><button onClick={props.album}><Icon name="book"/>记忆册</button><button className={v.primary} onClick={travel}>直接去{chapters[area].label}<Icon name="next"/></button></footer>
 </section>}
 </div>}
 </main>
}
const stopsEnd=sites[23].moment.art;
