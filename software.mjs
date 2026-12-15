// Compatibility rasterizer for a browser without GPU access. Draws the same indexed meshes.
import {mm,camera,clamp} from './geometry.mjs'
import {transforms} from './scene.mjs'
export function software(canvas,model,img){
 const ctx=canvas.getContext('2d',{alpha:false}),atlas=document.createElement('canvas')
 atlas.width=img.width;atlas.height=img.height
 const ink=atlas.getContext('2d');ink.drawImage(img,0,0)
 const bitmap=ink.getImageData(0,0,img.width,img.height).data
 let w,h,pixels,ids,zbuf,stamp=0,limit=900,groups=[]
 const {vertices:v,indices:f}=model,n=v.length/13
 const pts=new Float32Array(n*6),seen=new Int32Array(n)
 function project(i,m,a,hot,x,y,W,H){
  if(seen[i]===stamp)return
  seen[i]=stamp
  let k=i*13,j=i*6,u=v[k],b=v[k+1],c=v[k+2],z=m[3]*u+m[7]*b+m[11]*c+m[15]
  pts[j]=x+W*.5*(1+(m[0]*u+m[4]*b+m[8]*c+m[12])/z)
  pts[j+1]=y+H*.5*(1-(m[1]*u+m[5]*b+m[9]*c+m[13])/z)
  pts[j+2]=1/z
  let nx=v[k+3],ny=v[k+4],nz=v[k+5]
  let up=a[1]*nx+a[5]*ny+a[9]*nz,side=a[0]*nx+a[4]*ny+a[8]*nz
  let met=v[k+10]===1,t=Math.abs(.81*up-.43*side+.38*nz)
  let l=met?.52+.7*t:.71+.34*t
  let p=met?.34*Math.pow(t,11):.09*Math.pow(t,7)
  const r=hot?.38:0
  pts[j+3]=255*((1-r)*(v[k+6]*l+p)+r)
  pts[j+4]=255*((1-r)*(v[k+7]*l+p)+.19*r)
  pts[j+5]=255*((1-r)*(v[k+8]*l+p)+.1*r)
 }
 function triangle(i,j,k,group,a){
  let A=i*6,B=j*6,C=k*6,ax=pts[A],ay=pts[A+1],bx=pts[B],by=pts[B+1],cx=pts[C],cy=pts[C+1]
  if(pts[A+2]<=0||pts[B+2]<=0||pts[C+2]<=0)return
  let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)))
  let y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy)))
  if(x1<x0||y1<y0)return
  let div=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
  if(Math.abs(div)<.01)return
  let du=(by-cy)/div,dv=(cy-ay)/div,kind=v[13*i+10],pix=pixels.data
  for(let y=y0;y<=y1;y++){
   let l=du*(x0-cx)+(cx-bx)*(y-cy)/div,s=dv*(x0-cx)+(ax-cx)*(y-cy)/div
   for(let x=x0;x<=x1;x++,l+=du,s+=dv){
    let t=1-l-s;if(l<0||s<0||t<0)continue
    let pos=y*w+x,depth=pts[A+2]*l+pts[B+2]*s+pts[C+2]*t
    if(zbuf[pos]>depth)continue
    let r,g,b,alpha=a
    if(kind===5||kind===4){
     let u=v[i*13+11]*l+v[j*13+11]*s+v[k*13+11]*t,q=v[i*13+12]*l+v[j*13+12]*s+v[k*13+12]*t
     if(kind===5){alpha*=Math.max(0,1-(2*u-1)**2-(2*q-1)**2)**2;r=g=b=25}
     else{
      let off=((q*img.height|0)*img.width+(u*img.width|0))*4
      if(bitmap[off+3]<100)continue
      r=bitmap[off];g=bitmap[off+1];b=bitmap[off+2]
     }
    }else{
     r=l*pts[A+3]+s*pts[B+3]+t*pts[C+3];g=l*pts[A+4]+s*pts[B+4]+t*pts[C+4];b=l*pts[A+5]+s*pts[B+5]+t*pts[C+5]
    }
    if(kind!==5){zbuf[pos]=depth;ids[pos]=group}
    pos*=4
    pix[pos]=r*alpha+pix[pos]*(1-alpha);pix[pos+1]=g*alpha+pix[pos+1]*(1-alpha);pix[pos+2]=b*alpha+pix[pos+2]*(1-alpha)
   }
  }
 }
 function batch(cam0,arr,x,y,W,H){
  stamp++
  for(let q=0;q<arr.length;q++){
   const {p,matrix:a,hot,alpha}=arr[q],m=mm(cam0.vp,a)
   for(let l=p.start;l<p.start+p.count;l+=3){
    let i=f[l],j=f[l+1],k=f[l+2]
    project(i,m,a,hot,x,y,W,H);project(j,m,a,hot,x,y,W,H);project(k,m,a,hot,x,y,W,H)
    triangle(i,j,k,q+1,alpha)
   }
  }
 }
 return {
  cpu:true,quality(q){limit=({Auto:900,Performance:540,Balanced:900,Ultra:1400})[q]},
  adapt(rate){if(rate<12&&limit===900)limit=680},
  render(cam,state,rect){
   let sc=Math.min(1,limit/Math.max(innerWidth,innerHeight)),W=Math.round(innerWidth*sc),H=Math.round(innerHeight*sc)
   if(W!==w||H!==h){canvas.width=w=W;canvas.height=h=H;pixels=ctx.createImageData(w,h);ids=new Uint16Array(w*h);zbuf=new Float32Array(w*h)}
   new Uint32Array(pixels.data.buffer).fill(0xfff6f8f8);ids.fill(0);zbuf.fill(0)
   groups=transforms(model,state);batch(cam,groups,0,0,w,h)
   if(rect&&rect.height){
    const c=camera({at:[0,.11,-.041],az:-.481,el:.385,span:Math.max(.39,.213*rect.height/rect.width),lens:2.6},rect.width/rect.height)
    zbuf.fill(0);batch(c,transforms(model,{...state,pedal:true}),rect.x*sc,rect.y*sc,rect.width*sc,rect.height*sc)
   }
   ctx.putImageData(pixels,0,0);return groups
  },
  pick(x,y){return groups[ids[Math.floor(y*h/innerHeight)*w+Math.floor(x*w/innerWidth)]-1]?.p},
  destroy(){pixels=zbuf=ids=null}
 }
}
