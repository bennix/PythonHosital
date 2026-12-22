// Each run owns a new interpreter, with local console input and no server.
self.onmessage=async({data:{source,tests,url,inputs,buffer}})=>{
  let out='',n=0,ready=false
  const decoder=new TextDecoder()
  const log=bytes=>{
    if(out.length<4096){
      out+=decoder.decode(bytes,{stream:true})
      if(out.length>=4096)out=out.slice(0,4096)+'…'
    }
  }
  try{
    const mp=await loadMicroPython({url,linebuffer:false,stdout:log,stderr:log,stdin:()=>null})
    mp.runPython("scope = {'__name__': '__main__'}\ndef matches(x, y):\n    if type(x) != type(y):\n        return type(x) in (int, float) and type(y) in (int, float) and abs(x-y)<0.00001\n    return x == y")
    // Match Python's stable sorted() when multiple patients share a sort key.
    mp.runPython([
      "def stable_sorted(values, *, key=None, reverse=False):",
      "    indexed = list(enumerate(values))",
      "    def rank(pair):",
      "        i, x = pair",
      "        return (key(x) if key is not None else x, -i if reverse else i)",
      "    return [x for i, x in sorted(indexed, key=rank, reverse=reverse)]",
      "scope['sorted'] = stable_sorted"
    ].join('\n'))
    if(!tests.length||inputs){
      const lines=inputs?inputs.replace(/\r/g,'').split('\n'):[]
      mp.registerJsModule('hospital_io',{readline(prompt){
        let line
        if(lines.length)line=lines.shift()
        else if(buffer){
          // The interpreter stays on the same Python stack while the UI accepts a line.
          const flag=new Int32Array(buffer,0,1)
          Atomics.store(flag,0,0)
          self.postMessage({ask:true,out,prompt:String(prompt).slice(0,500)})
          Atomics.wait(flag,0,0)
          const size=Atomics.load(flag,0)-1
          if(size<0)return null
          line=new TextDecoder().decode(new Uint8Array(buffer,4,size).slice())
        }else return null
        out=(out+prompt+line+'\n').slice(0,4096)
        return line
      }})
      mp.runPython([
        "import hospital_io",
        "def read_line(prompt=''):",
        "    line = hospital_io.readline(str(prompt))",
        "    if line is None: raise EOFError('No more lines for input()')",
        "    return line",
        "scope['input'] = read_line"
      ].join('\n'))
    }
    ready=true
    mp.runPython('exec('+JSON.stringify(source)+', scope)')
    for(const [args,want,fn='cure'] of tests){
      mp.runPython("got = scope['"+fn+"']("+args+")")
      mp.runPython('passed = matches(got, '+want+')\nactual = repr(got)[:300]')
      if(!mp.globals.get('passed')){
        return self.postMessage({ok:false,n,out,got:mp.globals.get('actual')})
      }
      n++
    }
    self.postMessage({ok:true,n,out})
  }catch(e){
    self.postMessage({ok:false,n,out,system:!ready,error:String(e).slice(-500)})
  }
}
