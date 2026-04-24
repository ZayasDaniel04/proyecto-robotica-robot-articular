const L1=50, GRIP=8, RAD=Math.PI/180, U=0.55;
const CASING_CM = 10;
const CASING    = CASING_CM * U;

let q1=0, q2=0, q3=20;

const canvas=document.getElementById('threeCanvas');
const area=canvas.parentElement;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0d0f14);
scene.fog=new THREE.Fog(0x0d0f14,280,550);

const camera=new THREE.PerspectiveCamera(42,1,0.1,2000);

scene.add(new THREE.AmbientLight(0xffffff,0.38));
const sun=new THREE.DirectionalLight(0xfff5e0,1.05);
sun.position.set(80,160,90);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=sun.shadow.camera.bottom=-130;
sun.shadow.camera.right=sun.shadow.camera.top=130;
scene.add(sun);
const fill=new THREE.DirectionalLight(0x8ab4f8,0.28);
fill.position.set(-60,40,-80);scene.add(fill);
const rim=new THREE.PointLight(0x7fd4b4,0.32,380);
rim.position.set(-40,110,50);scene.add(rim);

scene.add(new THREE.GridHelper(240,24,0x1e2a45,0x141c2e));
const flr=new THREE.Mesh(new THREE.PlaneGeometry(240,240),new THREE.ShadowMaterial({opacity:0.2}));
flr.rotation.x=-Math.PI/2;flr.receiveShadow=true;scene.add(flr);

[[1,0,0,0xf75f5f],[0,1,0,0x4fc26f],[0,0,1,0x4f8ef7]].forEach(([x,y,z,c])=>{
  const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(x,y,z).multiplyScalar(28)]);
  scene.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:c})));
});

const M=(hex,shi=75)=>new THREE.MeshPhongMaterial({color:hex,shininess:shi});
const mBase=M(0x253045,50), mOrange=M(0xd4500a,80), mDark=M(0xa03808,90),
      mJoint=M(0xb84008,95), mGrip=M(0x1a1a2e,120), mFinger=M(0x28284a,110);
const mTip=new THREE.MeshPhongMaterial({color:0xf7c84f,shininess:200,emissive:0x1a0d00});

function cyl(rt,rb,h,mat,seg=24){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.castShadow=true;m.receiveShadow=true;return m;}
function box(w,h,d,mat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.castShadow=true;return m;}
function sph(r,mat,s=20){const m=new THREE.Mesh(new THREE.SphereGeometry(r,s,s),mat);m.castShadow=true;return m;}

const robot=new THREE.Group();scene.add(robot);

const bPlate=cyl(14*U,17*U,5*U,mBase,32);bPlate.position.y=2.5*U;
const bRing=cyl(10*U,10*U,3*U,M(0x2e3a52,55),32);bRing.position.y=6.5*U;
robot.add(bPlate,bRing);

const g1=new THREE.Group();g1.position.y=8*U;robot.add(g1);

const col=cyl(4.5*U,5.5*U,L1*U,mOrange,20);col.position.y=L1*U/2;
const colFoot=cyl(7*U,8*U,4*U,mDark,20);colFoot.position.y=2*U;

const shoulder=cyl(8*U,7*U,9*U,mJoint,24);shoulder.position.y=L1*U;
const sd1=cyl(9*U,9*U,2.5*U,mDark,24);sd1.rotation.z=Math.PI/2;sd1.position.set(5.5*U,L1*U,0);
const sd2=cyl(9*U,9*U,2.5*U,mDark,24);sd2.rotation.z=Math.PI/2;sd2.position.set(-5.5*U,L1*U,0);

const UA=28*U;
const upperArm=cyl(4*U,5*U,UA,mOrange,20);
upperArm.rotation.x=Math.PI/2;
upperArm.position.set(0, L1*U, UA/2);

g1.add(col,colFoot,shoulder,sd1,sd2,upperArm);

const elbowBall=sph(6*U,mJoint);
elbowBall.position.set(0, L1*U, UA);
const ed1=cyl(7*U,7*U,2.5*U,mDark,24);ed1.rotation.z=Math.PI/2;ed1.position.set(4.8*U,L1*U,UA);
const ed2=cyl(7*U,7*U,2.5*U,mDark,24);ed2.rotation.z=Math.PI/2;ed2.position.set(-4.8*U,L1*U,UA);
g1.add(elbowBall,ed1,ed2);

const g2=new THREE.Group();
g2.position.set(0, L1*U, UA);
g1.add(g2);

const g3=new THREE.Group();g3.position.z=0;g2.add(g3);
const casingTube=cyl(3.5*U,4.2*U,CASING,mOrange,20);
casingTube.rotation.x=Math.PI/2;
casingTube.position.z=CASING/2;
const casingRingMesh=cyl(5*U,5*U,2.8*U,mDark,20);
casingRingMesh.rotation.x=Math.PI/2;
casingRingMesh.position.z=1.4*U;
g3.add(casingTube,casingRingMesh);

const g4=new THREE.Group();
g3.add(g4);

const extTube=cyl(3*U,3.2*U,1,mOrange,20);
extTube.rotation.x=Math.PI/2;
g4.add(extTube);

const wristBall=sph(4.5*U,mJoint);
g4.add(wristBall);

const gripCyl=cyl(3*U,3.5*U,5*U,mGrip,16);
gripCyl.rotation.x=Math.PI/2;
g4.add(gripCyl);

const fBase=box(10*U,3.2*U,2.5*U,mGrip);
g4.add(fBase);

const fingerParts=[];
[-1,1].forEach(s=>{
  const p1=box(2*U,1.6*U,5*U,mFinger);   g4.add(p1);
  const p2=box(1.6*U,1.3*U,3*U,mFinger); g4.add(p2); p2.rotation.x=s*0.15;
  const tp=sph(1.2*U,mTip,12);            g4.add(tp);
  fingerParts.push({s,p1,p2,tp});
});
const eePt=sph(1.5*U,mTip,12);
g4.add(eePt);

function updateRobot(){
  g1.rotation.y = -q1*RAD;
  g2.rotation.x = -q2*RAD;

  const extLen = Math.max(0.2, q3) * U;
  g4.position.z = CASING + extLen;

  extTube.scale.y = extLen;
  extTube.position.z = -extLen/2;

  wristBall.position.z=0;
  gripCyl.position.z=3.5*U;
  fBase.position.z=7.5*U;
  fingerParts.forEach(({s,p1,p2,tp})=>{
    p1.position.set(s*3.8*U, s*0.5*U, 10.5*U);
    p2.position.set(s*3.8*U, s*1.0*U, 14.5*U);
    tp.position.set(s*3.8*U, s*1.5*U, 17*U);
  });
  eePt.position.z=17.5*U;

  updateCartesian();
}

function fwdKinematics(){
  const q1r=q1*RAD, q2r=q2*RAD;
  const px=q3*Math.cos(q1r)*Math.sin(q2r);
  const py=q3*Math.sin(q1r)*Math.sin(q2r);
  const pz=q3*Math.cos(q2r)+L1;
  return{
    x:px+GRIP*Math.cos(q1r)*Math.sin(q2r),
    y:py+GRIP*Math.sin(q1r)*Math.sin(q2r),
    z:pz+GRIP*Math.cos(q2r)
  };
}
function updateCartesian(){
  const{x,y,z}=fwdKinematics();
  document.getElementById('cx').textContent=x.toFixed(2);
  document.getElementById('cy').textContent=y.toFixed(2);
  document.getElementById('cz').textContent=z.toFixed(2);
}

function syncUI(){
  ['sl_q1','sl_q2','sl_q3'].forEach((id,i)=>document.getElementById(id).value=[q1,q2,q3][i]);
  document.getElementById('lbl_q1').textContent=q1.toFixed(1)+'°';
  document.getElementById('lbl_q2').textContent=q2.toFixed(1)+'°';
  document.getElementById('lbl_q3').textContent=q3.toFixed(1)+' cm';
  document.getElementById('in_q1').value=q1;
  document.getElementById('in_q2').value=q2;
  document.getElementById('in_q3').value=q3;
}

document.getElementById('sl_q1').addEventListener('input',function(){q1=+this.value;document.getElementById('lbl_q1').textContent=q1.toFixed(1)+'°';document.getElementById('in_q1').value=q1;updateRobot();});
document.getElementById('sl_q2').addEventListener('input',function(){q2=+this.value;document.getElementById('lbl_q2').textContent=q2.toFixed(1)+'°';document.getElementById('in_q2').value=q2;updateRobot();});
document.getElementById('sl_q3').addEventListener('input',function(){q3=+this.value;document.getElementById('lbl_q3').textContent=q3.toFixed(1)+' cm';document.getElementById('in_q3').value=q3;updateRobot();});

function applyExact(){
  const v1=parseFloat(document.getElementById('in_q1').value);
  const v2=parseFloat(document.getElementById('in_q2').value);
  const v3=parseFloat(document.getElementById('in_q3').value);
  const err=[];
  if(v1<-45||v1>225)err.push(`q₁ = ${v1}° fuera del rango [−45°, 225°]`);
  if(v2<0||v2>125)err.push(`q₂ = ${v2}° fuera del rango [0°, 125°]`);
  if(v3<0||v3>30)err.push(`q₃ = ${v3} cm fuera del rango [0, 30 cm]`);
  if(err.length){document.getElementById('modalMsg').innerHTML=err.map(e=>`• ${e}`).join('<br>');document.getElementById('modalBackdrop').classList.add('show');return;}
  q1=v1;q2=v2;q3=v3;syncUI();updateRobot();
}
function resetRobot(){q1=0;q2=0;q3=20;syncUI();updateRobot();}
function closeModal(){document.getElementById('modalBackdrop').classList.remove('show');}

let drag=false,prev={x:0,y:0};
let sphCam={theta:0.75,phi:1.0,radius:195};
function camUpdate(){
  const{theta,phi,radius}=sphCam;
  camera.position.set(radius*Math.sin(phi)*Math.sin(theta),radius*Math.cos(phi),radius*Math.sin(phi)*Math.cos(theta));
  camera.lookAt(0,L1*U*0.5,0);
}
canvas.addEventListener('mousedown',e=>{drag=true;prev={x:e.clientX,y:e.clientY};});
window.addEventListener('mouseup',()=>drag=false);
window.addEventListener('mousemove',e=>{if(!drag)return;sphCam.theta-=(e.clientX-prev.x)*0.005;sphCam.phi=Math.max(0.08,Math.min(Math.PI*0.88,sphCam.phi+(e.clientY-prev.y)*0.005));prev={x:e.clientX,y:e.clientY};camUpdate();});
canvas.addEventListener('wheel',e=>{sphCam.radius=Math.max(60,Math.min(500,sphCam.radius+e.deltaY*0.22));camUpdate();e.preventDefault();},{passive:false});
let lt=null;
canvas.addEventListener('touchstart',e=>{lt=e.touches[0];});
canvas.addEventListener('touchmove',e=>{if(!lt)return;sphCam.theta-=(e.touches[0].clientX-lt.clientX)*0.005;sphCam.phi=Math.max(0.08,Math.min(Math.PI*0.88,sphCam.phi+(e.touches[0].clientY-lt.clientY)*0.005));lt=e.touches[0];camUpdate();e.preventDefault();},{passive:false});

function onResize(){const w=area.clientWidth,h=area.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
window.addEventListener('resize',onResize);onResize();

function animate(){requestAnimationFrame(animate);renderer.render(scene,camera);}
camUpdate();syncUI();updateRobot();animate();   