/* Prepara la cartella del sito (GitHub Pages) a partire da ../index.html:
   aggiunge manifest, icone e service worker, così il gioco si installa sul telefono
   e funziona anche senza rete dopo la prima apertura.
   Uso: node sito.js <cartella-di-uscita>                                          */
var fs=require("fs"),path=require("path");
var out=process.argv[2];if(!out){console.error("Uso: node sito.js <cartella>");process.exit(1)}
fs.mkdirSync(out,{recursive:true});
var html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
var ver=require("crypto").createHash("sha1").update(html).digest("hex").slice(0,10);

var head='<link rel="manifest" href="manifest.webmanifest">\n'+
 '<link rel="icon" type="image/png" href="icon-192.png">\n'+
 '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'+
 '<meta name="theme-color" content="#16233a">\n'+
 '<meta name="apple-mobile-web-app-capable" content="yes">\n'+
 '<meta name="mobile-web-app-capable" content="yes">\n'+
 '<meta name="apple-mobile-web-app-title" content="Laurea">\n'+
 '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n';
if(html.indexOf('rel="manifest"')<0)html=html.replace("<title>",head+"<title>");
var reg='<script>if("serviceWorker" in navigator&&window.isSecureContext){addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})})}</script>\n';
if(html.indexOf('serviceWorker.register')<0)html=html.replace("</body>",reg+"</body>");
fs.writeFileSync(path.join(out,"index.html"),html);

fs.writeFileSync(path.join(out,"manifest.webmanifest"),JSON.stringify({
 name:"Operazione Laurea",short_name:"Laurea",lang:"it",
 description:"Tre piantine, un po' di indizi e una sorpresa alla fine.",
 start_url:"./",scope:"./",display:"standalone",orientation:"portrait",
 background_color:"#e8eeef",theme_color:"#16233a",
 icons:[{src:"icon-192.png",sizes:"192x192",type:"image/png"},{src:"icon-512.png",sizes:"512x512",type:"image/png"},{src:"icon-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"}]
},null,1));

// Pagina: prima la rete (così arrivano gli aggiornamenti), se manca la rete la copia salvata.
// Font e icone: prima la copia salvata.
fs.writeFileSync(path.join(out,"sw.js"),
'var C="laurea-'+ver+'";\n'+
'var FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];\n'+
'self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});\n'+
'self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});\n'+
'self.addEventListener("fetch",function(e){var r=e.request;if(r.method!=="GET")return;\n'+
' if(r.mode==="navigate"){e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(C).then(function(c){c.put("index.html",cp)});return res}).catch(function(){return caches.match("index.html")}));return}\n'+
' e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){if(res.ok||res.type==="opaque"){var cp=res.clone();caches.open(C).then(function(c){c.put(r,cp)})}return res})}))});\n');

["icon-192.png","icon-512.png","apple-touch-icon.png"].forEach(function(f){fs.copyFileSync(path.join(__dirname,"icone",f),path.join(out,f))});
fs.writeFileSync(path.join(out,".nojekyll"),"");
console.log("sito pronto in",out,"versione cache",ver);
