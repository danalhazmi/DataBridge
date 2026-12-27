// Canvas fallback: genuine 3D vertices projected and depth-sorted in software,
// with independent orbit, zoom and stage focusing. No WebGL or external assets.
type V=[number,number,number];type RGB=[number,number,number];
type Face={v:V[];n:V;c:RGB;shine:number;edge:boolean;layer:number};
const ink:RGB=[20,38,54],metal:RGB=[132,160,185],silver:RGB=[194,215,230],blue:RGB=[74,147,242],teal:RGB=[73,184,180],dark:RGB=[35,56,76];
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const shade=(c:RGB,k:number)=>'rgb('+c.map(v=>Math.min(255,Math.max(0,Math.round(v*k)))).join(',')+')';
const norm=(v:V):V=>{const l=Math.hypot(...v);return [v[0]/l,v[1]/l,v[2]/l]};
export function softwareScene(el:HTMLElement,hero:boolean,state:()=>{busy:boolean},onSelect:(n:number)=>void){
 const canvas=document.createElement('canvas');el.appendChild(canvas);const ctx=canvas.getContext('2d')!;
 let yaw=.33,pitch=.43,zoom=1,focusX=0,active=1,rot=false,drag=false,prevX=0,prevY=0,downX=0,downY=0,needs=true,w=1,h=1,last=0;
 let layer=0;const faces:Face[]=[];const centers=[-4.17,-1.4,1.38,4.17];
 const face=(v:V[],n:V,c:RGB,shine=.08,edge=true)=>faces.push({v,n,c,shine,edge,layer});
 const box=(x:number,y:number,z:number,ww:number,hh:number,dd:number,c:RGB,sh=.09,edge=true)=>{
  const a=x-ww/2,b=x+ww/2,d=z-dd/2,e=z+dd/2,j=y,k=y+hh;
  face([[a,k,d],[b,k,d],[b,k,e],[a,k,e]],[0,1,0],c,sh,edge);
  face([[a,j,e],[a,k,e],[b,k,e],[b,j,e]],[0,0,1],c,sh,edge);
  face([[a,j,d],[b,j,d],[b,k,d],[a,k,d]],[0,0,-1],c,sh,edge);
  face([[b,j,e],[b,k,e],[b,k,d],[b,j,d]],[1,0,0],c,sh,edge);
  face([[a,j,d],[a,k,d],[a,k,e],[a,j,e]],[-1,0,0],c,sh,edge);
 };
 const cyl=(x:number,y:number,z:number,r:number,hh:number,c:RGB,sh=.12)=>{
  const verts:V[]=[],N=22;for(let i=0;i<N;i++){const a=i*Math.PI*2/N;verts.push([x+r*Math.cos(a),y+hh,z+r*Math.sin(a)])}
  face(verts,[0,1,0],c,sh,true);
  for(let i=0;i<N;i++){const a=verts[i],b=verts[(i+1)%N];face([a,b,[b[0],y,b[2]],[a[0],y,a[2]]],norm([(a[0]+b[0])/2-x,0,(a[2]+b[2])/2-z]),c,sh,false)}
 };
 // Chamfer-like stack and precision-machined mounting plates.
 box(0,-.35,0,12.1,.22,6.3,[42,69,93]);box(0,-.13,0,11.98,.09,6.15,metal);box(0,-.04,0,11.85,.08,6.02,dark);
 for(let i=0;i<25;i++){let x=-5.75+i*.48;box(x,.041,0,.012,.003,5.86,[62,86,107],0,false)}
 for(let i=0;i<13;i++)box(0,.042,-2.88+i*.48,11.65,.003,.012,[62,86,107],0,false);
 for(let i=0;i<4;i++){let x=centers[i];box(x,.047,0,2.36,.08,4.70,metal);box(x,.13,0,2.25,.11,4.56,ink);box(x,.24,2.20,1.65,.035,.068,i===1?teal:blue,.15);
   for(const xx of [-.98,.98])for(const zz of [-2.10,2.10])cyl(x+xx,.24,zz,.038,.024,silver);
 }
 layer=1;function rack(x:number,z:number,n:number,light:RGB){
  const start=.25, hh=n*.39+.18;
  box(x,start,z,1.01,hh,1.2,ink);box(x,start+hh,z,1.06,.075,1.27,metal,.18);
  for(let i=0;i<n;i++){let y=start+.12+i*.39;box(x,y,z+.04,.94,.335,1.19,dark);
   box(x,y+.282,z+.654,.87,.024,.045,metal,.2);
   for(let j=0;j<4;j++){box(x-.29+j*.175,y+.085,z+.66,.125,.13,.025,metal,.1);box(x-.29+j*.175,y+.111,z+.679,.08,.075,.018,ink,.02)}
   box(x+.39,y+.14,z+.67,.055,.047,.045,light,.2);
  }
  for(let j=0;j<7;j++)box(x-.40+j*.13,start+hh+.077,z,.06,.007,.98,ink,.02,false);
  for(let j=0;j<6;j++)box(x+.51,start+.12+j*(hh-.12)/6,z,.022,.05,.88,metal,.1);
 }
 rack(centers[0]-.50,-1.15,5,teal);rack(centers[0]+.49,-.1,3,blue);rack(centers[0]-.36,1.30,2,teal);
 // rack-mounted quality gate with indicator bus and polished rails
 const x1=centers[1];box(x1,.25,0,1.85,.17,3.25,metal);
 for(let i=0;i<4;i++){let y=.42+i*.39;box(x1,y,0,1.70,.29,2.94,ink);box(x1,y+.29,0,1.81,.055,3.03,silver,.2);
  box(x1,y+.045,1.49,1.51,.19,.045,dark);for(let j=0;j<8;j++)box(x1-.64+j*.18,y+.10,1.53,.077,.062,.032,i===3?teal:blue,.25);
  for(let j=0;j<6;j++)box(x1+.86,y+.08,-1.12+j*.45,.025,.075,.26,metal);
 }
 for(const a of [-.93,.93])for(const b of [-1.51,1.51])box(x1+a,.4,b,.055,1.64,.055,silver,.18);
 box(x1,2.03,0,1.9,.10,3.10,metal,.26);for(let j=0;j<8;j++)box(x1-.69+j*.195,2.132,0,.11,.006,2.65,ink,0,false);
 // Enrichment processor, layered compute die and populated circuit board.
 const x2=centers[2];box(x2,.25,0,1.9,.15,3.45,metal);box(x2,.405,0,1.78,.13,3.31,ink);
 for(let i=0;i<7;i++){let z=-1.40+i*.46;box(x2,.539,z,1.57,.12,.31,dark);for(let j=0;j<7;j++)box(x2-.60+j*.20,.662,z,.105,.045,.12,teal,.16)}
 for(let i=0;i<3;i++){let y=.74+i*.34;box(x2,y,-.35,1.40,.26,1.55,metal,.23);box(x2,y+.26,-.35,1.22,.075,1.37,blue,.28)}
 box(x2,1.76,-.35,1.14,.08,1.25,ink);
 for(let j=0;j<3;j++)for(let i=0;i<3;i++)box(x2-.36+i*.36,1.845,-.71+j*.36,.25,.065,.25,silver,.25);
 // Warehouse arrays, cylindrical drive cartridges and illumination bands.
 const x3=centers[3];
 for(const [z,n] of [[-1.10,5],[1.02,3]] as [number,number][]){
  for(let i=0;i<n;i++){let y=.25+i*.35;cyl(x3,y,z,.75,.29,ink,.12);cyl(x3,y+.29,z,.79,.055,silver,.28);cyl(x3,y+.10,z,.756,.038,i===n-1?blue:teal,.12)}
  cyl(x3,.25+n*.35,z,.71,.09,metal,.2);cyl(x3,.35+n*.35,z,.40,.016,silver,.12);
 }
 // Fiber conduits visibly route between adjacent modules.
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const a=centers[i]+1.12,b=centers[i+1]-1.12,z=-.74+j*.74;
  box((a+b)/2,.075,z,b-a,.07,.065,j===1?teal:blue,.2);
  for(const x of [a+.04,b-.04])box(x,.075,z,.11,.11,.11,silver);
 }
 const resize=()=>{const dpr=Math.min(devicePixelRatio||1,2);w=el.clientWidth||1;h=el.clientHeight||1;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);canvas.style.width=w+'px';canvas.style.height=h+'px';needs=true};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 let projectStage:(x:number)=>[number,number]=()=>[0,0];
 const draw=(t:number)=>{
  if(rot&&!drag){yaw+=.00013*Math.min(35,t-last||16);needs=true}
  last=t;if(!needs&&!state().busy)return;
  needs=false;ctx.clearRect(0,0,w,h);
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const cam:V=[sa*cp,sp,ca*cp],right:V=[ca,0,-sa],up:V=[-sa*sp,cp,-ca*sp];
  const transform=(v:V):V=>[dot([v[0]-focusX,v[1]-.8,v[2]],right),dot([v[0]-focusX,v[1]-.8,v[2]],up),dot([v[0]-focusX,v[1]-.8,v[2]],cam)];
  const baseCorners:V[]=[[-6.25,-.3,-3.22],[6.25,-.3,-3.22],[-6.25,-.3,3.22],[6.25,-.3,3.22],[-6.25,2.65,-3.22],[6.25,2.65,3.22]];
  const bounds=baseCorners.map(transform),xs=bounds.map(v=>v[0]),ys=bounds.map(v=>v[1]);const sc=Math.min(w*.94/(Math.max(...xs)-Math.min(...xs)),h*.93/(Math.max(...ys)-Math.min(...ys)))*zoom;
  const py=(v:V):[number,number]=>{const q=transform(v);const perspective=1/(1-q[2]/45);return [w/2+q[0]*sc*perspective,h*.52-q[1]*sc*perspective]};
  projectStage=x=>py([x,1.2,0]);
  // soft grounding shadow
  const shadow=ctx.createRadialGradient(w*.51,h*.68,5,w*.51,h*.68,w*.43);shadow.addColorStop(0,'rgba(0,5,12,.48)');shadow.addColorStop(1,'rgba(0,5,12,0)');ctx.fillStyle=shadow;ctx.fillRect(0,0,w,h);
  const sorted=faces.filter(f=>dot(f.n,cam)>.003).map(f=>({f,z:f.v.reduce((s,v)=>s+transform(v)[2],0)/f.v.length})).sort((a,b)=>a.f.layer-b.f.layer||a.z-b.z);
  const light=norm([-0.45,.86,.57]);
  sorted.forEach(({f})=>{let pts=f.v.map(py);const illumination=.54+.62*Math.max(0,dot(f.n,light))+.15*Math.max(0,dot(f.n,cam));ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
   if(f.shine>.03){const ys=pts.map(p=>p[1]);const top=Math.min(...ys),bottom=Math.max(...ys);const gradient=ctx.createLinearGradient(0,top,0,bottom+1);gradient.addColorStop(0,shade(f.c,illumination+f.shine));gradient.addColorStop(.58,shade(f.c,illumination));gradient.addColorStop(1,shade(f.c,illumination-f.shine));ctx.fillStyle=gradient}else ctx.fillStyle=shade(f.c,illumination);
   ctx.fill();if(f.edge){ctx.strokeStyle='rgba(137,176,211,.20)';ctx.lineWidth=.45;ctx.stroke()}
  });
  if(!hero){const pt=py([centers[active],.28,2.38]);ctx.fillStyle='#a5d5ff';ctx.beginPath();ctx.arc(pt[0],pt[1],3.8,0,Math.PI*2);ctx.fill()}
  if(state().busy)for(let i=0;i<3;i++){const a=centers[i]+1.1,b=centers[i+1]-1.1,x=a+(b-a)*((t*.001+i*.25)%1);const p=py([x,.18,0]);ctx.beginPath();ctx.arc(p[0],p[1],3,0,Math.PI*2);ctx.fillStyle='#d7ffff';ctx.fill()}
 };
 let frame=0;const loop=(t:number)=>{draw(t);frame=requestAnimationFrame(loop)};frame=requestAnimationFrame(loop);
 const pointerDown=(e:PointerEvent)=>{drag=true;downX=prevX=e.clientX;downY=prevY=e.clientY;canvas.setPointerCapture(e.pointerId)};
 const pointerMove=(e:PointerEvent)=>{if(!drag)return;yaw+=(e.clientX-prevX)*.008;pitch=Math.max(.18,Math.min(1.37,pitch+(e.clientY-prevY)*.006));prevX=e.clientX;prevY=e.clientY;needs=true};
 const pointerUp=(e:PointerEvent)=>{drag=false;if(!hero&&Math.hypot(e.clientX-downX,e.clientY-downY)<7){const r=canvas.getBoundingClientRect();active=centers.map((x,i)=>({i,d:Math.hypot(projectStage(x)[0]-(e.clientX-r.left),projectStage(x)[1]-(e.clientY-r.top))})).sort((a,b)=>a.d-b.d)[0].i;onSelect(active);needs=true}};
 const wheel=(e:WheelEvent)=>{if(hero)return;e.preventDefault();zoom=Math.max(.65,Math.min(2.8,zoom*Math.exp(-e.deltaY*.001)));needs=true};
 canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);canvas.addEventListener('wheel',wheel,{passive:false});
 return {reset(){yaw=.33;pitch=.43;zoom=1;focusX=0;rot=false;needs=true},orbit(){rot=!rot;return rot},focus(i:number){active=i;focusX=centers[i];zoom=1.85;onSelect(i);needs=true},dispose(){cancelAnimationFrame(frame);ro.disconnect();canvas.remove()}};
}
