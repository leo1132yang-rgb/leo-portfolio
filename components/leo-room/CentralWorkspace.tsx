"use client";

import { RoundedBox as DreiRoundedBox, useGLTF } from "@react-three/drei";
import { useEffect, useMemo, useRef, type ComponentProps, type RefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CENTRAL_WORKSPACE, DESK_OBJECT_DIMENSIONS, DESK_PROP_SCALE } from "@/data/leoRoomWorkspace";
import { RoomFurnitureAsset } from './RoomFurnitureAsset';
import { StudioDisplay } from "./StudioDisplay";
import { DeskAquascape } from "./DeskAquascape";
import { SculptedDeskPlant } from "./SculptedDeskPlant";
import { LampPullChain } from "./LampPullChain";
import { ChairMotion } from "./RoomLifeFurniture";
import { DeskInteractiveItem } from "./DeskInteractiveItem";
import { DetailedFujiCamera, DeskCables, DeskContactShadows, Keycaps, StudioMouse, WatchFace } from "./DeskDetails";
import { RuntianReferenceModel, PropContact } from "./DeskPersonalProps";


// Thin devices need a bevel smaller than their thinnest dimension. Larger
// radii create inverted extrusion walls in Drei's RoundedBox geometry.
function RoundedBox({ args = [1, 1, 1], radius = .025, smoothness = 3, bevelSegments: _bevel, steps: _steps, creaseAngle: _crease, children, ...props }: ComponentProps<typeof DreiRoundedBox>) {
  const [w=1,h=1,d=1]=args;
  const geometry=useMemo(()=>new RoundedBoxGeometry(w,h,d,smoothness>=5?3:2,Math.min(radius,Math.min(w,h,d)*.45)),[w,h,d,radius,smoothness]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  return <mesh {...props} geometry={geometry}>{children}</mesh>;
}

type InteractiveMeta = {
  interactiveId: string;
  title: string;
  description: string;
};

const META = {
  desk: { interactiveId: "office-desk", title: "中央工作台", description: "Leo 的创作、运营与系统工作中心。" },
  chair: { interactiveId: "office-chair", title: "工作椅", description: "一张陪伴长时间创作的焦糖棕皮椅。" },
  monitor: { interactiveId: "central-monitor", title: "Central Console", description: "连接 Projects、Profile、Digital Lab 与个人世界的中央入口。" },
  lamp: { interactiveId: "desk-lamp", title: "台灯", description: "让夜晚工作台保持温暖的一小束光。" },
  phone: { interactiveId: "phone", title: "手机", description: "日常沟通、记录与现场协作工具。" },
  notebook: { interactiveId: "notebook", title: "Notebook", description: "快速写下想法、结构与待办。" },
  watch: { interactiveId: "watch", title: "手表", description: "关于时间、节奏与现场。" },
  coffee: { interactiveId: "coffee", title: "咖啡", description: "工作台上的短暂停顿。" },
  runtian: { interactiveId: "runtian-water", title: "润田矿泉水", description: "一瓶带着江西家乡记忆的水。" },
  camera: { interactiveId: "fuji-xt5", title: "FUJIFILM X-T5", description: "观察画面、人物与现场的摄影工具。" },
  keyboard: { interactiveId: "keyboard", title: "键盘", description: "内容、设计与系统工作最常用的输入工具。" },
  mouse: { interactiveId: "mouse", title: "鼠标", description: "让视觉与系统里的细节准确落位。" },
  plantLeft: { interactiveId: "plant-left", title: "桌面绿植", description: "工作台左侧的一点自然气息。" },
  plantRight: { interactiveId: "plant-right", title: "桌面绿植", description: "冷蓝屏幕旁的一点绿色。" },
  pc: { interactiveId: "desktop-pc", title: "Desktop PC", description: "承担设计、剪辑和数字工作的桌面主机。" },
} satisfies Record<string, InteractiveMeta>;

const DESKTOP_PC_BASE_SIZE = {
  width: .62,
  height: 1.22,
  depth: .66,
} as const;

const RUNTIAN_BOTTLE_MODEL = "/room/models/runtian-500ml-water-bottle.glb";

/**
 * The tower sits in the visible right-hand bay below the main desktop.
 * Its transform is derived from the slab underside, the right leg and the
 * under-desk rail, so desk scaling cannot leave it embedded in old coordinates.
 */
const DESKTOP_PC_TRANSFORM = (() => {
  const { desk } = CENTRAL_WORKSPACE;
  const deskBaseY = .14;
  const desktopUndersideY = deskBaseY + desk.height - desk.topThickness / 2;
  const topClearance = .105;
  const sideClearance = .11;
  const railClearance = .045;
  const scale = (desktopUndersideY - topClearance) / DESKTOP_PC_BASE_SIZE.height;
  const scaledWidth = DESKTOP_PC_BASE_SIZE.width * scale;
  const scaledHeight = DESKTOP_PC_BASE_SIZE.height * scale;
  const rightLegInnerEdge = desk.width / 2 - .18 - .14 / 2;
  const railFrontEdge = -desk.depth * .38 + .04;
  const scaledDepth = DESKTOP_PC_BASE_SIZE.depth * scale;

  return {
    position: [
      rightLegInnerEdge - sideClearance - scaledWidth / 2,
      scaledHeight / 2 + .048,
      Math.max(desk.depth * .08, railFrontEdge + railClearance + scaledDepth / 2),
    ] as [number, number, number],
    rotation: [0, 0, 0] as [number, number, number],
    scale,
  };
})();

function OfficeDesk() {
  // Hits bubble to the existing deskTapHandlers; the GLB adds no interaction layer.
  // The model ends at y=.14. Add levelling feet down to the rug surface.
  return <group userData={META.desk}>
    <RoomFurnitureAsset url="/room/models/leo-desk.glb"/>
    <mesh position={[-1.873, .094, .05]} receiveShadow castShadow>
      <boxGeometry args={[.8, .094, .97]} /><meshStandardMaterial color="#211c1a" roughness={.8} />
    </mesh>
    {[-1.27, -.48, .48].map(z => <mesh key={z} position={[2.225, .095, z]} castShadow>
      <cylinderGeometry args={[.051, .06, .096, 20]} /><meshStandardMaterial color="#1d1e1c" roughness={.58} metalness={.38} />
    </mesh>)}
  </group>;
}

function OfficeChair() {
  const { chair } = CENTRAL_WORKSPACE;
  const [x, , z] = chair.position;
  const w = chair.width;
  const meta = META.chair;
  return (
    <group position={[x, 0, z]} rotation={[0, -.15, 0]} userData={meta}>
      <RoundedBox args={[w * .77, .16, .72]} radius={.13} smoothness={6} position={[0, chair.seatY, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#583526" roughness={.69} metalness={0} />
      </RoundedBox>
      <RoundedBox args={[w * .73, .65, .15]} radius={.15} smoothness={6} position={[0, chair.seatY + .4, .3]} rotation={[-.08, 0, 0]} castShadow>
        <meshStandardMaterial color="#65402e" roughness={.66} />
      </RoundedBox>
      <RoundedBox args={[w * .57, .115, .085]} radius={.065} smoothness={5} position={[0, chair.seatY + .69, .25]} castShadow>
        <meshStandardMaterial color="#4a291e" roughness={.5} />
      </RoundedBox>
      {[-.23, 0, .23].map(x => <RoundedBox key={x} args={[.006, .42, .006]} radius={.004} position={[x * w, chair.seatY + .38, .378]}><meshStandardMaterial color="#794029" roughness={.78} /></RoundedBox>)}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (w * .39 + .049), chair.seatY + .15, -.02]}>
          <mesh position={[0, .06, .04]} castShadow><boxGeometry args={[.065, .38, .07]} /><meshStandardMaterial color="#17191b" roughness={.38} metalness={.62} /></mesh>
          <mesh position={[-side * .074, -.117, .04]}><boxGeometry args={[.21, .051, .105]} /><meshStandardMaterial color="#17191b" roughness={.44} metalness={.62} /></mesh>
          <RoundedBox args={[.16, .09, .55]} radius={.055} smoothness={4} position={[0, .26, -.1]} castShadow>
            <meshStandardMaterial color="#2a211e" roughness={.54} />
          </RoundedBox>
        </group>
      ))}
      <mesh position={[0, chair.seatY - .25, .03]} castShadow><cylinderGeometry args={[.065, .075, .48, 16]} /><meshStandardMaterial color="#111315" roughness={.3} metalness={.75} /></mesh>
      <group position={[0, .19, .03]}>
        {[0, 1, 2, 3, 4].map((index) => (
          <group key={index} rotation={[0, index * Math.PI * .4, 0]}>
            <RoundedBox args={[.066, .055, .43]} radius={.035} smoothness={4} position={[0, 0, -.19]} castShadow>
              <meshStandardMaterial color="#121416" roughness={.34} metalness={.7} />
            </RoundedBox>
            <mesh position={[0, -.038, -.382]}><cylinderGeometry args={[.026, .026, .08, 12]} /><meshStandardMaterial color="#474542" metalness={.67} /></mesh>
            <mesh position={[0, -.082, -.389]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[.06, .06, .064, 24]} /><meshStandardMaterial color="#121416" roughness={.56} /></mesh>
            <mesh position={[0, -.082, -.389]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.026, .026, .067, 16]} /><meshStandardMaterial color="#625c50" metalness={.6} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

function CentralMonitor() {
  const { monitor: m, desk } = CENTRAL_WORKSPACE;
  const y = .14 + desk.height + desk.topThickness / 2;
  const face = m.depth / 2;
  return (
    <DeskInteractiveItem position={[0, 0, m.z]} meta={META.monitor}>
      <group position={[0, m.centerY, 0]} rotation={[-.042, 0, 0]}>
        <RoundedBox args={[m.width + .018, m.height + .022, m.depth]} radius={.011} position={[0, -.002, 0]} castShadow>
          <meshStandardMaterial color="#626b6d" roughness={.34} metalness={.8} />
        </RoundedBox>
        <RoundedBox args={[m.width + .015, m.height + .019, .004]} radius={.002} position={[0,-.002,face-.001]}>
          <meshStandardMaterial color="#0d1114" roughness={.4} metalness={.16}/>
        </RoundedBox>
        <StudioDisplay />
        <RoundedBox args={[.38, .19, .029]} radius={.01} position={[0, -.024, -.025]} castShadow>
          <meshStandardMaterial color="#2c3235" roughness={.5} metalness={.4}/>
        </RoundedBox>
        <mesh position={[0,-.054,-.046]} rotation={[0,0,Math.PI/2]}>
          <cylinderGeometry args={[.022,.022,.093,24]}/><meshStandardMaterial color="#93938e" metalness={.77} roughness={.29}/>
        </mesh>
        <mesh position={[.299, -m.height/2-.006, face+.0013]}><circleGeometry args={[.0013,12]}/><meshBasicMaterial color="#beffdd" toneMapped={false}/></mesh>
        <mesh position={[0,-m.height/2-.006,face+.0013]}><planeGeometry args={[.023,.0014]}/><meshBasicMaterial color="#adb2ae"/></mesh>
      </group>
      {/* Two separated supports carry the riser above the cable channel. */}
      {[-1,1].map(side => <group key={side} position={[side*.221,y,0]}>
        <RoundedBox position={[0,.021,0]} args={[.022,.042,.143]} radius={.004} castShadow>
          <meshStandardMaterial color="#24292a" roughness={.45} metalness={.65}/>
        </RoundedBox>
        <mesh position={[0,.007,.072]}><boxGeometry args={[.019,.002,.001]}/><meshStandardMaterial color="#cfac72" metalness={.65}/></mesh>
      </group>)}
      <RoundedBox position={[0,y+.051,0]} args={[.54,.018,.166]} radius={.005} receiveShadow castShadow>
        <meshStandardMaterial color="#74402a" roughness={.51}/>
      </RoundedBox>
      <RoundedBox position={[0,y+.066,-.015]} args={[.244,.012,.128]} radius={.005} castShadow receiveShadow>
        <meshStandardMaterial color="#555b5c" roughness={.37} metalness={.72}/>
      </RoundedBox>
      <RoundedBox position={[0,y+.156,-.057]} args={[.066,.17,.021]} radius={.006} castShadow>
        <meshStandardMaterial color="#666d6c" roughness={.38} metalness={.78}/>
      </RoundedBox>
      <RoundedBox position={[-.055,y+.017,.014]} args={[.181,.034,.11]} radius={.007} castShadow>
        <meshStandardMaterial color="#303635" roughness={.42} metalness={.64}/>
      </RoundedBox>
      {[-.109,-.084,-.059].map(x => <mesh key={x} position={[x,y+.017,.0695]}>
        <boxGeometry args={[.014,.004,.001]}/><meshBasicMaterial color="#0e1113"/>
      </mesh>)}
      <mesh position={[.014,y+.017,.07]}><circleGeometry args={[.0014,10]}/><meshBasicMaterial color="#8ae3d6"/></mesh>
      <rectAreaLight userData={{roomNightIntensity:2.1}} position={[0,m.centerY,face+.025]} rotation={[0,Math.PI,0]} color="#9abfe2" intensity={.85} width={m.width * 2} height={m.height * 2} />
    </DeskInteractiveItem>
  );
}

function DeskLamp({ surfaceY }: { surfaceY: number }) {
  const meta = META.lamp;
  const shade=useMemo(()=>new THREE.LatheGeometry([[.335,.915],[.34,.93],[.325,.955],[.26,1.035],[.15,1.12],[.045,1.145],[.035,1.13],[.135,1.1],[.245,1.014],[.313,.938],[.321,.92]].map(([r,y])=>new THREE.Vector2(r,y)),32),[]);
  useEffect(()=>()=>shade.dispose(),[shade]);
  return (
    <DeskInteractiveItem position={[.73, surfaceY, -.25]} scale={.4} meta={meta}>
      <LampPullChain />
      <mesh position={[0,.012,0]}><cylinderGeometry args={[.244,.244,.024,32]}/><meshStandardMaterial color="#232520" roughness={.95}/></mesh>
      <mesh position={[0, .049, 0]} castShadow><cylinderGeometry args={[.236, .25, .05, 32]} /><meshStandardMaterial color="#36392e" roughness={.46} metalness={.4} /></mesh>
      <mesh position={[0,.077,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.225,.006,6,32]}/><meshStandardMaterial color="#9e8152" roughness={.43} metalness={.73}/></mesh>
      <mesh position={[0, .59, 0]} castShadow><cylinderGeometry args={[.023, .028, 1.03, 16]} /><meshStandardMaterial color="#9a825c" roughness={.42} metalness={.78} /></mesh>
      <mesh geometry={shade} castShadow><meshPhysicalMaterial color="#363d32" roughness={.42} metalness={.28} clearcoat={.2} clearcoatRoughness={.4} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,.922,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.329,.007,8,32]}/><meshStandardMaterial color="#b09b71" roughness={.4} metalness={.7}/></mesh>
      <mesh position={[0, .95, 0]} scale={[1,.55,1]}><sphereGeometry args={[.095, 18, 12]} /><meshStandardMaterial color="#ffe1ac" emissive="#ffd099" emissiveIntensity={1.8} /></mesh>
      <pointLight position={[0, .84, .02]} color="#ffcd89" intensity={.85} distance={2.7} decay={2} />
    </DeskInteractiveItem>
  );
}

function DeskPlant({ position, scale = 1, meta }: { position: [number, number, number]; scale?: number; meta: InteractiveMeta }) {
  return (
    <DeskInteractiveItem position={position} scale={scale} meta={meta}>
      <SculptedDeskPlant soft={meta.interactiveId === "plant-right"} />
    </DeskInteractiveItem>
  );
}

function KeyboardAndMouse({ surfaceY }: { surfaceY: number }) {
  const { keyboard, mouse } = DESK_OBJECT_DIMENSIONS;
  return (
    <>
      <DeskInteractiveItem position={[-.05, surfaceY + keyboard.height / 2 + .008, .35]} meta={META.keyboard}>
        <RoundedBox args={[keyboard.width, keyboard.height, keyboard.depth]} radius={.009} smoothness={4} castShadow>
          <meshStandardMaterial color="#293032" roughness={.46} metalness={.45} />
        </RoundedBox>
        <RoundedBox args={[keyboard.width-.016, .004, keyboard.depth-.009]} radius={.0018} position={[0,.012,0]}>
          <meshStandardMaterial color="#101416" roughness={.84}/>
        </RoundedBox>
        <Keycaps />
      </DeskInteractiveItem>
      <DeskInteractiveItem position={[.28, surfaceY + mouse.height / 2 + .008, .36]} rotation={[0, -.08, 0]} meta={META.mouse}>
        <StudioMouse />
      </DeskInteractiveItem>
    </>
  );
}

function Phone({ surfaceY }: { surfaceY: number }) {
  const phone = DESK_OBJECT_DIMENSIONS.phone;
  return <DeskInteractiveItem position={[-.69, surfaceY, .40]} rotation={[0, .12, 0]} meta={META.phone}>
    <RoundedBox args={[.084, .008, .072]} radius={.003} position={[0, .004, -.02]} castShadow receiveShadow><meshStandardMaterial color="#272a2c" roughness={.38} metalness={.75} /></RoundedBox>
    <RoundedBox args={[.045, .082, .005]} radius={.002} position={[0, .047, -.024]} rotation={[-.22, 0, 0]} castShadow><meshStandardMaterial color="#383c3f" roughness={.4} metalness={.72} /></RoundedBox>
    <group position={[0, .088, -.005]} rotation={[-.22, 0, 0]}>
      <RoundedBox args={[phone.width, phone.height, phone.depth]} radius={.004} smoothness={4} castShadow><meshStandardMaterial color="#15181b" roughness={.3} metalness={.35} /></RoundedBox>
      <mesh position={[0, 0, phone.depth / 2 + .0004]}><planeGeometry args={[phone.width * .91, phone.height * .94]} /><meshPhysicalMaterial color="#101a21" roughness={.16} metalness={.12} clearcoat={.65} /></mesh>
      <mesh position={[0, .064, .005]}><boxGeometry args={[.018, .002, .001]} /><meshStandardMaterial color="#08090a" roughness={.4} /></mesh>
    </group>
    <RoundedBox args={[.066, .006, .018]} radius={.002} position={[0, .010, .012]} castShadow><meshStandardMaterial color="#272a2c" roughness={.5} metalness={.6} /></RoundedBox>
  </DeskInteractiveItem>;
}

function NotebookAndWatch({ surfaceY }: { surfaceY: number }) {
  const { notebook, watch } = DESK_OBJECT_DIMENSIONS;
  const dialRadius = watch.dialDiameter / 2;
  return (
    <>
      <DeskInteractiveItem position={[-.49, surfaceY + notebook.height / 2 + .0001, .36]} rotation={[0, -.13, 0]} meta={META.notebook}>
        <RoundedBox args={[notebook.width - .003, notebook.height * .8, notebook.depth - .003]} radius={.003} smoothness={3} castShadow><meshStandardMaterial color="#d3cbb7" roughness={.93} /></RoundedBox>
        <mesh position={[.01, notebook.height / 2 + .0035, .006]} rotation={[-Math.PI / 2, 0, -.12]} castShadow><cylinderGeometry args={[.0035, .0035, .145, 10]} /><meshStandardMaterial color="#0f1113" roughness={.35} metalness={.5} /></mesh>
        <mesh position={[.002, 0, .003]}><boxGeometry args={[notebook.width - .008, notebook.height * .55, notebook.depth - .004]} /><meshStandardMaterial color="#c8bfa7" roughness={.93} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[0, side * notebook.height * .45, 0]}><boxGeometry args={[notebook.width, .002, notebook.depth]} /><meshStandardMaterial color="#302921" roughness={.78} /></mesh>)}
      </DeskInteractiveItem>
      <DeskInteractiveItem position={[.64, surfaceY + .0036, .35]} rotation={[-Math.PI / 2, 0, -.1]} meta={META.watch}>
        <mesh castShadow><torusGeometry args={[dialRadius * .78, dialRadius * .18, 10, 24]} /><meshStandardMaterial color="#131619" roughness={.3} metalness={.68} /></mesh>
        <mesh position={[0, 0, .001]}><circleGeometry args={[dialRadius * .7, 24]} /><meshStandardMaterial color="#27313b" roughness={.18} metalness={.45} /></mesh>
        {[-1, 1].map((side) => <mesh key={side} position={[0, side * .053, 0]}><boxGeometry args={[.018, .073, .005]} /><meshStandardMaterial color="#2b2725" roughness={.72} /></mesh>)}
        <WatchFace radius={dialRadius * .66} />
      </DeskInteractiveItem>
    </>
  );
}

export function RuntianBottle({ surfaceY }: { surfaceY: number }) {
  const bottle = DESK_OBJECT_DIMENSIONS.runtianBottle;
  return <DeskInteractiveItem position={[.47, surfaceY, .035]} rotation={[0, .22, 0]} meta={META.runtian}>
    <RuntianReferenceModel url={RUNTIAN_BOTTLE_MODEL} height={bottle.height} diameter={bottle.diameter} />
    <PropContact radius={bottle.diameter * .36} opacity={.13} />
  </DeskInteractiveItem>;
}

useGLTF.preload(RUNTIAN_BOTTLE_MODEL);

export function FujiXT5({ surfaceY }: { surfaceY: number }) {
  return (
    <DeskInteractiveItem position={[.97, surfaceY, .16]} rotation={[0, -.3, 0]} meta={META.camera}>
      <DetailedFujiCamera />
    </DeskInteractiveItem>
  );
}

export function DesktopPC({ groupRef }: { groupRef?: RefObject<THREE.Group | null> }) {
  const { position, rotation, scale } = DESKTOP_PC_TRANSFORM;
  return (
    <DeskInteractiveItem groupRef={groupRef} position={position} rotation={rotation} scale={scale} meta={META.pc}>
      <RoundedBox args={[DESKTOP_PC_BASE_SIZE.width, DESKTOP_PC_BASE_SIZE.height, DESKTOP_PC_BASE_SIZE.depth]} radius={.065} smoothness={5} castShadow receiveShadow>
        <meshPhysicalMaterial color="#0b0f14" roughness={.28} metalness={.45} transparent opacity={.93} />
      </RoundedBox>
      <mesh position={[0, .18, .337]}><torusGeometry args={[.17, .018, 12, 40]} /><meshStandardMaterial color="#5b5b52" roughness={.5} metalness={.65} /></mesh>
      <mesh position={[0, -.37, .338]}><boxGeometry args={[.2, .035, .01]} /><meshStandardMaterial color="#393c39" roughness={.65} /></mesh>
      <mesh position={[.19, .49, .34]}><circleGeometry args={[.01, 12]} /><meshBasicMaterial color="#e6c394" toneMapped={false} /></mesh>
      <mesh position={[-.315, 0, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[.5, 1.02]} /><meshPhysicalMaterial color="#222a30" roughness={.21} metalness={.1} transparent opacity={.6} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[0, .615, -.22 + i * .035]}><boxGeometry args={[.38, .003, .011]} /><meshStandardMaterial color="#050607" roughness={.72} /></mesh>)}
    </DeskInteractiveItem>
  );
}

function DeskPad({ surfaceY }: { surfaceY: number }) {
  const mat = DESK_OBJECT_DIMENSIONS.deskMat;
  const grain = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 448;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#2a3333";
    c.fillRect(0, 0, 1024, 448);
    // Short, irregular fibres in the felt and a blind-stitched hem.
    let seed = 9;
    const next = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 50000; i++) {
      c.fillStyle = next() < .5 ? "#deead717" : "#00000033";
      c.fillRect(next() * 1024, next() * 448, next() * 3, 1);
    }
    c.setLineDash([4, 4]);
    c.strokeStyle = "#b9b59b99";
    c.strokeRect(7, 7, 1010, 434);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }, []);
  useEffect(() => () => grain.dispose(), [grain]);
  return <group position={[-.04,surfaceY+mat.height+.00012,.35]}>
    <mesh rotation={[-Math.PI/2,0,0]} receiveShadow>
      <planeGeometry args={[mat.width-.007,mat.depth-.007]}/>
      <meshStandardMaterial map={grain} roughness={.96}/>
    </mesh>
    <group position={[-.01,.0001,0]} scale={[3.35,1,1.2]}><PropContact radius={.075} opacity={.72}/></group>
    <group position={[.32,.0001,.01]} scale={[.64,1,1]}><PropContact radius={.053} opacity={.78}/></group>
    <RoundedBox position={[-.01,.006,.111]} args={[.438,.012,.054]} radius={.0055} castShadow receiveShadow>
      <meshStandardMaterial color="#62402f" roughness={.63}/>
    </RoundedBox>
  </group>;
}

export function DeskAccessories() {
  const { desk } = CENTRAL_WORKSPACE;
  const mat = DESK_OBJECT_DIMENSIONS.deskMat;
  const surfaceY = .14 + desk.height + desk.topThickness / 2;
  return (
    <group>
      <RoundedBox args={[mat.width, mat.height, mat.depth]} radius={.018} smoothness={5} position={[-.04, surfaceY + mat.height / 2, .35]} receiveShadow castShadow>
        <meshStandardMaterial color="#242d2f" roughness={.99} />
      </RoundedBox>
      <DeskPad surfaceY={surfaceY} />
      <KeyboardAndMouse surfaceY={surfaceY} />
      <DeskLamp surfaceY={surfaceY} />
      <DeskPlant position={[-1.06, surfaceY + .06075, -.12]} scale={.45} meta={META.plantLeft} />
      <Phone surfaceY={surfaceY} />
      <NotebookAndWatch surfaceY={surfaceY} />
      <RuntianBottle surfaceY={surfaceY} />
      <DeskPlant position={[1.11, surfaceY + .06075, -.49]} scale={.45} meta={META.plantRight} />
      <FujiXT5 surfaceY={surfaceY} />
      <DeskCables surfaceY={surfaceY} />
    </group>
  );
}

export function CentralWorkspace() {
  const surfaceY = .14 + CENTRAL_WORKSPACE.desk.height + CENTRAL_WORKSPACE.desk.topThickness / 2;
  const deskBoundsRef = useRef<THREE.Group>(null);
  const pcBoundsRef = useRef<THREE.Group>(null);

  return (
    <group position={CENTRAL_WORKSPACE.position}>
      <group ref={deskBoundsRef}><OfficeDesk /></group>
      <DeskContactShadows surfaceY={surfaceY} />
      <ChairMotion><OfficeChair /></ChairMotion>
      {/* Scale about the supporting surface, so every prop stays grounded.
          Move the enlarged arrangement back to keep the mat inside the edge. */}
      <group scale={DESK_PROP_SCALE} position={[0, surfaceY * (1 - DESK_PROP_SCALE), -.35]}>
        <CentralMonitor />
        <DeskAccessories />
      </group>
      <DeskAquascape surfaceY={surfaceY} />
      <DesktopPC groupRef={pcBoundsRef} />
    </group>
  );
}
