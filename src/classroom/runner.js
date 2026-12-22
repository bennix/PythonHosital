'use strict'
const PythonLab=(()=>{
  const workerUrl=URL.createObjectURL(new Blob([__RUNTIME__],{type:'text/javascript'}))
  const url=__WASM__
  const interactive=typeof SharedArrayBuffer!=='undefined'&&self.crossOriginIsolated
  function run(source,tests=[],options={}){
    return new Promise(resolve=>{
      const {signal,read,inputs=''}=options
      let worker,timer,done=false
      const finish=r=>{
        if(done)return
        done=true
        clearTimeout(timer)
        worker?.terminate()
        signal?.removeEventListener('abort',stop)
        resolve(r)
      }
      const stop=()=>finish({ok:false,stopped:true})
      const arm=()=>{timer=setTimeout(()=>finish({ok:false,timeout:true}),4000)}
      try{
        if(signal?.aborted)return stop()
        signal?.addEventListener('abort',stop,{once:true})
        const buffer=interactive&&read?new SharedArrayBuffer(16388):null
        worker=new Worker(workerUrl)
        worker.onerror=e=>finish({ok:false,system:true,error:e.message})
        worker.onmessage=e=>{
          const r=e.data
          if(r?.ask!==true)return finish(r)
          if(!buffer||done)return
          clearTimeout(timer)
          read(r.out,r.prompt,value=>{
            if(done)return
            const flag=new Int32Array(buffer,0,1)
            const bytes=value===null?null:new TextEncoder().encode(value.slice(0,4000))
            if(bytes)new Uint8Array(buffer,4).set(bytes)
            arm()
            Atomics.store(flag,0,bytes?bytes.length+1:-1)
            Atomics.notify(flag,0)
          })
        }
        arm()
        worker.postMessage({url,source,tests,inputs,buffer})
      }catch(e){finish({ok:false,system:true,error:String(e)})}
    })
  }
  return {run,interactive}
})()
