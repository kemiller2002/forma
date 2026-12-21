// Reproduce an observational baseline and rendered partial candidate.
// node measure.mjs STUDIO_CHECKOUT CHROMIUM_EXECUTABLE STRICT_FRAGMENT OUTPUT_DIR
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const [, , studio, executablePath, fragment, out] = process.argv;
const root = path.resolve(studio), output = path.resolve(out);
fs.mkdirSync(output,{recursive:true});
const require = createRequire(path.join(root,'package.json'));
const {chromium} = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const source = fs.readFileSync(fragment,'utf8');
const asset = p => pathToFileURL(path.join(root,'site-dist',p)).href;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'forma-hero-'));
const candidate = path.join(tmp,'candidate.html');
fs.writeFileSync(candidate,`<!doctype html><html lang="en" data-forma-brand="echelon" data-forma-theme="dark"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Forma Studio</title>${['assets/forma.css','assets/echelon-theme/echelon.css','assets/echelon-theme/echelon-fonts.css','assets/echelon-theme/echelon-app.css'].map(p=>`<link rel="stylesheet" href="${asset(p)}">`).join('')}</head><body><main>${source}</main></body></html>`);
const browser = await chromium.launch({executablePath,args:['--no-sandbox','--disable-setuid-sandbox','--no-zygote','--disable-gpu']});
const results = {browser: browser.version(), height:900, baseline:'unchanged Studio site-dist file URL',candidate:'partial Studio-generated fragment in document harness, pinned assets only; not complete route',records:[]};
try {
  for (const [arm,file] of [['baseline',path.join(root,'site-dist/index.html')],['candidate',candidate]]) {
    for (const width of [320,390,768,1280]) {
      for (const state of ['normal','text200','forced-reduced']) {
        const context=await browser.newContext({viewport:{width,height:900},...(state==='forced-reduced'?{forcedColors:'active',reducedMotion:'reduce'}:{})});
        const page=await context.newPage(); await page.goto(pathToFileURL(file).href);await page.evaluate(()=>document.fonts.ready);
        if(state==='text200') await page.evaluate(()=>{const root=document.documentElement;const size=parseFloat(getComputedStyle(root).fontSize);root.style.fontSize=size*2+'px'});
        const geometry=await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,clientWidth:document.documentElement.clientWidth,heading:document.querySelector('h1')?.innerText,links:[...document.querySelectorAll('a')].map(a=>({text:a.textContent.trim(),target:a.getAttribute('href'),exists:!a.getAttribute('href')?.startsWith('#')||!!document.getElementById(a.getAttribute('href').slice(1))})),fonts:document.fonts.status,rootFont:getComputedStyle(document.documentElement).fontSize}));
        const axe=await new AxeBuilder({page}).analyze();
        await page.keyboard.press('Tab');const firstFocus=await page.evaluate(()=>document.activeElement?.textContent?.trim());
        const rec={arm,width,state,geometry,axe:axe.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})),firstFocus};
        if(state==='normal') {
          const filename=`${arm}-${width}.jpg`,image=await page.screenshot({path:path.join(output,filename),type:'jpeg',quality:55});
          rec.screenshot={file:filename,sha256:createHash('sha256').update(image).digest('hex')};
        }
        await page.getByRole('link',{name:'See how it works'}).click();
        rec.ctaHash = new URL(page.url()).hash;
        results.records.push(rec);
        await context.close();
      }
    }
  }
} finally {await browser.close();fs.rmSync(tmp,{recursive:true,force:true})}
fs.writeFileSync(path.join(output,'measurements.json'),JSON.stringify(results,null,2)+'\n');
console.log(results.records.map(r=>({arm:r.arm,width:r.width,state:r.state,overflow:r.geometry.scrollWidth-r.geometry.clientWidth,axe:r.axe,missingFragments:r.geometry.links.filter(x=>!x.exists).map(x=>x.target),firstFocus:r.firstFocus,cta:r.ctaHash})));
