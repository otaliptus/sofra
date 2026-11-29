import * as THREE from '../../node_modules/three/build/three.module.js';

const rad=THREE.MathUtils.degToRad;
export const photoPresets={
  top:{yaw:0,pitch:90,lens:58,fill:.88},
  tilt:{yaw:-11,pitch:57,lens:55,fill:.88},
  low:{yaw:-16,pitch:26,lens:42,fill:.91},
  corner:{yaw:46,pitch:39,lens:48,fill:.88}
};
export function presetPose(id){
  const p=photoPresets[id];return {yaw:rad(p.yaw),elevation:rad(p.pitch)};
}
export function aimCamera(camera,orbit,target,distance){
  const {yaw,elevation}=orbit,cos=Math.cos(elevation),sin=Math.sin(elevation);
  camera.up.set(-Math.sin(yaw)*sin,cos,-Math.cos(yaw)*sin);
  camera.position.set(Math.sin(yaw)*cos,sin,Math.cos(yaw)*cos).multiplyScalar(distance).add(target);
  camera.lookAt(target);camera.updateMatrixWorld();
}
// Each axis reaches its extrema at opposite box corners. Project those
// extrema directly instead of transforming all eight corners on every orbit.
function projectedRange(boxes,x,y,z){
  let low=Infinity,high=-Infinity;
  for(const {min,max} of boxes){
    if(max.x<min.x||max.y<min.y||max.z<min.z)continue;
    const x0=x*min.x,x1=x*max.x,y0=y*min.y,y1=y*max.y,z0=z*min.z,z1=z*max.z;
    low=Math.min(low,Math.min(x0,x1)+Math.min(y0,y1)+Math.min(z0,z1));
    high=Math.max(high,Math.max(x0,x1)+Math.max(y0,y1)+Math.max(z0,z1));
  }
  return [low,high];
}
// Orbit the plate's centerline. A tall sandwich lifts the focus along that line.
export function fitEditorCamera(camera,orbit,boxes,width,height,plateRadius,maxFocusHeight,zoom=1){
  const {yaw,elevation}=orbit,sy=Math.sin(yaw),cy=Math.cos(yaw),s=Math.sin(elevation),c=Math.cos(elevation);
  const [left,right]=projectedRange(boxes,cy,0,-sy);
  const [bottom,highest]=projectedRange(boxes,-sy*s,c,-cy*s);
  const [back,front]=projectedRange(boxes,sy*c,s,cy*c);
  const rim=plateRadius*s,plateBottom=-rim-.037*c;
  const top=Math.max(rim+.025*c,highest);
  const halfWidth=Math.max(plateRadius,-left,right);
  const short=Math.min(width,height),margin=Math.min(short*.03,24),bottomMargin=Math.min(height*.17,62);
  const above=height/2-margin,belowFood=height/2-bottomMargin;
  // Individual edges must fit within the allowed lift. The full spans must fit
  // simultaneously, including space below the food for the editing controls.
  const unitsPerPixel=Math.max(
    2*plateRadius/(short*.94),
    halfWidth/(width/2-margin),
    Math.max(top-maxFocusHeight*c,-plateBottom)/above,
    -bottom/belowFood,
    (top-plateBottom)/(2*above),
    (top-bottom)/(above+belowFood)
  );
  const halfW=width*unitsPerPixel/(2*zoom),halfH=height*unitsPerPixel/(2*zoom);
  const focusY=Math.max(0,top-above*unitsPerPixel);
  camera.left=-halfW;camera.right=halfW;camera.top=focusY+halfH;camera.bottom=focusY-halfH;
  // The bottom ray must start above the cloth, even on a portrait phone at a low angle.
  const distance=Math.max(4,front+.5,-camera.bottom*c/s+.5);
  camera.far=Math.max(24,distance-Math.min(-plateRadius,back)+4,distance+(camera.top*c+.04)/s+1);
  camera.updateProjectionMatrix();
  aimCamera(camera,orbit,new THREE.Vector3(),distance);
}
// Fit the actual edible silhouettes to a square 36 mm gate. The displayed
// canvas has a different aspect ratio, so only its viewfinder is the film gate.
export function composePhoto(points,orbit,preset){
  const {lens,fill}=photoPresets[preset]||photoPresets.tilt;
  const tan=18/lens,{yaw,elevation}=orbit,cos=Math.cos(elevation),sin=Math.sin(elevation);
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const up=new THREE.Vector3(-Math.sin(yaw)*sin,cos,-Math.cos(yaw)*sin);
  const back=new THREE.Vector3(Math.sin(yaw)*cos,sin,Math.cos(yaw)*cos);
  // The fit reads the same projected silhouette three times. Store its
  // coordinates together and reuse the scratch points across all passes.
  const local=new Float64Array(points.length*3),bounds=new THREE.Box3(),point=new THREE.Vector3();
  let index=0;
  for(const p of points){
    point.set(right.dot(p),up.dot(p),back.dot(p));
    bounds.expandByPoint(point);point.toArray(local,index);index+=3;
  }
  const center=bounds.getCenter(point),screen=new THREE.Box2(),drift=new THREE.Vector2();
  let distance=0;
  for(let i=0;i<3;i++){
    distance=0;
    for(let j=0;j<local.length;j+=3){
      const extent=Math.max(Math.abs(local[j]-center.x),Math.abs(local[j+1]-center.y));
      distance=Math.max(distance,local[j+2]-center.z+extent/(tan*fill));
    }
    if(i===2)break;
    screen.makeEmpty();
    for(let j=0;j<local.length;j+=3){
      const scale=distance/(distance+center.z-local[j+2]);
      screen.expandByPoint(drift.set((local[j]-center.x)*scale,(local[j+1]-center.y)*scale));
    }
    screen.getCenter(drift);
    center.x+=drift.x;center.y+=drift.y;
  }
  const target=right.multiplyScalar(center.x).addScaledVector(up,center.y).addScaledVector(back,center.z);
  return {target,distance,tan};
}
