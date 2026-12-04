// Cubic splines share route placement and appearance. Handles are offsets in
// the anchor's local frame, so moving an anchor carries its tangents with it.
(()=>{
 const M=window.StudioModel;
 function autoHandles(points){
  return points.map((p,i)=>{
   const prev=points[i-1]||p,next=points[i+1]||p;
   const chord=M.sub(next,prev),length=Math.hypot(...chord);
   const direction=length?M.mul(chord,1/length):[0,0,0];
   return {in:M.mul(direction,-Math.hypot(...M.sub(p,prev))/3),out:M.mul(direction,Math.hypot(...M.sub(next,p))/3)};
  });
 }
 function segment(o,i){
  const a=o.points[i],b=o.points[i+1];
  return [a,M.add(a,o.splineHandles[i].out),M.add(b,o.splineHandles[i+1].in),b];
 }
 function point([a,b,c,d],t){
  const u=1-t;
  return a.map((v,i)=>u*u*u*v+3*u*u*t*b[i]+3*u*t*t*c[i]+t*t*t*d[i]);
 }
 // De Casteljau subdivision keeps both halves exactly on the original curve.
 function split(o,i){
  const [a,b,c,d]=segment(o,i),mid=(p,q)=>M.mul(M.add(p,q),.5);
  const ab=mid(a,b),bc=mid(b,c),cd=mid(c,d),left=mid(ab,bc),right=mid(bc,cd),p=mid(left,right);
  o.splineHandles[i].out=M.sub(ab,a);
  o.splineHandles[i+1].in=M.sub(cd,d);
  o.splineHandles.splice(i+1,0,{in:M.sub(left,p),out:M.sub(right,p)});
  o.points.splice(i+1,0,p);
  return i+1;
 }
 M.spline={autoHandles,segment,point,split};
})();
