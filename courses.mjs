// Each step crosses one opening in the 8 by 5 grid. L/R put a hole
// to the left/right of travel. T catches overshoot at the start of a turn.
const directions = {R:[1,0], D:[0,1], L:[-1,0], U:[0,-1]}
const width=13/8, depth=8/5

export function makeCourse({steps,hazards,checkpoints},level) {
  const cells=[[0,0]], route=[], holes=[], markers=[], lines=[]
  const moves=Array.from(steps, letter=>directions[letter])
  const index=new Map([['0,0',0]])
  for(const [dx,dz] of moves) {
    const [x,z]=cells.at(-1)
    const cell=[x+dx,z+dz]
    index.set(cell.join(),cells.length)
    cells.push(cell)
  }
  // Only consecutive cells connect. Merge adjoining walls into single rails.
  for(const vertical of [0,1]) {
    const [rows,cols]=vertical?[8,5]:[5,8]
    const unit=vertical?depth:width
    for(let j=1;j<rows;j++) {
      const spans=[]
      const position=(i,k)=>index.get((vertical?[k,i]:[i,k]).join())
      for(let i=0;i<cols;i++) {
        if(Math.abs(position(i,j)-position(i,j-1))===1)continue
        if(spans.at(-1)===i*unit)spans[spans.length-1]=(i+1)*unit
        else spans.push(i*unit,(i+1)*unit)
      }
      if(spans.length)lines.push([vertical,j*(vertical?width:depth),...spans])
    }
  }
  const offset=[0,.25,.21,.165][level]
  const bypass=[0,.29,.325,.35][level]
  for(let i=0;i<cells.length;i++) {
    const [cx,cz]=cells[i], x=(cx+.5)*width, z=(cz+.5)*depth
    const [dx,dz]=moves[i]||[0,0]
    const type=hazards[i]
    if(i>0 && i%2===0)markers.push(route.length)
    if(type==='T') {
      const [px,pz]=moves[i-1]
      holes.push([x+.31*px-.14*dx,z+.31*pz-.14*dz])
      route.push([x-.24*px+.16*dx,z-.24*pz+.16*dz])
    } else route.push([x,z])
    if(type==='L'||type==='R') {
      const side=type==='L'?1:-1
      const mx=x+dx*width/2,mz=z+dz*depth/2
      holes.push([mx+side*dz*offset,mz-side*dx*offset])
      route.push([mx-side*dz*bypass,mz+side*dx*bypass])
    }
  }
  return {route,holes,lines,markers,checkpoints:checkpoints.map(i=>markers[i/2-1])}
}
