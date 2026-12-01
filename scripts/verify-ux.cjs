// Run after npm run build. Set PLAYWRIGHT_MODULE to an installed Playwright module.
// Optional HOMECARE_BASE_URL checks a deployed build instead of the local dist.
// Optional UX_SCREENSHOT_DIR writes generated QA screenshots.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  let server;
  const root = path.resolve('dist');
  let base = process.env.HOMECARE_BASE_URL;
  if (!base) {
    const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
    server = http.createServer((req,res) => {
      const url = new URL(req.url, 'http://localhost');
      let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
      if (file !== root && !file.startsWith(root + path.sep)) return res.writeHead(403).end();
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file,'index.html');
      if (!fs.existsSync(file)) return res.writeHead(404).end();
      res.setHeader('Content-Type',mime[path.extname(file)] || 'application/octet-stream');
      fs.createReadStream(file).pipe(res);
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    base = `http://127.0.0.1:${server.address().port}`;
  }
  const browser = await chromium.launch({headless:true, channel:'chrome'});
  try {
    const context = await browser.newContext({viewport:{width:375,height:812}});
    context.setDefaultTimeout(15000);
    const host = new URL(base).hostname;
    const route = request => {
      const domain = new URL(request.request().url()).hostname;
      return [host,'fonts.googleapis.com','fonts.gstatic.com'].includes(domain) ? request.continue() : request.abort();
    };
    await context.route('**/*',route);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror',e=>errors.push(e.message));
    const goto = async url => {
      await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:20000});
      await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(resolve=>setTimeout(resolve,2500))]));
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    };
    const screenshot = async name => {
      if (process.env.UX_SCREENSHOT_DIR) await page.screenshot({path:path.join(process.env.UX_SCREENSHOT_DIR,`homecare-ux-after-${name}.png`)});
    };
    const audit = JSON.parse(fs.readFileSync('docs/content-audit-2026-10-21.json','utf8'));
    const pages = ['/','/guides/','/calculator/','/calculator/water-purifier/','/cheongso/','/rental/','/isa-junbi/','/jeolryak/','/homeservice-biyong/','/bumonim-homecare/',...(process.env.UX_QUICK ? ['/cheongso/cheongso-gyeonjeok-checklist/','/rental/jeongsugi-rental/'] : audit.articles.map(a=>a.url))];
    let responsiveChecks=0;
    for (const width of [1440,768,375]) {
      console.log(JSON.stringify({checkingWidth:width,base}));
      await page.setViewportSize({width,height:812});
      for (const url of pages) {
        await goto(url);
        const size = await page.evaluate(()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth}));
        assert.ok(size.scroll<=size.viewport+1,`${width}px ${url}: overflow ${size.scroll}`);
        if (audit.articles.some(a=>a.url===url)) {
          assert.equal(await page.locator('h1').count(),1,url);
          assert.ok(await page.locator('h1').isVisible(),url+' title hidden');
          if (width===375) assert.ok((await page.locator('h1').boundingBox()).y<550,url+' title below fold');
        }
        responsiveChecks++;
        if(responsiveChecks%20===0)console.log(JSON.stringify({responsiveChecks,last:url}));
      }
    }
    console.log(JSON.stringify({responsiveChecks,articleTitles:'visible above fold',jsErrors:errors}));
    await goto('/guides/');
    await page.locator('#guide-query').fill('정수기 필터');
    assert.ok(await page.locator('#guide-results li:visible').count()>0);
    assert.equal(await page.locator('#guide-topics').isVisible(),false);
    await page.locator('#guide-query').fill('존재하지않는검색어xxyy');
    assert.equal(await page.locator('#guide-search-empty').isVisible(),true);
    await page.locator('#guide-search-clear').click();
    assert.equal(await page.locator('#guide-topics').isVisible(),true);
    await page.locator('[data-guide-topic="/rental/"]').click();
    assert.equal(await page.locator('#guide-results li:visible').count(),17);
    await page.locator('#guide-query').fill('필터');
    assert.ok(await page.locator('#guide-results li:visible').count()>0);
    await screenshot('search-mobile');

    await goto('/cheongso/');
    const faq = page.locator('details.faq-item').first();
    await faq.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await faq.evaluate(e=>e.open),true);
    await page.keyboard.press('Space');
    assert.equal(await faq.evaluate(e=>e.open),false);

    await goto('/cheongso/cheongso-gyeonjeok-checklist/');
    const articleTitleTop = (await page.locator('h1').boundingBox()).y;
    await screenshot('article-mobile');
    const toc = page.locator('.article-toc');
    assert.equal(await toc.count(),1);
    const tocLink = toc.locator('a[href^="#"]').first();
    const target = await tocLink.getAttribute('href');
    await tocLink.click();
    assert.ok((await page.locator(target).boundingBox()).y>=0);

    await goto('/calculator/water-purifier/');
    await screenshot('compare-entry-mobile');
    const cards = page.locator('[data-summary-product]');
    for (let i=0;i<await cards.count();i++) {
      const box=await cards.nth(i).boundingBox();
      assert.ok(box.width<=375 && box.x>=0,'mobile comparison card overflow');
    }
    await cards.first().scrollIntoViewIfNeeded();await screenshot('model-card-mobile');
    await page.locator('#brand-months').selectOption('36');
    assert.match(await page.locator('#brand-summary-status').innerText(),/36개월/);
    await page.locator('[data-summary-load="lg-wd520awb"]').click();
    assert.equal(await page.locator('#quote-panel').isVisible(),true);
    assert.equal(await page.locator('#official-products').isVisible(),false);
    assert.equal(await page.locator('#quote-source').inputValue(),'lg-wd520awb');
    assert.equal(await page.locator('#water-months').inputValue(),'72');
    assert.equal(await page.locator('#brand-months').inputValue(),'36');
    assert.ok(page.url().endsWith('#quote-panel'));
    await page.goBack();
    assert.equal(await page.locator('#official-products').isVisible(),true);
    await page.goForward();
    assert.equal(await page.locator('#quote-panel').isVisible(),true);
    await page.locator('.skip-link').focus();await page.keyboard.press('Enter');
    assert.equal(await page.locator('#quote-panel').isVisible(),true,'skip link must preserve selected panel');
    await page.locator('#price-confirmed').check();
    await page.locator('#water-calc-btn').click();
    assert.equal(await page.locator('#rental-total').innerText(),'1,906,800원');
    assert.equal(await page.locator('#purchase-total').innerText(),'2,184,000원');
    assert.equal(await page.locator('#water-results').evaluate(e=>e===document.activeElement),true);
    await page.locator('#water-months').fill('36');
    assert.equal(await page.locator('#water-results').isVisible(),false);
    assert.equal(await page.locator('#water-exitFee').inputValue(),'');
    await page.locator('#water-calc-btn').click();
    assert.equal(await page.locator('#water-exitFee').evaluate(e=>e===document.activeElement),true);
    assert.equal(await page.locator('#water-exitFee').evaluate(e=>e.closest('details').open),true);
    await page.locator('#water-exitFee').fill('200000');
    await page.locator('#price-confirmed').check();
    await page.locator('#water-calc-btn').click();
    assert.equal(await page.locator('#water-results').isVisible(),true);
    await page.locator('#quote-source').selectOption('skmagic-jac104');
    await page.locator('#load-quote').click();
    assert.equal(await page.locator('#water-purchase').inputValue(),'');
    assert.equal(await page.locator('#water-purchaseAnnual').inputValue(),'');
    assert.match(await page.locator('#pending-list').innerText(),/제품 구매 가격/);
    assert.match(await page.locator('#pending-list').innerText(),/관리/);
    await page.locator('#water-calc-btn').click();
    assert.equal(await page.locator('#water-results').isVisible(),false);
    await page.locator('#example-quote').click();
    await page.locator('#water-calc-btn').click();
    assert.equal(await page.locator('#rental-total').innerText(),'1,704,300원');
    assert.equal(await page.locator('#purchase-total').innerText(),'1,800,000원');
    await goto('/calculator/water-purifier/#quote-panel');
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#quote-panel').isVisible(),true);
    const visibleNumbers=await page.locator('#water-form input[type=number]:visible').count();
    assert.equal(visibleNumbers,5);
    assert.ok(await page.locator('#quote-source').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=16));
    await screenshot('quote-mobile');
    await goto('/calculator/water-purifier/#self-care-comparison');
    assert.equal(await page.locator('#self-care-comparison').isVisible(),true);
    await page.locator('#self-care-comparison').scrollIntoViewIfNeeded();
    await screenshot('self-care-mobile');
    await goto('/');await screenshot('home-mobile');
    await page.setViewportSize({width:1440,height:1000});
    await goto('/calculator/water-purifier/');await screenshot('compare-desktop');
    await goto('/cheongso/cheongso-gyeonjeok-checklist/');await screenshot('article-desktop');

    const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:812}});
    await nojs.route('**/*',route);
    const plain=await nojs.newPage();
    await plain.goto(base+'/calculator/water-purifier/');
    assert.equal(await plain.locator('#water-calc-btn').isDisabled(),true);
    assert.equal(await plain.locator('#official-products').isVisible(),true);
    assert.equal(await plain.locator('#quote-panel').isVisible(),true);
    const nojsUrl=plain.url();
    await plain.locator('#water-rental').fill('30000');await plain.locator('#water-rental').press('Enter');
    await plain.waitForTimeout(100);assert.equal(plain.url(),nojsUrl,'no-JS Enter must not submit a quote');
    await plain.goto(base+'/calculator/');
    assert.equal(await plain.locator('#ipju-calc-btn').isDisabled(),true);
    assert.equal(await plain.locator('#jeongi-calc-btn').isDisabled(),true);
    await plain.goto(base+'/guides/');
    assert.equal(await plain.locator('#guide-search').isVisible(),false);
    await plain.locator('#guide-topics details summary').first().click();
    assert.ok(await plain.locator('#guide-topics details[open] li').count()>0);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({passed:true,base,responsiveChecks,articleTitleTop,visibleNumbers,search:true,keyboardFaq:true,quoteValidation:true,unknownCostsPreserved:true,deepLinks:true,noJs:true,analyticsBlocked:true}));
    await nojs.close(); await context.close();
  } finally {
    await Promise.race([browser.close(),new Promise(resolve=>setTimeout(resolve,5000))]);
    if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
  }
})().then(()=>process.exit(0)).catch(error=>{console.error(error);process.exit(1);});
