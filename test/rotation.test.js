const test=require('node:test')
const assert=require('node:assert/strict')
const H=require('../src/sim')
const A=require('../src/classroom/engine')

function clinic(dir=0){
  const s=A.create()
  for(const [type,x,y,face] of [['desk',8,14,0],['gp',0,8,1],['drug',7,4,dir]]){
    assert.equal(H.build(s,{type,x,y,dir:face}),'')
    assert.equal(H.hire(s,H.rooms[type][2],s.rooms.at(-1).id),'')
  }
  return s
}

for(const dir of [0,2,3,1]){
  test('Walk through the visible door, both ways '+H.arrow(dir),()=>{
    const s=clinic(dir),r=s.rooms[2]
    const expected=[{x:9,y:9},{x:12,y:6},{x:6,y:6},{x:9,y:3}][dir]
    assert.deepEqual(H.openDoor(r),expected)
    assert.equal(H.wallSide(r),[0,1,3,2][dir])
    const hint=H.previewRoute(s,r)
    assert.deepEqual(hint.at(-2),expected)
    const visits=[]
    for(let i=0;i<1600;i++){
      H.tick(s,.05)
      const p=s.patients[0]
      if(!p)continue
      if(p.room===r.id&&p.mode==='enter'&&!visits.length){
        visits.push(p.id)
        assert.deepEqual(p.path.at(-2),H.door(r,2))
      }
      if(p.mode==='consult'){
        assert.equal(p.room,r.id)
        assert.ok(H.rotateRoom(s,r))
        assert.ok(A.settle(s,p.card,true).fee>0)
      }
      if(p.mode==='exit'&&p.room===r.id){
        assert.deepEqual(p.path.at(-1),expected)
        visits.push(p.id)
        break
      }
    }
    assert.equal(visits.length,2)
    assert.equal(visits[0],visits[1])
  })
}
test('Rotate and save a staffed clinic without moving its plot or charging money',()=>{
  let s=clinic(),cash=s.cash
  const angles=[]
  for(let i=0;i<4;i++){
    const r=s.rooms[2]
    assert.equal(H.rotateRoom(s,r),'')
    s=A.resume(H.rebuild(JSON.parse(JSON.stringify(s))))
    const next=s.rooms[2],a=H.worker(s,next)
    angles.push(next.dir)
    assert.deepEqual([next.x,next.y,s.cash],[7,4,cash])
    assert.deepEqual({x:a.x,y:a.y},H.roomPoint(next,1.15,2.06))
  }
  assert.deepEqual(angles,[2,3,1,0])
})
test('Replan a live walk when a fixture changes the route or the clinic turns',()=>{
  const s=clinic()
  for(let i=0;i<1200;i++){
    H.tick(s,.05)
    const p=s.patients[0]
    if(p?.mode!=='walk'||p.room!==s.rooms[2].id||p.path.length<5)continue
    const r=s.rooms[2],tile=p.path.find((pos,j)=>j>=2&&!H.check(s,{type:'plant',...pos}))
    assert.ok(tile)
    assert.equal(H.build(s,{type:'plant',...tile}),'')
    assert.ok(!p.path.some(pos=>pos.x===tile.x&&pos.y===tile.y))
    assert.equal(H.rotateRoom(s,r),'')
    assert.deepEqual(p.spot,H.openDoor(r))
    assert.ok(A.fastForward(s))
    assert.equal(A.pending(s).id,p.id)
    return
  }
  assert.fail('No specialist approach')
})
test('Reject blocked doors, keep the existing way out, and never route through a wall',()=>{
  const s=clinic(),r=s.rooms[2]
  for(const dir of [1,2,3])assert.equal(H.build(s,{type:'plant',...H.openDoor({...r,dir})}),'')
  assert.ok(H.rotateRoom(s,r))
  assert.equal(r.dir,0)
  assert.ok(H.check(s,{type:'plant',...H.openDoor(r)}))
  assert.equal(H.pathTo(s,H.entry,H.door(r,2)),null)
  assert.ok(A.fastForward(s))
})
