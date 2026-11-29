import * as THREE from '../../node_modules/three/build/three.module.js';

// Trace both edges of each sesame twist once. The crumb, crust and underside
// reuse those rings, so an oblique camera cannot look through their join.
export function simitRing(mask,width,height,depth,crown){
  const steps=256,tau=2*Math.PI,edges=[];
  for(let i=0;i<steps;i++){
    const a=i*tau/steps,c=Math.cos(a),s=Math.sin(a);
    // Only the first and last opaque sample define this spoke, even if the
    // photographed crust has gaps between them.
    const opaque=j=>{
      const r=j/600;
      return mask.alpha(.5+r*c,.5+r*s*width/height)>=.78;
    };
    let first=40,last=325;
    while(first<=last&&!opaque(first))first++;
    while(last>first&&!opaque(last))last--;
    const inner=first<=last?first/600:1,outer=first<=last?last/600:0;
    edges.push([inner+.0015,outer-.0015]);
  }
  function boundaries(angle){
    const idx=(angle/tau+1)*steps,lo=Math.floor(idx),f=idx-lo;
    const a=edges[lo%steps],b=edges[(lo+1)%steps];
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  }
  function peak(f,a){
    if(!crown)return depth;
    const round=Math.pow(Math.max(0,Math.sin(Math.PI*f)),.66);
    return depth*(.15+round*(.78+.07*Math.sin(5*a+f*3.1)));
  }
  function topY(u,v){
    if(!crown)return depth;
    const x=u-.5,z=(v-.5)*height/width,angle=Math.atan2(z,x),[lo,hi]=boundaries(angle);
    const f=THREE.MathUtils.clamp((Math.hypot(x,z)-lo)/(hi-lo),0,1);
    return peak(f,angle);
  }
  function surface(rows,point,reverse=false){
    const count=(steps+1)*(rows+1);
    const positions=new THREE.BufferAttribute(new Float32Array(count*3),3);
    const uv=new THREE.BufferAttribute(new Float32Array(count*2),2);
    const indices=new Uint16Array(steps*rows*6);
    const stride=rows+1;
    const face=reverse?[0,1,stride,1,stride+1,stride]:[0,stride,1,1,stride,stride+1];
    let index=0;
    for(let i=0;i<=steps;i++){
      const angle=i*tau/steps,[lo,hi]=edges[i%steps];
      const c=Math.cos(angle),s=Math.sin(angle);
      for(let j=0;j<=rows;j++){
        const [r,y,wallV]=point(j/rows,lo,hi,angle);
        const x=r*width*c,z=r*width*s,a=i*stride+j;
        positions.setXYZ(a,x,y,z);
        if(wallV===undefined)uv.setXY(a,.5+x/width,.5-z/height);
        else uv.setXY(a,i/steps,wallV);
        if(i===steps||j===rows)continue;
        for(const corner of face)indices[index++]=a+corner;
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',positions);g.setAttribute('uv',uv);
    g.setIndex(new THREE.BufferAttribute(indices,1));g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let j=0;j<=rows;j++){
      const k=steps*(rows+1)+j;
      const v=new THREE.Vector3(n.getX(j)+n.getX(k),n.getY(j)+n.getY(k),n.getZ(j)+n.getZ(k)).normalize();
      n.setXYZ(j,v.x,v.y,v.z);n.setXYZ(k,v.x,v.y,v.z);
    }
    return g;
  }
  // Both walls round under the cut edge. Use a single indexed draw for the
  // two disconnected strips; no face spans the centre hole.
  const inset=crown?.0009:.009;
  function wall(inner){
    return surface(5,(f,lo,hi)=>{
      const dir=inner?1:-1,r=inner?lo:hi;
      const lip=-.0025*Math.sin(Math.PI*f);
      return [r+dir*(inset*f*f+lip),peak(inner?0:1,0)*(1-f),1-f];
    },inner);
  }
  const outer=wall(false),inner=wall(true);
  const offset=outer.attributes.position.count;
  for(const key of ['position','normal','uv']){
    const a=outer.attributes[key],b=inner.attributes[key];
    const joined=new Float32Array(a.array.length+b.array.length);
    joined.set(a.array);joined.set(b.array,a.array.length);
    outer.setAttribute(key,new THREE.BufferAttribute(joined,a.itemSize));
  }
  const indices=new Uint16Array(outer.index.count+inner.index.count);
  indices.set(outer.index.array);
  for(let i=0;i<inner.index.count;i++)indices[outer.index.count+i]=inner.index.array[i]+offset;
  outer.setIndex(new THREE.BufferAttribute(indices,1));
  inner.dispose();
  return {top:surface(crown?24:2,(f,lo,hi,a)=>[lo+(hi-lo)*f,peak(f,a)]),sides:outer,
    bottom:surface(crown?14:2,(f,lo,hi)=>[lo+inset+(hi-lo-inset*2)*f,0],true),topY};
}
