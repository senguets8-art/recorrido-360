import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const code = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = code.indexOf('function startReplaceScene(');
const end = code.indexOf('\nasync function removeScene(', start);
assert.ok(start >= 0 && end > start, 'Reemplazo de escenas no encontrado');
const scene = {
 id:'panorama-1',assetId:'old-image',originalName:'antes.jpg',title:'Sala principal',type:'360',initialYaw:22,initialPitch:-5,
 hotspots:[
  {id:'spot-1',kind:'web',url:'https://facebook.com/',iconAssetId:'icon-123',yaw:23.5,pitch:-8.2},
  {id:'spot-2',kind:'link',target:'otra-escena',yaw:-80,pitch:12},
 ]
};
const inbound = {id:'otra-escena',assetId:'other',hotspots:[{id:'incoming',kind:'link',target:scene.id,x:44,y:55}]};
const data = {scenes:[scene,inbound]};
const saved = new Map([['old-image',true]]);
const notices=[];
const confirmed=[];
let currentId='otra-escena',pendingSceneReplacementId=null,replacementInProgress=false,activeTool='move',selectedSpotId=null;
let failCommit=false, idCounter=0, lastFile='';
const picker={value:'',click(){this.clicked=true}};
const ctx={
 data, pendingSceneReplacementId,replacementInProgress, currentId,selectedSpotId,activeTool,
 $:id=>id==='replaceImageInput'?picker:null,
 uid:()=>`new-asset-${++idCounter}`,
 notify:m=>notices.push(m),status:m=>notices.push(m),
 getDimensions:async f=>f.dimensions,
 isImageFile:f=>f.name.endsWith('.jpg')&&f.type==='image/jpeg',
 confirm:m=>{confirmed.push(m);return true},
 saveAsset:async(id,blob,name)=>{saved.set(id,{blob,name});lastFile=name},
 deleteAsset:async(id)=>{saved.delete(id)},
 transact:async(_store,_mode,fn)=>{const r=fn({put(d){if(failCommit)throw Error('Sin espacio');return d}});return r},
 clone:d=>JSON.parse(JSON.stringify(d)),
 clearTimeout(){},saveTimeout:null,
 renderEverything(){},
};
vm.createContext(ctx);
vm.runInContext(code.slice(start,end),ctx);
const before=JSON.parse(JSON.stringify(scene));
const inboundBefore=JSON.parse(JSON.stringify(inbound));
vm.runInContext('startReplaceScene("panorama-1")',ctx);
assert.equal(vm.runInContext('pendingSceneReplacementId',ctx),'panorama-1');
assert.ok(picker.clicked);
// Another scene may become selected while the file dialog is open.
const result=await vm.runInContext('replaceScenePhoto({name:"despues.jpg",type:"image/jpeg",dimensions:{w:4000,h:2000}}, "panorama-1")',ctx);
assert.equal(scene.id,before.id);
assert.equal(scene.assetId,'new-asset-1');
assert.deepEqual(scene.hotspots,before.hotspots);
assert.equal(scene.initialYaw,before.initialYaw);
assert.equal(scene.initialPitch,before.initialPitch);
assert.equal(scene.type,before.type);
assert.equal(scene.title,before.title);
assert.deepEqual(inbound,inboundBefore);
assert.equal(lastFile,'despues.jpg');
assert.ok(!saved.has('old-image'));
assert.ok(notices.join(' ').includes('Se conservaron 2 hotspot(s) y 1 enlace(s)'));
// A rejected storage commit must retain the existing scene and hotspots.
const goodAsset=scene.assetId, goodName=scene.originalName;
failCommit=true;
await assert.rejects(vm.runInContext('replaceScenePhoto({name:"fallo.jpg",type:"image/jpeg",dimensions:{w:4000,h:2000}}, "panorama-1")',ctx));
assert.equal(scene.assetId,goodAsset);
assert.equal(scene.originalName,goodName);
assert.deepEqual(scene.hotspots,before.hotspots);
assert.ok(saved.has(goodAsset));
assert.ok(!saved.has('new-asset-2'));
console.log('OK: sustituye archivo, mantiene puntos e iconos, preserva enlaces de entrada, conserva orientación y revierte ante fallos.');
