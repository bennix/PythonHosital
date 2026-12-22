// A single first-visit reload enables blocking input() in the dedicated Python worker.
window.readyToPlay = (async () => {
  if (location.protocol==='file:' || !('serviceWorker' in navigator) || !isSecureContext || self !== top) return
  try {
    const registration = await navigator.serviceWorker.register('./isolation.js')
    if (crossOriginIsolated || navigator.serviceWorker.controller?.scriptURL === new URL('isolation.js',location.href).href) return
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller || navigator.serviceWorker.controller.scriptURL !== new URL('isolation.js',location.href).href) {
      await Promise.race([
        new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, {once:true})),
        new Promise(resolve => setTimeout(resolve, 900))
      ])
    }
    const flag='python-hospital-initialized'
    if (registration.active && !sessionStorage.getItem(flag) && !window.startedPlaying) {
      sessionStorage.setItem(flag, '1')
      location.reload()
    }
  } catch { /* Private browsing may only support pre-filled input. */ }
})()
