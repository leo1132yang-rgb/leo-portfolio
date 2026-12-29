import * as THREE from "three";
import { ModelGeometry, surface, type XYZ } from "./modelGeometry";

const tau = Math.PI * 2;
const path = (z: number) => .065 + .05 * Math.sin(z * 14);
const bed = (x: number, z: number) =>
  .051 + .065 * (.21-z) + Math.min(.07, (x-path(z))**2) * (.22-z) + .004*Math.sin(x*35+z*11);

function gravel(x: number, z: number) {
  const edge = Math.abs(x - path(z)) - (.066 + z*.23);
  return new THREE.Color("#dcc495").lerp(new THREE.Color("#40362e"), THREE.MathUtils.smoothstep(edge,-.035,.05));
}

export function aquariumScenery() {
  const parts = new ModelGeometry();
  let seed = 1471;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const sand = surface(34,14,(u,v)=>{
    const x = (u-.5)*.909, z = (.5-v)*.416;
    return [[x,bed(x,z),z],gravel(x,z)];
  });
  parts.add(sand,0xffffff);
  for (const side of [-1,1]) {
    parts.add(surface(34,1,(u,v)=>{
      const x = (u-.5)*.909,z=side*.208;
      return [[x,.024 + (bed(x,z)-.024)*v,z],new THREE.Color("#302b25").lerp(gravel(x,z),v*.5)];
    }),0xffffff);
    parts.add(surface(12,1,(u,v)=>{
      const x=side*.4545,z=(u-.5)*.416;
      return [[x,.024+(bed(x,z)-.024)*v,z],new THREE.Color("#362e25")];
    }),0xffffff);
  }

  const pebble = new THREE.IcosahedronGeometry(1,0);
  for (let i=0;i<60;i++) {
    const x = random()*.85-.425, z = random()*.31-.12;
    const r = (.003+random()**2*.018)*(Math.abs(x-path(z))<.09?.48:1);
    parts.add(pebble,gravel(x,z).multiplyScalar(.4+random()),[x,bed(x,z),z],[r,r*.62,r*.83],[random(),random(),random()]);
  }

  // Inclined, layered outcrops. Warp each cross-section along shared faults
  // so the small stones read as fragments of the two main formations.
  const rocks = [
    [-.256,-.064,.123,.25,.096],[-.353,.026,.075,.135,.067],[-.135,.038,.103,.142,.074],
    [-.267,.096,.078,.091,.055],[-.046,.067,.046,.058,.045],[-.173,.122,.054,.049,.044],
    [.319,-.077,.091,.177,.085],[.226,.002,.069,.124,.074],[.361,.056,.062,.068,.059],
    [.184,.087,.05,.055,.045],
  ];
  rocks.forEach(([x,z,w,h,d],i)=>{
    const slope=x<0?.26:-.38;
    const stone=surface(13,8,(u,t)=>{
      const a=tau*u, y=t*h;
      const ripple=Math.cos(a*5+i+.8*t)+.58*Math.sin(3*a+7*t);
      const section=(1+.17*ripple+.085*Math.cos(23*t+a*2))*(1-.55*t**2)*(t===1?.04:1);
      const moss = Math.min(1,Math.max(0,t*3-1.76+.48*ripple));
      const color=new THREE.Color("#576165").lerp(new THREE.Color("#739635"),moss);
      color.multiplyScalar((.34+.83*t)*(.87+.19*ripple+.15*Math.cos(23*t+a*2)));
      return [[Math.cos(a)*w*section+slope*y,y+.014*Math.sin(3*a+i)*section, -Math.sin(a)*d*section],color];
    });
    parts.add(stone,0xffffff,[x,bed(x,z)-.024,z]);
  });

  // Tapered, irregular root silhouettes. The last third of the tank depth
  // in front of the roots is reserved for the swimming paths.
  function root(points: XYZ[], radius: number) {
    const spline = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const segments=points.length*3, frames=spline.computeFrenetFrames(segments,false);
    parts.add(surface(7,segments,(u,t)=>{
      const a=tau*u,index=Math.round(t*segments);
      const r=radius*(.045+(1-t)**1.32)*(1+.18*Math.cos(3*a+t*6));
      const point=spline.getPointAt(t).addScaledVector(frames.normals[index],r*Math.cos(a)).addScaledVector(frames.binormals[index],r*Math.sin(a));
      return [point.toArray(),new THREE.Color("#77402a").multiplyScalar(.72+.45*Math.sin(3*a+t*6)+t*.65)];
    }),0xffffff);
  }
  root([[-.35,.074,-.038],[-.22,.18,-.006],[-.176,.257,-.046],[-.111,.281,-.057],[-.067,.347,-.099],[.033,.39,-.138]],.046);
  root([[-.217,.191,-.019],[-.205,.298,-.058],[-.27,.347,-.083],[-.292,.398,-.113]],.019);
  root([[-.175,.238,-.029],[-.178,.206,.044],[-.23,.14,.075],[-.212,.1,.111],[-.185,.067,.152]],.026);
  root([[-.201,.208,-.02],[-.155,.212,.026],[-.036,.235,.02],[.055,.284,-.04],[.144,.289,-.074]],.024);
  root([[-.091,.222,.023],[-.028,.273,-.004],[-.007,.324,-.027]],.009);
  root([[-.113,.28,-.055],[-.134,.354,-.052],[-.171,.383,-.009]],.012);
  root([[-.219,.173,.008],[-.234,.149,.093],[-.17,.079,.14],[-.139,.053,.148]],.017);

  function rosette(x: number,z: number,height: number,width: number,count: number,bright: boolean) {
    const base=bed(x,z)-.006;
    for(let i=0;i<count;i++) {
      const a=i*2.4+random()*.45, h=height*(.48+.52*random()), lean=h*(.15+random()*.54);
      const tint=new THREE.Color((bright?["#b9df4d","#82bc34","#62ba54"]:["#27986c","#66b649","#2c8050"])[i%3]);
      parts.add(surface(2,5,(u,t)=>{
        const span=(u-.5)*width*(.1+Math.sin(Math.PI*t)**.68);
        const bend=lean*t*t+.012*Math.sin(6*t+a)*t;
        const px=x+Math.cos(a)*bend-Math.sin(a+t)*span;
        const pz=z+Math.sin(a)*bend*.56+Math.cos(a+t)*span;
        return [[THREE.MathUtils.clamp(px,-.441,.441),base+h*t-Math.abs(span)*.55,THREE.MathUtils.clamp(pz,-.194,.193)],
          tint.clone().multiplyScalar((.14+.97*t)*(u===.5?1.13:.65))];
      }),0xffffff);
    }
  }
  for (let i=0;i<12;i++) {
    const x=-.413+i*.075;
    rosette(x,-.159,.13+Math.abs(x)*.57,.018,7,i%4===1);
  }
  for (const [x,z,h] of [[-.39,.055,.19],[-.32,.105,.089],[-.204,.085,.098],[-.073,.1,.07],
    [-.09,-.014,.149],[.18,-.06,.135],[.31,.057,.114],[.403,.03,.188],[.35,.12,.09]]) {
    rosette(x,z,h,.039,9,true);
  }
  for(let i=0;i<19;i++){
    const x=random()*.86-.43;
    if(Math.abs(x-path(.15))>.103)rosette(x,.12+random()*.055,.025+random()*.03,.015,5,true);
  }
  return parts.build();
}
