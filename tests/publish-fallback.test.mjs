import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../lib/manifest-storage.js',import.meta.url),'utf8');
const testable=source.replace("import {put, issueSignedToken, presignUrl} from '@vercel/blob';", 'const {put,issueSignedToken,presignUrl}=globalThis.__blobMocks;');

function mockDirect(doesFail){
 const calls={put:0,token:0,presign:0,fetch:0};
 globalThis.__blobMocks={
  put: async(name,body,config)=>{calls.put++;assert.equal(config.contentType,'application/json');if(doesFail)throw Object.assign(new Error('Error temporal del servidor Blob'),{code:'BlobUploadFailed'});return {url:'https://ejemplo.public.blob.vercel-storage.com/'+name};},
  issueSignedToken:async({pathname,operations,allowedContentTypes})=>{calls.token++;assert.deepEqual(operations,['put']);assert.deepEqual(allowedContentTypes,['application/json']);return 'simulated-signed-token';},
  presignUrl:async()=>{calls.presign++;return {presignedUrl:'https://example.invalid/signed-put'};}
 };
 const old=globalThis.fetch;
 globalThis.fetch=async(_url,opt)=>{calls.fetch++;assert.equal(opt.method,'PUT');assert.equal(opt.headers['Content-Type'],'application/json');return {ok:true,status:200};};
 return {calls,undo:()=>{globalThis.fetch=old;delete globalThis.__blobMocks;}};
}

// Importar fresh por caso sin dependencia real del SDK.
async function getModule(){return import('data:text/javascript;base64,'+Buffer.from(testable).toString('base64')+'#'+Math.random());}
let m=mockDirect(false),mod=await getModule();
let result=await mod.saveJsonManifest('tours/test-123456/snapshots/1.json',{title:'prueba'});
assert.equal(result.method,'directo');assert.equal(m.calls.put,1);assert.equal(m.calls.fetch,0);m.undo();

m=mockDirect(true);mod=await getModule();
result=await mod.saveJsonManifest('tours/test-123456/snapshots/2.json',{title:'prueba'});
assert.equal(result.method,'firmado');assert.equal(m.calls.put,1);assert.equal(m.calls.token,1);assert.equal(m.calls.fetch,1);m.undo();

m=mockDirect(true);globalThis.fetch=async()=>({ok:false,status:403});mod=await getModule();
await assert.rejects(mod.saveJsonManifest('tours/test-123456/snapshots/3.json','{}'),e=>{
 assert.equal(e.name,'ManifestStorageError');assert.equal(e.details.alternativo.status,403);assert.equal(e.details.directo.code,'BlobUploadFailed');return true;
});m.undo();
console.log('OK: manifiesto directo, recuperación mediante URL firmada y error HTTP detallado.');
