/* Service worker for the studio copy page only. Scope = that page, so it never controls the live page.
   Same offline rule as the live page's worker: HTML, JS, CSS and manifests network-first, offline falls back to the last copy.
   Uses its own cache name, reads only its own cache, and never clears any cache. Same-origin GET only. */
var C='cs-studio-copy-1';
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('message',function(e){if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET'||r.headers.has('range'))return;
  var u=new URL(r.url);if(u.origin!==self.location.origin)return;
  var fresh=r.mode==='navigate'||/\.(html|js|css|webmanifest|json)$/.test(u.pathname)||/\/$/.test(u.pathname);
  var net=fresh?fetch(r.mode==='navigate'?new Request(r.url,{cache:'no-cache',credentials:'same-origin',redirect:'follow'}):new Request(r,{cache:'no-cache'})):fetch(r);
  e.respondWith(net.then(function(res){
    if(res&&res.ok&&res.type==='basic'){var cp=res.clone();caches.open(C).then(function(c){return c.put(r,cp)}).catch(function(){})}
    return res;
  }).catch(function(err){
    return caches.open(C).then(function(c){return c.match(r).then(function(m){return m||c.match(r,{ignoreSearch:true})})}).then(function(m){if(m)return m;throw err});
  }));
});
function araSnap(){
  return new Promise(function(ok){
    try{
      var r=indexedDB.open('ara-notify',1);
      r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains('snap'))r.result.createObjectStore('snap')};
      r.onerror=function(){ok(null)};
      r.onsuccess=function(){
        var db=r.result, tx=db.transaction('snap','readonly'), q=tx.objectStore('snap').getAll();
        q.onsuccess=function(){ok(q.result||[])};
        q.onerror=function(){ok(null)};
      };
    }catch(e){ok(null)}
  });
}
self.addEventListener('notificationclick',function(e){
  var url=(e.notification.data&&e.notification.data.url)||new URL('./',self.location.href).href;
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(list){
    var path='';
    try{path=new URL(url,self.location.href).pathname}catch(err){}
    for(var i=0;i<list.length;i++){
      if(path&&list[i].url.indexOf(path)!==-1&&list[i].focus)return list[i].focus();
    }
    if(self.clients.openWindow)return self.clients.openWindow(url);
  }));
});
self.addEventListener('periodicsync',function(e){
  if(e.tag!=='ara-notify')return;
  e.waitUntil(araSnap().then(function(rows){
    if(!rows||!rows.length)return;
    var scope='';
    try{scope=new URL(self.registration.scope).pathname}catch(err){}
    var jobs=[];
    rows.forEach(function(rec){
      if(!rec||!rec.on||!rec.items||!rec.items.length||!rec.url)return;
      var path='';
      try{path=new URL(rec.url,self.location.href).pathname}catch(err){return}
      if(scope&&path!==scope)return;
      if(rec.at&&Date.now()-rec.at>7*24*60*60*1000)return;
      var n=rec.items.length;
      var body=n+(n===1?' item needs a look':' items need a look');
      jobs.push(self.registration.showNotification(rec.name||'App',{
        body:body,
        icon:rec.icon||'',
        badge:rec.icon||'',
        tag:'ara-due-'+(rec.app||'app'),
        data:{url:rec.url,app:rec.app||''}
      }));
    });
    return Promise.all(jobs);
  }));
});
