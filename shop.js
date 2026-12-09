import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js";

const root=document.querySelector("#shop");
const loading=document.querySelector("#loading");
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9aa8b0);
scene.fog=new THREE.Fog(0x9aa8b0,24,48);

const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,100);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
root.insertBefore(renderer.domElement,root.firstChild);

scene.add(new THREE.HemisphereLight(0xeaf3ff,0x65564a,2.15));
const sun=new THREE.DirectionalLight(0xffedcf,2.1);
sun.position.set(-7,12,8);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-16;sun.shadow.camera.right=16;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;
scene.add(sun);

const materials={
 wall:new THREE.MeshStandardMaterial({color:0xe7e6df,roughness:.92}),
 floor:new THREE.MeshStandardMaterial({color:0x777b7d,roughness:.82}),
 tile:new THREE.MeshStandardMaterial({color:0x929596,roughness:.9}),
 darkWood:new THREE.MeshStandardMaterial({color:0x49372b,roughness:.72}),
 wood:new THREE.MeshStandardMaterial({color:0x956b49,roughness:.65}),
 paleWood:new THREE.MeshStandardMaterial({color:0xb18a62,roughness:.7}),
 metal:new THREE.MeshStandardMaterial({color:0x42494d,metalness:.72,roughness:.34}),
 black:new THREE.MeshStandardMaterial({color:0x171b20,roughness:.45}),
 glass:new THREE.MeshPhysicalMaterial({color:0xd8efff,metalness:0,roughness:.08,transparent:true,opacity:.2,transmission:.15}),
 green:new THREE.MeshStandardMaterial({color:0x235a45,roughness:.9}),
 red:new THREE.MeshStandardMaterial({color:0x9a3b32,roughness:.85}),
 blue:new THREE.MeshStandardMaterial({color:0x326b91,roughness:.85}),
 gold:new THREE.MeshStandardMaterial({color:0xc59b4d,metalness:.45,roughness:.35})
};
function mesh(geo,material,x,y,z,parent=scene){const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function block(x,y,z,w,h,d,material,parent=scene){return mesh(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent)}
function cylinder(x,y,z,r1,r2,h,material,parent=scene){return mesh(new THREE.CylinderGeometry(r1,r2,h,16),material,x,y,z,parent)}
function label(text,x,y,z,width=2.2,height=.42,background="#25313a",foreground="#ffffff"){
 const c=document.createElement("canvas");c.width=512;c.height=128;const g=c.getContext("2d");
 g.fillStyle=background;g.fillRect(0,0,512,128);g.strokeStyle="#d9c18f";g.lineWidth=5;g.strokeRect(4,4,504,120);
 g.fillStyle=foreground;g.font="bold 48px sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,66,470);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=mesh(new THREE.PlaneGeometry(width,height),new THREE.MeshBasicMaterial({map:t}),x,y,z);
 return m;
}
function card(x,y,z,color=0xb54a32,rotation=0,parent=scene){
 const group=new THREE.Group();group.position.set(x,y,z);group.rotation.y=rotation;parent.add(group);
 const base=mesh(new THREE.BoxGeometry(.34,.48,.035),materials.black,0,0,0,group);
 const face=mesh(new THREE.PlaneGeometry(.29,.42),new THREE.MeshStandardMaterial({color,roughness:.72}),0,0,.02,group);
 block(0,.12,.024,.2,.045,.008,materials.gold,group);
 return group;
}
function shelf(x,z,width=4,levels=4){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 block(0,.12,0,width,.24,.72,materials.darkWood,g);
 for(let i=0;i<levels;i++){
  const y=.45+i*.88;
  block(0,y,0,width,.09,.78,materials.wood,g);
  block(-width/2+.06,y+.38,0,.12,.76,.78,materials.darkWood,g);
  block(width/2-.06,y+.38,0,.12,.76,.78,materials.darkWood,g);
  for(let j=0;j<Math.floor(width/.42);j++){
   const col=[materials.red,materials.blue,materials.green,materials.gold,materials.black][(j+i)%5];
   block(-width/2+.28+j*.42,y+.22,-.12,.31,.39,.4,col,g);
  }
 }
 block(0,levels*.88+.55,0,width,.12,.82,materials.darkWood,g);
 return g;
}
function chair(x,z,rot=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
 block(0,.52,0,.9,.13,.82,materials.black,g);
 block(0,1.02,-.34,.9,.9,.13,materials.black,g);
 for(const a of [-.34,.34])for(const b of [-.3,.3])block(a,.25,b,.09,.5,.09,materials.metal,g);
}
function duelTable(x,z){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 block(0,.82,0,3.55,.18,2.35,materials.darkWood,g);
 block(0,.93,0,3.42,.055,2.22,materials.green,g);
 block(0,.98,0,3.2,.012,2.02,materials.gold,g);
 for(const a of [-1.35,1.35])for(const b of [-.78,.78])block(a,.4,b,.13,.8,.13,materials.metal,g);
 // playmat zones and example cards
 for(const side of [-1,1]){
  block(0,.966,side*.58,2.8,.012,.72,new THREE.MeshStandardMaterial({color:side===-1?0x294b65:0x315a42}),g);
  for(let i=0;i<3;i++)card(-.85+i*.48,.99,side*.58,([0xc24c35,0x3c83b5,0xb49a42])[i],0,g);
 }
 chair(x,z-1.75,0);chair(x,z+1.75,Math.PI);
}
function displayCase(x,z,width=3){
 const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
 block(0,.88,0,width,.18,1.15,materials.darkWood,g);
 block(0,1.0,0,width-.12,.06,1.04,materials.black,g);
 block(0,1.55,0,width-.12,.92,1.02,materials.glass,g);
 block(0,2.03,0,width,.09,1.15,materials.metal,g);
 block(-width/2+.04,1.55,0,.08,1.08,1.12,materials.metal,g);
 block(width/2-.04,1.55,0,.08,1.08,1.12,materials.metal,g);
 block(0,1.05,0,width-.2,.025,.92,materials.gold,g);
 for(let i=0;i<Math.floor(width/.48);i++)card(-width/2+.3+i*.48,1.1,-.18,[0xc7a34d,0x527da8,0xa84b43][i%3],0,g);
 const light=new THREE.PointLight(0xffe3a6,3,5);light.position.set(x,2.35,z);scene.add(light);
 return g;
}

// Main store architecture: open entrance at the south, walls, ceiling and tiled floor.
block(0,-.16,0,22,.3,22,materials.floor);
for(let x=-10;x<=10;x+=2)for(let z=-9;z<=9;z+=2)
 block(x,.002,z,1.96,.012,1.96,materials.tile);
block(0,3.25,-10.8,22,6.5,.35,materials.wall);
block(-10.8,3.25,0,.35,6.5,22,materials.wall);
block(10.8,3.25,0,.35,6.5,22,materials.wall);
// Front wall has a wide glass entrance opening.
block(-7.4,3.25,10.8,6.8,6.5,.35,materials.wall);
block(7.4,3.25,10.8,6.8,6.5,.35,materials.wall);
block(0,6.5,0,22,.22,22,materials.wall);
block(0,2.9,-10.55,8,.38,.12,materials.darkWood);
label("DUEL MASTERS CARD SHOP",0,3.05,-10.42,6.6,.55,"#26333c","#f3d59b");
// Entrance glass doors and frame
block(-1.55,1.55,10.72,.12,3.1,.16,materials.metal);
block(1.55,1.55,10.72,.12,3.1,.16,materials.metal);
block(0,3.12,10.72,3.2,.12,.16,materials.metal);
block(-.78,1.55,10.68,1.45,2.9,.035,materials.glass);
block(.78,1.55,10.68,1.45,2.9,.035,materials.glass);
for(const x of [-.08,.08])block(x,1.45,10.62,.035,.42,.08,materials.gold);

// Lighting tracks and ceiling panels.
for(let x=-8;x<=8;x+=4){
 block(x,6.35,0,.12,.1,18,materials.metal);
 for(let z=-7;z<=7;z+=4){
  block(x,6.15,z,1.45,.12,.55,materials.black);
  const panel=new THREE.Mesh(new THREE.BoxGeometry(1.25,.035,.38),new THREE.MeshBasicMaterial({color:0xfff0d2}));
  panel.position.set(x,6.07,z);scene.add(panel);
  const light=new THREE.PointLight(0xffe8c6,17,8);light.position.set(x,5.85,z);scene.add(light);
 }
}

// Checkout counter and equipment, left rear.
block(-6,.58,-6.7,5.2,1.16,1.65,materials.darkWood);
block(-6,1.19,-6.7,5.35,.12,1.78,materials.paleWood);
block(-6,1.25,-6.05,1.3,.06,.65,materials.black);
block(-4.55,1.57,-6.65,.72,.58,.16,materials.black);
block(-4.55,1.58,-6.54,.58,.39,.025,new THREE.MeshStandardMaterial({color:0x34515b,emissive:0x10242c}));
block(-7.3,1.42,-6.2,.48,.42,.42,materials.metal);
block(-6.4,1.3,-7.25,.8,.08,.35,materials.black);
label("レジ", -6,2.2,-7.62,2.2,.48);
label("お会計 / CHECKOUT",-6,2.7,-7.62,3.3,.36);

// Storage wall with five clear civilization sections.
shelf(6.4,-8.2,7.8,3);
label("シングルカード ストレージ",6.4,4.25,-8.58,5.7,.52);
const civs=[["火",materials.red],["水",materials.blue],["自然",materials.green],["光",materials.gold],["闇",materials.black]];
for(let i=0;i<5;i++){
 const x=3.25+i*1.55;
 block(x,1.05,-7.72,1.43,.22,.86,materials.darkWood);
 block(x,1.45,-7.65,1.3,.42,.7,civs[i][1]);
 label(civs[i][0],x,1.72,-7.27,.85,.35);
 for(let j=0;j<3;j++)block(x-.42+j*.42,2.08,-7.68,.3,.72,.48,materials.paleWood);
}

// Glass rare-card showcases along the right-hand wall.
displayCase(9.45,-2.6,2.1);
displayCase(9.45,2.0,2.1);
label("RARE CARD",8.95,3.0,-2.6,1.7,.35);
label("SPECIAL",8.95,3.0,2.0,1.7,.35);

// Duel area in the center/front half.
duelTable(-3,-1.1);
duelTable(2.2,-1.1);
duelTable(-3,4.2);
duelTable(2.2,4.2);
label("DUEL SPACE",-0.4,3.2,-5.0,3.3,.5,"#24513e","#f3e5c4");

// Side merchandise shelves, small packs and accessories.
shelf(-9,-1.3,1.25,3);
shelf(-9,4.5,1.25,3);
label("PACKS",-9,4.05,-2.2,1.2,.32);
for(let i=0;i<5;i++){
 const pack=block(-8.8+i*.42,1.05,7.2,.28,.48,.07,[materials.red,materials.blue,materials.green,materials.gold,materials.black][i]);
}
block(-6.8,.75,7.0,3.4,1.5,.75,materials.wood);
block(-6.8,1.53,7.0,3.5,.12,.82,materials.paleWood);
label("NEW ARRIVALS",-6.8,2.05,6.58,2.8,.4);

// Small wall posters and decorative details.
label("大会開催中",-8.1,3.0,-10.55,2.1,.7,"#3a4a58","#f6d99f");
label("初心者歓迎",8.1,3.0,-10.55,2.1,.7,"#3a4a58","#f6d99f");
for(let z=-8;z<=8;z+=4){
 block(-10.55,1.8,z,.08,3.2,.08,materials.darkWood);
 block(10.55,1.8,z,.08,3.2,.08,materials.darkWood);
}

// Player avatar.
const avatarMat=new THREE.MeshStandardMaterial({color:0x31577a,roughness:.86});
const player=new THREE.Group();scene.add(player);
const torso=mesh(new THREE.CapsuleGeometry(.38,.78,5,12),avatarMat,0,1.05,0,player);
mesh(new THREE.SphereGeometry(.32,18,14),new THREE.MeshStandardMaterial({color:0xe9b995}),0,1.85,0,player);
const hair=mesh(new THREE.SphereGeometry(.34,18,12),new THREE.MeshStandardMaterial({color:0x30262b}),0,2.02,0,player);hair.scale.y=.65;
player.position.set(0,0,8.2);

let yaw=0,mx=0,my=0,near=null;
const prompt=document.querySelector("#prompt"),place=document.querySelector("#place"),msg=document.querySelector("#message");
const spots=[
 {name:"レジ",x:-6,z:-5.5,info:"パック購入・カード売却ができるレジです。買い物機能は次の段階で実装します。"},
 {name:"ストレージ",x:6,z:-6.3,info:"火・水・自然・光・闇の文明別にカードを探せるストレージです。"},
 {name:"対戦テーブル",x:-3,z:-1.1,battle:true,info:"対戦画面へ移動します。"},
 {name:"ショーケース",x:9,z:-2.6,info:"レアカードを展示するショーケースです。"}
];
document.querySelector("#action").onclick=()=>{if(!near)return;if(near.battle){location.href="./battle.html";return}msg.textContent=near.info;msg.hidden=false;setTimeout(()=>msg.hidden=true,3200)};

// Mobile virtual joystick.
const stick=document.querySelector("#stick"),knob=stick.querySelector("i");
let sid=null,center=null;
function moveStick(e){
 if(sid===null||sid!==e.pointerId)return;
 let dx=e.clientX-center.x,dy=e.clientY-center.y,len=Math.hypot(dx,dy),max=43;
 if(len>max){dx=dx/len*max;dy=dy/len*max}
 knob.style.left="calc(50% + "+dx+"px)";
 knob.style.top="calc(50% + "+dy+"px)";
 mx=dx/max;my=dy/max;
}
function endStick(e){
 if(sid===null||sid!==e.pointerId)return;
 sid=null;mx=my=0;knob.style.left=knob.style.top="50%";
}
stick.addEventListener("pointerdown",e=>{e.preventDefault();sid=e.pointerId;const r=stick.getBoundingClientRect();center={x:r.left+r.width/2,y:r.top+r.height/2};stick.setPointerCapture(e.pointerId);moveStick(e)});
stick.addEventListener("pointermove",moveStick);
stick.addEventListener("pointerup",endStick);
stick.addEventListener("pointercancel",endStick);

// Swipe on the right side rotates the camera.
let look=null,lastX=0;
renderer.domElement.addEventListener("pointerdown",e=>{
 if(e.clientX<170&&e.clientY>innerHeight-180)return;
 look=e.pointerId;lastX=e.clientX;renderer.domElement.setPointerCapture(look);
});
renderer.domElement.addEventListener("pointermove",e=>{if(look===e.pointerId){yaw-=(e.clientX-lastX)*.006;lastX=e.clientX}});
renderer.domElement.addEventListener("pointerup",()=>look=null);
renderer.domElement.addEventListener("pointercancel",()=>look=null);

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.05);
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const direction=forward.multiplyScalar(-my).add(right.multiplyScalar(mx));
 if(direction.lengthSq()){
  direction.normalize();
  player.position.addScaledVector(direction,4.2*dt);
  player.rotation.y=Math.atan2(direction.x,direction.z);
 }
 player.position.x=THREE.MathUtils.clamp(player.position.x,-9.5,9.5);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-9.2,9.2);
 near=spots.find(s=>Math.hypot(player.position.x-s.x,player.position.z-s.z)<2.45)||null;
 prompt.hidden=!near;
 if(near)place.textContent=near.name+" の近く";
 const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*5.2,3.25,player.position.z+Math.cos(yaw)*5.2);
 camera.position.lerp(target,.13);
 camera.lookAt(player.position.x,1.45,player.position.z);
 renderer.render(scene,camera);
}
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
loading.hidden=true;
const title=document.querySelector("#title-screen");
document.querySelector("#start-button").addEventListener("click",()=>{title.classList.add("leaving");setTimeout(()=>title.hidden=true,350)});
animate();
