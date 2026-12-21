const p=require('/home/user/rend/node_modules/puppeteer');const fs=require('fs');(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const pg=await b.newPage();
pg.on('console',m=>{const t=m.text();if(/RPC|ERR|rror/.test(t))console.log('C:',t)});pg.on('pageerror',e=>console.log('ERR',e.message));
await pg.setRequestInterception(true);pg.on('request',r=>{if(r.url().includes('supabase-js'))r.respond({contentType:'application/javascript',body:fs.readFileSync(require('path').join(__dirname,process.env.M||'mock-servidor.js')+'','utf8')});else r.continue()});
await pg.setViewport({width:390,height:844});await pg.goto((process.env.U||'http://localhost:8822/app.html')+'',{waitUntil:'networkidle2'});
const w=ms=>new Promise(r=>setTimeout(r,ms));let i=0;const sh=async()=>{await pg.screenshot({path:`/tmp/${process.env.P||'s'}${String(i++).padStart(2,'0')}.png`});};
await w(2500);await sh();
const fx=async()=>{const fs_=pg.frames();for(const f of fs_){try{const on=await f.evaluate(()=>window.frameElement&&window.frameElement.classList.contains('on'));if(on)return f}catch(e){}}};
const steps=JSON.parse(process.argv[2]||'[]');
for(const s of steps){if(s[0]=='c')await pg.mouse.click(s[1],s[2]);if(s[0]=='h'){await pg.mouse.move(s[1],s[2]);await pg.mouse.down();await w(s[3]);await pg.mouse.up()}if(s[0]=='x'){const f=await fx();await f.evaluate(t=>{const el=[...document.querySelectorAll('*')].filter(e=>e.children.length==0&&e.textContent.trim()==t).pop();if(el)el.dispatchEvent(new MouseEvent('click',{bubbles:true}));else console.log('ERR no '+t)},s[1])}if(s[0]=='w')await w(s[1]);if(s[0]=='s')await sh();if(s[0]=='e'){const f=await fx();console.log('EV',await f.evaluate(s[1]).catch(e=>e.message))}}
await b.close();})();
