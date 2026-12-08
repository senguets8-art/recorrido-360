/* Navega360 4.6: web publication media variants (no changes to editing originals). */
(() => {
'use strict';
const toBlob=(canvas,mime,quality)=>new Promise((resolve,reject)=>{
 try {canvas.toBlob(blob=>blob&&blob.size&&blob.type===mime?resolve(blob):reject(new Error('El navegador no pudo codificar en WebP.')) ,mime,quality);}catch(e){reject(e);}
});
async function decode(blob){
 if('createImageBitmap' in window){
  try {const bitmap=await createImageBitmap(blob,{imageOrientation:'from-image'});return {source:bitmap,width:bitmap.width,height:bitmap.height,close:()=>bitmap.close()};}catch(e){console.warn('[Navega360] createImageBitmap:',e);}
 }
 const url=URL.createObjectURL(blob),img=new Image();
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('No se pudo leer la imagen.'));img.src=url;});return {source:img,width:img.naturalWidth,height:img.naturalHeight,close:()=>{}};}finally{URL.revokeObjectURL(url);}
}
async function createVariants(file,type,quality='balanced'){
 if(!file || !file.type.startsWith('image/'))throw new Error('El archivo no es una fotografía compatible.');
 const presets={fast:4096,balanced:6144,detail:8192};
 const maxWidth=type==='360'?(presets[quality]||6144):Math.min(2400,presets[quality]||6144);
 const source=await decode(file);
 if(!source.width||!source.height){source.close();throw new Error('La imagen no contiene dimensiones válidas.');}
 const render=async(width,level)=>{
  let w=Math.max(1,Math.min(width,source.width));
  let h=Math.max(1,Math.round(w*source.height/source.width));
  // Limit per-canvas pixels for older phones and mobile GPUs.
  const maxPixels=32_000_000;
  if(w*h>maxPixels){const ratio=Math.sqrt(maxPixels/(w*h));w=Math.floor(w*ratio);h=Math.max(1,Math.round(h*ratio));}
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{alpha:type!=='360'});
  if(!ctx)throw new Error('No fue posible generar el lienzo de optimización.');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(source.source,0,0,w,h);
  const blob=await toBlob(canvas,'image/webp',level);
  canvas.width=canvas.height=1;
  return blob;
 };
 try{
  const main=await render(maxWidth,quality==='fast'?.74:quality==='detail'?.87:.81);
  const preview=await render(type==='360'?896:720,.70);
  const thumb=await render(300,.67);
  return {main,preview,thumb,dimensions:[source.width,source.height],publishedWidth:Math.min(maxWidth,source.width)};
 }finally{source.close();}
}
window.NavegaOptimizer={createVariants};
})();
