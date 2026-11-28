import { loadCubiomes, biomeName } from './engine/cubiomes.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const $=s=>document.querySelector(s);
const mount=$('#viewport');
const scene=new THREE.Scene();scene.background=new THREE.Color(0xa9c8d9);scene.fog=new THREE.Fog(0xa9c8d9,55,145);
const camera=new THREE.PerspectiveCamera(48,1,.1,400);camera.position.set(34,34,40);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;mount.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.07;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=7;controls.maxDistance=110;controls.target.set(0,4,0);
scene.add(new THREE.HemisphereLight(0xe9f5ff,0x66724e,2));
const sun=new THREE.DirectionalLight(0xfff0d5,2.2);sun.position.set(-35,55,25);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-60;sun.shadow.camera.right=60;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;scene.add(sun);
const world=new THREE.Group();scene.add(world);
const colors={grass:0x68a94b,dirt:0x8a6142,stone:0x858b8d,sand:0xd7c783,wood:0x795334,leaves:0x397b43};
const mats=Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,new THREE.MeshStandardMaterial({color:v,roughness:1})]));
const cube=new THREE.BoxGeometry(1,1,1);let blockCount=0,chunkGroup=null,grid=null,water=null, biomeEngine=null;
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rngFor(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function noise(x,z){return Math.sin(x*.22+Math.sin(z*.15)*1.8)*2.4+Math.cos(z*.18-x*.08)*1.9+Math.sin((x+z)*.105)*1.4}
function clear(){while(world.children.length){const o=world.children[0];world.remove(o);if(o.geometry)o.geometry.dispose()}blockCount=0}
function addInstanced(type,arr){if(!arr.length)return;const mesh=new THREE.InstancedMesh(cube,mats[type],arr.length);arr.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;world.add(mesh);blockCount+=arr.length}
function build(seed){
 clear();const rand=rngFor(hash(seed)),size=48,half=size/2,sets={grass:[],dirt:[],stone:[],sand:[],wood:[],leaves:[]};
 for(let x=-half;x<half;x++)for(let z=-half;z<half;z++){
  const h=Math.max(2,Math.min(14,Math.round(6+noise(x,z)+(rand()-.5)*1.3)));
  for(let y=0;y<h;y++){const type=y===h-1?(h<5?'sand':'grass'):(y>h-4?'dirt':'stone');sets[type].push(new THREE.Matrix4().makeTranslation(x,y,z))}
  if($('#treesToggle').checked&&rand()>.989&&h>5&&Math.abs(x)>4&&Math.abs(z)>4){
   for(let y=0;y<4;y++)sets.wood.push(new THREE.Matrix4().makeTranslation(x,h+y,z));
   for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=2;dy<=4;dy++)
    if(Math.abs(dx)+Math.abs(dz)+(dy===4?1:0)<=4&&rand()>.12)sets.leaves.push(new THREE.Matrix4().makeTranslation(x+dx,h+dy,z+dz));
  }
 }
 Object.entries(sets).forEach(([k,v])=>addInstanced(k,v));
 if($('#waterToggle').checked){water=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshStandardMaterial({color:0x438ec0,transparent:true,opacity:.42,roughness:.25}));water.rotation.x=-Math.PI/2;water.position.y=3.45;world.add(water)}
 if($('#gridToggle').checked){grid=new THREE.GridHelper(size,size,0x53657c,0x53657c);grid.position.y=3.48;world.add(grid)}
 if($('#chunkToggle').checked){chunkGroup=new THREE.Group();const lineMat=new THREE.LineBasicMaterial({color:0x263b57,transparent:true,opacity:.55});for(let n=-48;n<=48;n+=16){const pts=[new THREE.Vector3(n,3.5,-48),new THREE.Vector3(n,3.5,48),new THREE.Vector3(-48,3.5,n),new THREE.Vector3(48,3.5,n)];for(let i=0;i<4;i+=2){const geo=new THREE.BufferGeometry().setFromPoints(pts.slice(i,i+2));chunkGroup.add(new THREE.Line(geo,lineMat))}}world.add(chunkGroup)}
 $('#blocksInfo').textContent=blockCount.toLocaleString('tr-TR')+' BLOK';$('#seedInfo').textContent='SEED: '+seed;$('#editionInfo').textContent=$('#edition').value.toUpperCase()+' EDITION';
}
async function generate(){
 const seed=$('#seed').value.trim()||'0';
 $('#loader').classList.add('show');
 requestAnimationFrame(async()=>{
  build(seed);
  $('#biomeInfo').textContent='Sorgulanıyor…';
  if($('#edition').value==='java'){
   try {
    biomeEngine=await loadCubiomes();
    biomeEngine.init(seed,$('#version').value);
    const id=biomeEngine.biomeAt(Number($('#jumpX').value)||0,64,Number($('#jumpZ').value)||0);
    $('#biomeInfo').textContent=biomeName(id)+' · ID '+id;
    $('#engineNotice').textContent='Cubiomes WASM etkin: Java biyom sorgusu gerçek Cubiomes algoritmasını kullanıyor. 3D blok arazi, mağaralar ve yapı yerleşimleri henüz gerçek Minecraft worldgen değildir.';
   } catch(err) {
    biomeEngine=null;
    $('#biomeInfo').textContent='WASM kurulmamış';
    $('#engineNotice').textContent='Cubiomes WASM dosyası bulunamadı. scripts/build-wasm.sh ile derleyin. Mevcut 3D arazi görsel prototiptir; yapı ve gerçek chunk motoru henüz bağlı değildir.';
   }
  } else {
   biomeEngine=null;
   $('#biomeInfo').textContent='Bedrock motoru henüz hazır değil';
   $('#engineNotice').textContent='Bedrock sürüm doğruluğu için ayrı worldgen uygulaması gerekiyor. Şu an Bedrock seçimi yalnızca arayüz bilgisidir; gerçek Bedrock biyom/terrain sonucu üretmez.';
  }
  $('#loader').classList.remove('show');
 });
}
$('#generate').addEventListener('click',generate);$('#seed').addEventListener('keydown',e=>{if(e.key==='Enter')generate()});
$('#random').addEventListener('click',()=>{$('#seed').value=String(Math.floor(Math.random()*4294967296));generate()});
['#waterToggle','#chunkToggle','#gridToggle','#treesToggle'].forEach(id=>$(id).addEventListener('change',generate));
$('#edition').addEventListener('change',()=>{ $('#editionInfo').textContent=$('#edition').value.toUpperCase()+' EDITION'; generate(); });
$('#version').addEventListener('change',generate);
$('#reset').addEventListener('click',()=>{camera.position.set(34,34,40);controls.target.set(0,4,0);controls.update()});
$('#fullscreen').addEventListener('click',()=>!document.fullscreenElement?mount.requestFullscreen?.():document.exitFullscreen?.());
$('#jump').addEventListener('click',()=>{const x=Number($('#jumpX').value)||0,z=Number($('#jumpZ').value)||0;controls.target.set(x,4,z);camera.position.set(x+34,34,z+40);controls.update();$('#cx').textContent=x;$('#cz').textContent=z;if(biomeEngine){const id=biomeEngine.biomeAt(x,64,z);$('#biomeInfo').textContent=biomeName(id)+' · ID '+id;}});
renderer.domElement.addEventListener('pointermove',e=>{const r=renderer.domElement.getBoundingClientRect();const x=Math.round((e.clientX-r.left)/r.width*48-24),z=Math.round((e.clientY-r.top)/r.height*48-24);$('#cx').textContent=x;$('#cz').textContent=z});
new ResizeObserver(()=>{const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}).observe(mount);
function loop(){requestAnimationFrame(loop);controls.update();renderer.render(scene,camera)}generate();loop();
