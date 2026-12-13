import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makeCourse} from './courses.mjs'

const boards=JSON.parse(readFileSync(new URL('./levels.json',import.meta.url)))
for(const [index,board] of boards.entries()){
  const level=index+1
  test('Level '+(level+1)+' has a clear route and punishes missed turns and straight runs',()=>{
    const {route,lines,holes,markers,checkpoints}=makeCourse(board,level)
    const radius=.343+level*.014
    assert.equal(holes.length,19+level*3)
    assert.equal(markers.length,19)
    assert.equal(checkpoints.length,3-level)
    assert.ok(checkpoints.every(i=>markers.includes(i)))
    for(let i=1;i<route.length;i++){
      const [a,b]=route[i-1], [c,d]=route[i]
      for(let k=0;k<=100;k++){
        const x=a+(c-a)*k/100,z=b+(d-b)*k/100
        for(const [hx,hz] of holes)assert.ok(Math.hypot(hx-x,hz-z)>radius,'route crosses a hole')
        for(const [vertical,fixed,...spans] of lines){
          const [u,v]=vertical?[x,z]:[z,x]
          for(let j=0;j<spans.length;j+=2){
            const gap=Math.max(0,spans[j]-v-.045,v-spans[j+1]-.045)
            assert.ok(Math.hypot(Math.max(0,Math.abs(u-fixed)-.0575),gap)>.253,'route hits a wall')
          }
        }
      }
    }
    for(const [i,[x,z]] of holes.entries()){
      for(const [a,b] of holes.slice(i+1))assert.ok(Math.hypot(a-x,b-z)>radius*2)
      // An uncorrected run down a lane or through a bend must enter the fall radius.
      const dx=Math.abs(x%1.625-.8125),dz=Math.abs(z%1.6-.8)
      assert.ok(Math.min(dx,dz)<radius-.035)
    }
  })
}
