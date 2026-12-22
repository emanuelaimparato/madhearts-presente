const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');const SH=path.join(__dirname,'shots/');fs.mkdirSync(SH,{recursive:true});
const URL='file://'+path.resolve(__dirname,'../index.html');
(async()=>{
  const b=await chromium.launch();
  const ctx=await b.newContext({viewport:{width:390,height:700},deviceScaleFactor:1,hasTouch:true});
  const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await pg.goto(URL);await pg.waitForTimeout(600);
  await pg.screenshot({path:SH+'n01-intro.png'});
  const ov=async()=>pg.evaluate(()=>{const m=document.querySelector('.screen.on');return document.documentElement.scrollWidth+'/'+m.scrollWidth+'/'+m.clientWidth});
  console.log('intro overflow',await ov());
  await pg.click('#goBtn');await pg.waitForTimeout(300);
  const grid=(r,c)=>pg.evaluate(([r,c])=>{const s=JSON.parse(localStorage.getItem('operazioneLaurea3livelli'));return s.levels[s.lv].grid[r][c]},[r,c]);
  for(let lv=0;lv<3;lv++){
    await pg.screenshot({path:SH+`n1${lv}-start.png`});
    console.log(`L${lv+1} overflow`,await ov(),'cella px',await pg.$eval('.cell',e=>Math.round(e.getBoundingClientRect().width)));
    if(lv===0){ // errore voluto, verifica e annulla
      await pg.click('.cell[data-r="5"][data-c="5"]');await pg.click('.cell[data-r="5"][data-c="5"]');
      await pg.click('#checkBtn');console.log('  verifica incompleta:',await pg.textContent('#noteText'));
      await pg.click('#undoBtn');await pg.click('#undoBtn');console.log('  dopo annulla:',JSON.stringify(await grid(5,5)));
    }
    let n=0;
    for(let i=0;i<12;i++){
      await pg.click('#hintBtn');const t=await pg.textContent('#noteText');
      if(i<2||t.startsWith('Ci sono'))console.log('  hint:',t);
      const m=t.match(/(?:Resta|va in|cella libera:) ([A-H])(\d)/);if(!m)break;
      const r=+m[2]-1,c=m[1].charCodeAt(0)-65;
      if(await grid(r,c)==='')await pg.click(`.cell[data-r="${r}"][data-c="${c}"]`);
      await pg.click(`.cell[data-r="${r}"][data-c="${c}"]`);n++;
    }
    console.log('  piazzati con i suggerimenti:',n);
    await pg.screenshot({path:SH+`n2${lv}-solved.png`});
    await pg.click('#checkBtn');await pg.waitForTimeout(1100);
    await pg.screenshot({path:SH+`n3${lv}-question.png`});
    await pg.click('#rOpts .opt:nth-child(1)');await pg.waitForTimeout(100);console.log('  risposta 1:',await pg.textContent('#rMsg'));
    const opts=await pg.$$('#rOpts .opt');
    for(const o of opts){if(await o.isDisabled())break;await o.click();await pg.waitForTimeout(80);if(await pg.$('#rOpts .opt.good'))break}
    console.log('  giusta:',await pg.textContent('#rMsg'));
    if(lv===1){await pg.reload();await pg.waitForTimeout(300);console.log('  reload:',await pg.textContent('#goBtn'));await pg.click('#goBtn');await pg.waitForTimeout(500);
      console.log('  dopo reload:',await pg.textContent('#lvNum'));continue}
    await pg.click('#rNext');await pg.waitForTimeout(400);
    if(lv===2){
      // livello 3 chiuso senza aver aperto la lettera: deve comparire l'avviso
      console.log('avviso:',await pg.isVisible('#warn'),'|',await pg.textContent('#wT'));await pg.screenshot({path:SH+'n35-avviso.png'});
      await pg.click('#wBack');await pg.waitForTimeout(500);
      console.log('tornato a (atteso livello 2):',await pg.textContent('#lvNum'),'| finBtn:',await pg.isVisible('#finBtn'),'| strumenti nascosti:',!(await pg.isVisible('.tools')));
      await pg.screenshot({path:SH+'n36-ritorno.png'});
      await pg.click('.cell[data-r="1"][data-c="5"]');await pg.waitForTimeout(700);
      console.log('lettera aperta:',await pg.isVisible('#letter'),'| testo:',JSON.stringify(await pg.textContent('#letterBody')));
      await pg.screenshot({path:SH+'n37-lettera.png'});
      const ov2=await pg.evaluate(()=>{const l=document.querySelector('#letter');return [l.scrollWidth,l.clientWidth]});console.log('  lettera overflow',ov2.join('/'));
      await pg.click('#letterX');await pg.waitForTimeout(300);
      await pg.screenshot({path:SH+'n38-dopo-lettera.png'});
      await pg.click('#finBtn');await pg.waitForTimeout(400);
      console.log('avviso dopo lettura:',await pg.isVisible('#warn'));
    }
  }
  console.log('schermata finale:',await pg.evaluate(()=>document.querySelector('.screen.on').id),await ov());
  await pg.waitForTimeout(2600);await pg.screenshot({path:SH+'n40-reveal-meta.png'});
  await pg.waitForTimeout(5200);await pg.screenshot({path:SH+'n41-reveal-fine.png'});
  await pg.screenshot({path:SH+'n42-reveal-tutto.png',fullPage:true});
  console.log('  didascalia:',await pg.textContent('#mapStep'),'| premio visibile:',await pg.evaluate(()=>getComputedStyle(document.querySelector('#prize')).opacity));
  await pg.reload();await pg.waitForTimeout(300);await pg.click('#goBtn');await pg.waitForTimeout(8000);
  console.log('  dopo reload sul finale:',await pg.textContent('#mapStep'),await pg.evaluate(()=>document.querySelector('#duo').getAttribute('transform')));
  await pg.reload();await pg.waitForTimeout(300);await pg.screenshot({path:SH+'n43-intro-fine.png'});
  // sessione nuova: finale saltando la lettera
  await pg.evaluate(()=>{const k='operazioneLaurea3livelli';const d=JSON.parse(localStorage.getItem(k));d.read={};d.phase='reveal';d.lv=2;localStorage.setItem(k,JSON.stringify(d))});
  await pg.reload();await pg.waitForTimeout(300);await pg.click('#goBtn');await pg.waitForTimeout(300);
  console.log('ricarico sul finale senza lettera -> avviso:',await pg.isVisible('#warn'));
  await pg.click('#wGo');await pg.waitForTimeout(500);console.log('vai lo stesso ->',await pg.evaluate(()=>document.querySelector('.screen.on').id));
  console.log('errori console:',errs);
  await b.close();
})();
