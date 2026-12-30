const assert = require('node:assert/strict')
const fs = require('fs')
const vm = require('vm')
;(async()=>{
for(const agreed of [false,true]){
 let intro
 const calls=[]
 const postMessage=({act})=>{calls.push(act);if(act==='state')return {agreed}}
 const Intro={start:x=>intro=x,el:(...args)=>args,link:(...args)=>args,know:x=>x}
 await vm.runInNewContext(fs.readFileSync('welcome/steps.js','utf8'),{Intro,window:{webkit:{messageHandlers:{zip:{postMessage}}}}})
 assert.deepEqual(Array.from(intro.steps,s=>s.id),['meet','how','promise','sent','done'])
 for(const s of intro.steps){
  assert(fs.existsSync('welcome/zip/'+s.move+'.webp'))
  s.card?.()
 }
 const promise=intro.steps[2]
 assert.equal(promise.locked(),!agreed)
 assert.equal(promise.disabled(),!agreed)
 assert.deepEqual(calls,['state'])
}
console.log('PASS • initial and replay states, lock, no automatic consent, animation assets')
})()
