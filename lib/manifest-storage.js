import {put, issueSignedToken, presignUrl} from '@vercel/blob';

// El método directo es el más económico; el enlace firmado es una segunda vía
// cuando Vercel rechaza una operación put() del servidor.
export function safeBlobError(error){
 const name=String(error?.name||'Error').slice(0,65);
 const code=String(error?.code||'').slice(0,80);
 const status=Number(error?.status||error?.statusCode||0)||null;
 let message=String(error?.message||'Error desconocido');
 for(const secret of [process.env.BLOB_READ_WRITE_TOKEN,process.env.NAVEGA_ADMIN_PASSWORD]){
  if(secret&&secret.length>7)message=message.split(secret).join('[oculto]');
 }
 message=message.replace(/https?:\/\/\S+/gi,'[enlace oculto]')
  .replace(/Bearer\s+[^\s]+/gi,'Bearer [oculto]')
  .replace(/vercel_blob_rw_[A-Za-z0-9._-]+/gi,'[token oculto]')
  .replace(/[A-Za-z0-9_-]{85,}/g,'[dato oculto]')
  .slice(0,360);
 return {name,...(code?{code}:{}),...(status?{status}:{}),message};
}

export class ManifestStorageError extends Error{
 constructor(first,second){
  super('Vercel Blob rechazó los dos métodos de guardado del recorrido.');
  this.name='ManifestStorageError';
  this.details={directo:safeBlobError(first),alternativo:safeBlobError(second)};
 }
}

export async function saveJsonManifest(pathname,data){
 const payload=typeof data==='string'?data:JSON.stringify(data);
 try {
  const file=await put(pathname,payload,{access:'public',contentType:'application/json',addRandomSuffix:false});
  return {method:'directo',url:file?.url||null};
 } catch(first){
  console.warn('[Navega360 JSON: put directo no funcionó]',safeBlobError(first));
  try{
   // La fotografía ya se sube por URL firmada; reutilizamos ese mecanismo
   // para guardar el manifiesto pequeño sin exponer credenciales al navegador.
   const validUntil=Date.now()+2*60*1000;
   const token=await issueSignedToken({pathname,operations:['put'],validUntil,
    allowedContentTypes:['application/json'],maximumSizeInBytes:Buffer.byteLength(payload,'utf8')+128});
   const signed=await presignUrl(token,{pathname,operation:'put',validUntil,access:'public',contentType:'application/json'});
   if(!signed?.presignedUrl)throw new Error('Vercel no devolvió una URL firmada para el JSON.');
   const response=await fetch(signed.presignedUrl,{method:'PUT',headers:{'Content-Type':'application/json'},body:payload});
   if(!response.ok)throw Object.assign(new Error(`Vercel rechazó el archivo JSON (HTTP ${response.status}).`),{status:response.status});
   return {method:'firmado',url:null};
  }catch(second){
   console.error('[Navega360 JSON: fallaron ambos métodos]',{directo:safeBlobError(first),alternativo:safeBlobError(second)});
   throw new ManifestStorageError(first,second);
  }
 }
}
