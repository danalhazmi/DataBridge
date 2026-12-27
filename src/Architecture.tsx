import {useEffect,useRef,useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Focus,RotateCcw,Rotate3D,Maximize2} from 'lucide-react';
import type {Run} from './types';
import {softwareScene} from './SoftwareScene';

const DESCRIPTIONS = [
 ['Source systems','Incoming orders and reference catalogues','Source'],
 ['Validation','Required, type, duplicate and reference checks','Quality gate'],
 ['Transformation','Normalize fields and enrich with customer and product attributes','Processing'],
 ['Destination','Integrated orders and quarantined exceptions','SQL / Export']
];
export function Architecture({hero=false,prominent=false,run,sourceCount=3,busy=false}:{hero?:boolean;prominent?:boolean;run?:Run;sourceCount?:number;busy?:boolean}){
 const host=useRef<HTMLDivElement>(null), view=useRef<HTMLDivElement>(null), reset=useRef<()=>void>(()=>{}), orbit=useRef<()=>void>(()=>{}), focus=useRef<(i:number)=>void>(()=>{}); 
 const [active,setActive]=useState(1),[failed,setFailed]=useState(false),[rotating,setRotating]=useState(false);
 const dynamic=useRef({run,busy,sourceCount});dynamic.current={run,busy,sourceCount};
 useEffect(()=>{
   const el=host.current;if(!el)return;let renderer:T.WebGLRenderer;
   try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'})}catch{const fallback=softwareScene(el,hero,()=>dynamic.current,setActive);reset.current=()=>{fallback.reset();setRotating(false)};orbit.current=()=>setRotating(fallback.orbit());focus.current=fallback.focus;return()=>fallback.dispose()}
   renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.26;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
   el.appendChild(renderer.domElement);const scene=new T.Scene();scene.background=null;
   const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,0.04);scene.environment=env.texture;room.dispose();
   const camera=new T.PerspectiveCamera(hero?34:36,1,.1,120);
   const initial=new T.Vector3(13,10.4,16.8);camera.position.copy(initial);
   const ctl=new OrbitControls(camera,renderer.domElement);ctl.target.set(0,0.7,0);ctl.enableDamping=true;ctl.enablePan=!hero;ctl.enableZoom=!hero;ctl.minDistance=7;ctl.maxDistance=32;ctl.maxPolarAngle=Math.PI/2.05;ctl.minPolarAngle=.18;ctl.autoRotate=false;ctl.autoRotateSpeed=.38;ctl.update();
   scene.add(new T.HemisphereLight(0xbddaff,0x172434,2.0));const key=new T.DirectionalLight(0xf3f7ff,4.5);key.position.set(-7,12,8);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:40});key.shadow.normalBias=.025;scene.add(key);
   const edge=new T.DirectionalLight(0x78aaff,2.8);edge.position.set(8,5,-6);scene.add(edge);
   const mat=(color:number,metalness=.65,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness});
   const dark=mat(0x152c43,.65,.35),silver=mat(0x8baccb,.85,.26),base=mat(0x223950,.72,.38),black=mat(0x101c2b,.4,.55),white=mat(0xb6d2e8,.7,.3);
   const blue=new T.MeshStandardMaterial({color:0x5597fb,emissive:0x2466d7,emissiveIntensity:1.25,roughness:.25,metalness:.4});
   const teal=new T.MeshStandardMaterial({color:0x8de4df,emissive:0x2da8a5,emissiveIntensity:.9,roughness:.3});
   const warm=new T.MeshStandardMaterial({color:0xf5b867,emissive:0xb47223,emissiveIntensity:.7});
   const materials=[dark,silver,base,black,white,blue,teal,warm];
   const box=(parent:T.Object3D,w:number,h:number,d:number,x:number,y:number,z:number,m:T.Material,r=.035)=>{
     const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2,h/2,d/2)),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
   };
   const top=new T.Group();scene.add(top);
   box(top,12.0,.22,7.15,0,-.16,0,base,.09);
   box(top,11.8,.085,6.95,0,0,0,silver,.045);
   box(top,11.65,.085,6.8,0,.065,0,dark,.045);
   const grid=new T.GridHelper(11.3,23,0x4e769d,0x2b455f);grid.position.set(0,.113,0);(grid.material as T.Material).transparent=true;(grid.material as T.Material).opacity=.29;grid.scale.z=.57;top.add(grid);
   const floor=new T.Mesh(new T.PlaneGeometry(90,90),new T.ShadowMaterial({opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=-.29;floor.receiveShadow=true;scene.add(floor);
   const groups:T.Group[]=[]; const centers=[[-4.20,0],[-1.58,0],[1.28,0],[4.11,0]];
   const rack=(g:T.Group,x:number,z:number,rows:number,led:T.Material)=>{
     const h=.36*rows+.12;
     box(g,.93,h,1.28,x,h/2+.33,z,dark,.045);box(g,.99,.08,1.34,x,h+.35,z,silver,.032);
     box(g,.94,.08,1.29,x,.36,z,black,.025);
     for(let i=0;i<rows;i++){let y=.54+i*.36;box(g,.83,.28,1.2,x,y,z+.045,black,.018);box(g,.71,.035,.024,x,y-.075,z+.69,silver,.005);
       for(let p=0;p<4;p++)box(g,.095,.085,.025,x-.25+p*.13,y+.021,z+.659,silver,.005);
       box(g,.053,.046,.036,x+.34,y+.02,z+.68,led,.006);
       for(let p=0;p<6;p++)box(g,.06,.022,.30,x-.3+p*.12,y,z-.51,base,.004);
     }
     for(let i=0;i<7;i++)box(g,.064,.022,1.0,x-.35+i*.11,h+.401,z,black,.004);
   };
   centers.forEach(([x,z],i)=>{
     const g=new T.Group();g.position.set(x,0,z);g.userData.index=i;top.add(g);groups.push(g);
     box(g,2.13,.12,4.20,0,.18,0,base,.08);box(g,2.05,.055,4.10,0,.27,0,black,.04);
     box(g,1.70,.035,.08,0,.32,1.96,i===1?teal:blue,.008);
     // realistic machined metal mounting plates and screw heads
     for(const a of [-.86,.86])for(const b of [-1.82,1.82]){const s=new T.Mesh(new T.CylinderGeometry(.035,.035,.025,12),silver);s.position.set(a,.32,b);g.add(s)}
   });
   rack(groups[0],-.44,-.97,4,blue);rack(groups[0],.47,-.15,3,teal);rack(groups[0],-.41,1.02,2,blue);
   // Gate: transparent side rails with stacked scanning plates.
   const g1=groups[1];box(g1,1.56,.18,2.7,0,.43,0,silver,.055);
   for(let i=0;i<4;i++){const y=.58+i*.37;box(g1,1.48,.25,2.44,0,y,0,dark,.06);box(g1,1.39,.045,2.32,0,y+.15,0,silver,.025);
     for(let j=0;j<8;j++)box(g1,.07,.06,.035,-.57+j*.16,y,1.24,i===3?teal:blue,.01);box(g1,.05,.13,1.95,.76,y,0,blue,.01)}
   const cap=new T.MeshPhysicalMaterial({color:0x759cc3,metalness:.1,roughness:.18,transparent:true,opacity:.24,side:T.DoubleSide});materials.push(cap);
   box(g1,1.63,.06,2.63,0,2.16,0,cap,.04);
   for(const x of [-.80,.80])for(const z of [-1.26,1.26])box(g1,.055,1.7,.055,x,1.31,z,silver,.008);
   // Transform station: polished layered compute tiles, detailed circuit board.
   const g2=groups[2];box(g2,1.76,.18,3.12,0,.43,0,silver,.06);
   box(g2,1.65,.10,2.98,0,.56,0,black,.03);
   for(let i=0;i<6;i++){const z=-1.15+i*.45;box(g2,1.35,.12,.33,0,.67,z,dark,.02);for(let j=0;j<7;j++)box(g2,.12,.025,.075,-.52+j*.173,.75,z,teal,.005)}
   for(let i=0;i<3;i++){box(g2,1.25,.29,1.29,0,1.00+i*.28,-.44,silver,.06);box(g2,1.12,.075,1.17,0,1.16+i*.28,-.44,blue,.03)}
   box(g2,1.03,.05,1.04,0,1.76,-.44,dark,.05);
   for(const x of [-.33,0,.33])for(const z of [-.75,-.44,-.13])box(g2,.24,.065,.24,x,1.80,z,white,.018);
   for(let i=0;i<8;i++)box(g2,.07,.035,.20,-.56+i*.16,.75,1.26,silver,.005);
   // Warehouse: cylindrical storage stacks with polished rings and front I/O panel.
   const g3=groups[3];
   function cylinder(parent:T.Group,r:number,h:number,y:number,z:number,m:T.Material){const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,48,1),m);mesh.position.set(0,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
   for(const [z,row] of [[-1,5],[1,3]] as const){
     for(let i=0;i<row;i++){cylinder(g3,.69,.25,.48+i*.30,z,dark);cylinder(g3,.73,.055,.64+i*.30,z,silver);cylinder(g3,.705,.032,.52+i*.30,z,i===row-1?blue:teal)}
     cylinder(g3,.67,.06,.68+(row-1)*.30,z,white);
   }
   // Routed fiber channels. Signals move only while an actual pipeline is running.
   const curves:T.CatmullRomCurve3[]=[];const pulses:T.Mesh[]=[];
   for(let i=0;i<3;i++){for(let j=0;j<3;j++){const a=centers[i][0]+.83,b=centers[i+1][0]-.83,z=-.76+j*.74;const path=new T.CatmullRomCurve3([new T.Vector3(a,.36,z),new T.Vector3(a+.18,.32,z),new T.Vector3((a+b)/2,.31,z),new T.Vector3(b-.18,.32,z),new T.Vector3(b,.36,z)]);curves.push(path);const mesh=new T.Mesh(new T.TubeGeometry(path,24,.043,8,false),j===1?teal:blue);top.add(mesh);const pulse=new T.Mesh(new T.SphereGeometry(.076,12,8),new T.MeshBasicMaterial({color:0xc8f9ff}));pulse.visible=false;top.add(pulse);pulses.push(pulse)}}
   const ring=new T.Mesh(new T.TorusGeometry(1.03,.025,8,64),teal);ring.rotation.x=-Math.PI/2;ring.position.set(centers[1][0],.34,0);ring.visible=false;top.add(ring);
   let selected=1;const ray=new T.Raycaster();const down=new T.Vector2();
   const onDown=(e:PointerEvent)=>down.set(e.clientX,e.clientY);
   const onUp=(e:PointerEvent)=>{if(hero||down.distanceTo(new T.Vector2(e.clientX,e.clientY))>6)return;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hits=ray.intersectObjects(groups,true);if(hits.length){let o:T.Object3D|null=hits[0].object;while(o&&!groups.includes(o as T.Group))o=o.parent;if(o){selected=o.userData.index;setActive(selected);ring.visible=true;ring.position.x=centers[selected][0]}}};
   renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointerup',onUp);
   reset.current=()=>{camera.position.copy(initial);ctl.target.set(0,.7,0);ctl.autoRotate=false;ctl.update();ring.visible=false;setRotating(false)};
   orbit.current=()=>{ctl.autoRotate=!ctl.autoRotate;setRotating(ctl.autoRotate)};
   focus.current=(i)=>{selected=i;setActive(i);ring.visible=true;ring.position.x=centers[i][0];ctl.target.set(centers[i][0],1,0);camera.position.set(centers[i][0]+4.8,4.3,6.7);ctl.update()};
   const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;camera.aspect=w/h;if(prominent)camera.zoom=Math.min(1.5,Math.max(.9,camera.aspect*.75));camera.updateProjectionMatrix();renderer.setSize(w,h,false)};const ro=new ResizeObserver(resize);ro.observe(el);resize();
   let frame=0;function draw(time:number){frame=requestAnimationFrame(draw);ctl.update();pulses.forEach((p,i)=>{p.visible=dynamic.current.busy;p.position.copy(curves[i].getPoint((time*.0007+i*.13)%1))});renderer.render(scene,camera)}frame=requestAnimationFrame(draw);
   return()=>{cancelAnimationFrame(frame);ro.disconnect();renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointerup',onUp);ctl.dispose();scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.LineSegments){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())}});env.dispose();pmrem.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()};
 },[hero,prominent]);
 return <div className={'architecture '+(hero?'hero-architecture':'')} ref={view}>
    <div className="arch-canvas" ref={host}>{failed&&<div className="webgl-fallback">3D rendering requires WebGL. The pipeline and data tools remain available.</div>}</div>
    {!hero&&<><div className="arch-toolbar"><span className="eyebrow">INTERACTIVE ARCHITECTURE</span><div><button className="dark-btn" onClick={()=>focus.current(active)}><Focus size={15}/> Focus</button><button className="dark-btn" aria-pressed={rotating} onClick={()=>orbit.current()}><Rotate3D size={15}/> Orbit</button><button className="dark-btn" onClick={()=>reset.current()}><RotateCcw size={15}/> Reset</button><button className="dark-btn" title="Full screen" onClick={()=>{if(document.fullscreenElement)void document.exitFullscreen();else void view.current?.requestFullscreen?.()}}><Maximize2 size={15}/></button></div></div>
    <div className="arch-stages">{DESCRIPTIONS.map((s,i)=><button key={i} className={i===active?'selected':''} onClick={()=>focus.current(i)}><span>{s[2]}</span><b>{s[0]}</b></button>)}</div>
    <div className="arch-inspect"><div><span className="eyebrow">{DESCRIPTIONS[active][2]}</span><h3>{DESCRIPTIONS[active][0]}</h3><p>{DESCRIPTIONS[active][1]}</p></div><div className="arch-metric"><b>{active===0?sourceCount:!run?'—':active===1?run.rejected.toLocaleString():run.accepted.toLocaleString()}</b><span>{active===0?'connected sources':active===1?'quarantined rows':'accepted rows'}</span></div></div>
    <div className="arch-hint">Drag to orbit · Scroll to zoom · Select a module to inspect</div></>}
    {hero&&<div className="hero-drawing-label"><span>Sources</span><span>Validation</span><span>Transform</span><span>Destination</span></div>}
 </div>;
}
