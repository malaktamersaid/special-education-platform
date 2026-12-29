import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import process from "node:process";

const base="/special-education-platform/",origin="http://127.0.0.1:4173";
const expectedAssets=[
 "assets/teeth/step-1-toothpaste.webp","assets/teeth/step-2-brushing.webp","assets/teeth/step-3-rinsing.webp","assets/teeth/step-4-smile.webp",
 "assets/arabic/meem/banana.webp","assets/arabic/meem/orange.webp",
 "assets/school-bag/step-1-book.webp","assets/school-bag/step-2-pencil-case.webp","assets/school-bag/step-3-bottle.webp","assets/school-bag/step-4-ready.webp",
];
const routes=[
 {hash:"#/sections/life-skills",selector:".activity-section-page[data-section='life-skills']",back:".activity-section-back"},
 {hash:"#/sections/arabic",selector:".activity-section-page[data-section='arabic']",back:".activity-section-back"},
 {hash:"#/sections/math",selector:".activity-section-page[data-section='math']",back:".activity-section-back"},
 {hash:"#/activities/handwashing",selector:".handwash-page"},
 {hash:"#/activities/teeth",selector:".teeth-page"},
 {hash:"#/activities/school-bag",selector:".bag-page"},
 {hash:"#/activities/arabic/alf",selector:".alf-page"},
 {hash:"#/activities/arabic/ba",selector:".ba-page"},
 {hash:"#/activities/arabic/meem",selector:".meem-page"},
 {hash:"#/activities/arabic/seen",selector:".seen-page"},
 {hash:"#/activities/math/one",selector:".math-one-page"},
 {hash:"#/activities/math/two",selector:".math-two-page"},
 {hash:"#/activities/math/three",selector:".math-three-page"},
 {hash:"#/aac",selector:".aac-page"},
];
const errors=[],visibleTextFindings=[],server=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1"],{stdio:"inherit"});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(){const end=Date.now()+45000;while(Date.now()<end){try{if((await fetch(origin+base)).ok)return}catch{}await wait(400)}throw Error("Production preview did not start");}
let browser,verifiedActivityImages=0;
try{
 await ready();browser=await chromium.launch({headless:true});
 await mkdir("docs/previews/design-system",{recursive:true});
 const page=await browser.newPage({viewport:{width:1024,height:768},locale:"ar-EG",reducedMotion:"reduce"});
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
 await page.goto(origin+base,{waitUntil:"networkidle"});
 await page.evaluate(()=>localStorage.clear());
 for(const asset of expectedAssets){
  const response=await page.request.get(origin+base+asset);
  if(!response.ok()||!response.headers()["content-type"]?.includes("image/webp"))throw Error("Asset missing or not served as WebP: "+asset+" status="+response.status());
 }
 const browserAssetAudit=await page.evaluate(async ({base,assets})=>Promise.all(assets.map(asset=>new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>resolve({asset,loaded:image.complete&&image.naturalWidth>0,width:image.naturalWidth});
  image.onerror=()=>resolve({asset,loaded:false,width:0});
  image.src=base+asset;
 }))),{base,assets:expectedAssets});
 const failedBrowserAssets=browserAssetAudit.filter(item=>!item.loaded);
 if(failedBrowserAssets.length)throw Error("Browser image load failed under Base Path: "+JSON.stringify(failedBrowserAssets));
 // Complete the adult-to-student path through the presentation PIN.
 await page.getByRole("button",{name:"متابعة إلى مساحة العرض"}).click();
 await page.locator(".flow-page").waitFor();
 await page.locator(".student-choice").first().click();
 await page.locator(".unlock-page").waitFor();
 for(const digit of ["١","٢","٣","٤"])await page.locator('.pin-key[aria-label="'+digit+'"]').click();
 await page.locator(".unlock-submit").click();
 await page.locator(".student-home").waitFor();
 const progressCount=page.locator('[data-testid="student-progress-count"]');
 if(await progressCount.innerText()!=="٠ من ١٠")throw Error("Student home progress is not 0/10 when no results exist");
 await page.screenshot({path:"docs/previews/design-system/student-home-progress-empty-tablet.png",fullPage:true,animations:"disabled"});
 await page.evaluate(()=>{localStorage.setItem("sinad.teeth.lastResult",JSON.stringify({activityId:"teeth-brushing",stars:4,totalSteps:4,completedAt:"2026-12-29T10:00:00.000Z"}));window.dispatchEvent(new Event("storage"));});
 await page.waitForFunction(()=>document.querySelector('[data-testid="student-progress-count"]')?.textContent==="١ من ١٠");
 await page.reload({waitUntil:"networkidle"});
 await page.locator('nav[aria-label="التنقل بين شاشات المعاينة"] button').nth(3).click();
 await page.locator(".student-home").waitFor();
 if(await progressCount.innerText()!=="١ من ١٠")throw Error("Student home progress did not persist after page reload");
 await page.screenshot({path:"docs/previews/design-system/student-home-progress-saved-tablet.png",fullPage:true,animations:"disabled"});
 // Dashboard empty state and real local result rendering.
 await page.goto(origin+base,{waitUntil:"networkidle"});
 await page.evaluate(()=>localStorage.clear());
 // Select admin role from the login screen.
 await page.goto(origin+base,{waitUntil:"networkidle"});
 await page.locator('.role-option').filter({hasText:"مدير المدرسة"}).click();
 await page.getByRole("button",{name:"متابعة إلى مساحة العرض"}).click();
 await page.locator(".dashboard-empty").waitFor();
 await page.getByRole("button",{name:"الانتقال إلى الأنشطة"}).click();
 await page.locator(".student-home").waitFor();
 await page.evaluate(()=>localStorage.setItem("sinad.teeth.lastResult",JSON.stringify({activityId:"teeth-brushing",stars:4,totalSteps:4,completedAt:"2026-12-29T10:00:00.000Z"})));
 await page.locator('nav[aria-label="التنقل بين شاشات المعاينة"] button').nth(4).click();
 await page.locator(".dashboard-results__table").waitFor();
 if(!(await page.locator(".dashboard-results__table").innerText()).includes("غسل الأسنان"))throw Error("Dashboard does not show the saved activity title");
 if(!(await page.locator(".dashboard-results__table").innerText()).includes("٤"))throw Error("Dashboard does not show saved stars");
 if(await page.locator(".dashboard-results__table time").getAttribute("datetime")!=="2026-12-29T10:00:00.000Z")throw Error("Dashboard does not show the saved completion date");
 // Direct-load every content route, ensure its page is real, controls are named, and back/home works.
 for(const route of routes){
  await page.goto(origin+base+route.hash,{waitUntil:"networkidle"});
  await page.locator(route.selector).waitFor({state:"visible",timeout:10000});
  const visible=await page.locator(route.selector).evaluate(el=>({text:el.innerText.trim(),direction:getComputedStyle(el).direction}));
  if(!visible.text||visible.direction!=="rtl")throw Error("Empty or non-RTL page: "+route.hash);
  const visibleLines=(await page.locator("body").innerText()).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  for(const term of ["مؤقت","وهمي","تجريبي","placeholder","TODO"]){
   for(const line of visibleLines.filter(x=>x.toLowerCase().includes(term.toLowerCase())))visibleTextFindings.push({screen:route.hash,term,text:line});
  }
  const routeImageAudit=await page.locator("main img").evaluateAll(xs=>xs.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute("src")));
  if(routeImageAudit.length)throw Error("Broken image on local route "+route.hash+": "+routeImageAudit.join(", "));
  if(route.hash.startsWith("#/sections/")){
   const cards=await page.locator(".activity-picker-card").evaluateAll(xs=>xs.map(card=>({id:card.getAttribute("data-activity-id"),image:card.querySelector(".activity-picker-card__visual img")?.getAttribute("src")||null})));
   if(cards.some(card=>!card.image))throw Error("Activity selector card has no real image on "+route.hash+": "+JSON.stringify(cards));
   const symbols=await page.locator(".activity-picker-card__symbol,.activity-picker-card__emoji").count();
   if(symbols)throw Error("Activity selector still shows symbol fallback on "+route.hash+": "+symbols);
  }
  if(route.hash.startsWith("#/activities/")||route.hash==="#/aac"){
   await page.waitForFunction(()=>[...document.querySelectorAll("main img")].every(img=>img.complete&&img.naturalWidth>0),{timeout:10000}).catch(()=>{});
   const imageAudit=await page.locator("main img").evaluateAll(xs=>({count:xs.length,broken:xs.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute("src"))}));
   verifiedActivityImages+=imageAudit.count;
   if(imageAudit.broken.length)throw Error("Activity image failed to load on "+route.hash+": "+imageAudit.broken.join(", "));
   const fallbackCount=await page.locator(route.selector+" [class*='fallback'], "+route.selector+" [class*='placeholder']").evaluateAll(xs=>xs.filter(x=>{const s=getComputedStyle(x);return s.display!=="none"&&s.visibility!=="hidden"&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0}).length);
   if(fallbackCount)throw Error("Visible image fallback/placeholder on "+route.hash+": "+fallbackCount);
  }
  const unnamed=await page.locator(route.selector+" button").evaluateAll(xs=>xs.filter(x=>!x.disabled&&!((x.innerText||"").trim()||x.getAttribute("aria-label")||x.getAttribute("title"))).length);
  if(unnamed)throw Error("Unnamed interactive controls on "+route.hash+": "+unnamed);
  const forbidden=await page.locator("body").innerText();
  if(/Firebase|localStorage|sinad\.|\.webp|وهمي|مؤقت/.test(forbidden))throw Error("Technical or internal wording visible on "+route.hash);
  if(route.hash==="#/activities/teeth"||route.hash==="#/activities/school-bag"||route.hash==="#/activities/arabic/meem"){
   await page.waitForFunction(()=>[...document.querySelectorAll("main img")].every(img=>img.complete&&img.naturalWidth>0),{timeout:10000}).catch(()=>{});
   const broken=await page.locator("main img").evaluateAll(xs=>xs.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute("src")));
   if(broken.length)throw Error("Broken visible image on "+route.hash+": "+broken.join(", "));
   const fallbacks=await page.locator(".teeth-picture__fallback,.meem-choice-image-placeholder,.meem-step-image-placeholder").evaluateAll(xs=>xs.filter(x=>getComputedStyle(x).display!=="none").length);
   if(fallbacks)throw Error("Temporary visual fallback still visible on "+route.hash);
  }
  const back=route.back?route.back:".text-back-button";
  await page.locator(back).first().click();
  await page.locator(".student-home").waitFor({timeout:5000});
  if(!page.url().endsWith("#/home"))throw Error("Back/home action did not navigate to student home from "+route.hash);
 }
 const liveOrigin="https://malaktamersaid.github.io";
 const liveErrors=[],liveImageResponses=[];
 const livePage=await browser.newPage({viewport:{width:1024,height:768},locale:"ar-EG",reducedMotion:"reduce"});
 livePage.on("pageerror",e=>liveErrors.push(e.message));
 livePage.on("console",m=>{if(m.type()==="error")liveErrors.push(m.text())});
 livePage.on("response",response=>{if(response.url().includes("complete-clean-hands.webp"))liveImageResponses.push({status:response.status(),contentType:response.headers()["content-type"],url:response.url()})});
 livePage.on("requestfailed",request=>{if(request.url().includes("complete-clean-hands.webp"))liveImageResponses.push({failure:request.failure()?.errorText,url:request.url()})});
 await livePage.goto(liveOrigin+base,{waitUntil:"networkidle",timeout:60000});
 const liveAssetAudit=await livePage.evaluate(async ({base,assets})=>Promise.all(assets.map(asset=>new Promise(resolve=>{
  const image=new Image();
  image.onload=()=>resolve({asset,loaded:image.complete&&image.naturalWidth>0});
  image.onerror=()=>resolve({asset,loaded:false});
  image.src=base+asset;
 }))),{base,assets:expectedAssets});
 const liveFailedAssets=liveAssetAudit.filter(item=>!item.loaded);
 if(liveFailedAssets.length)throw Error("Published site failed to load assets under Base Path: "+JSON.stringify(liveFailedAssets));
 for(const route of routes){
  await livePage.goto(liveOrigin+base+route.hash,{waitUntil:"networkidle",timeout:60000});
  await livePage.locator(route.selector).waitFor({state:"visible",timeout:15000});
  await livePage.waitForFunction(()=>[...document.querySelectorAll("main img")].every(img=>img.complete),{timeout:15000}).catch(()=>{});
  const imageAudit=await livePage.locator("main img").evaluateAll(xs=>xs.filter(img=>!img.complete||img.naturalWidth===0).map(img=>img.getAttribute("src")));
  if(imageAudit.length)throw Error("Published site has broken activity images on "+route.hash+": "+imageAudit.join(", ")+"; image response="+JSON.stringify(liveImageResponses));
  if(route.hash.startsWith("#/sections/")){
   const cards=await livePage.locator(".activity-picker-card").evaluateAll(xs=>xs.map(card=>({id:card.getAttribute("data-activity-id"),image:card.querySelector(".activity-picker-card__visual img")?.getAttribute("src")||null})));
   if(cards.some(card=>!card.image))throw Error("Published activity selector card has no real image on "+route.hash+": "+JSON.stringify(cards));
   const symbols=await livePage.locator(".activity-picker-card__symbol,.activity-picker-card__emoji").count();
   if(symbols)throw Error("Published activity selector shows symbol fallback on "+route.hash+": "+symbols);
  }
  if(route.hash.startsWith("#/activities/")||route.hash==="#/aac"){
   const fallbackCount=await livePage.locator(route.selector+" [class*='fallback'], "+route.selector+" [class*='placeholder']").evaluateAll(xs=>xs.filter(x=>{const s=getComputedStyle(x);return s.display!=="none"&&s.visibility!=="hidden"&&x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0}).length);
   if(fallbackCount)throw Error("Published site shows an image fallback on "+route.hash+": "+fallbackCount);
  }
 }
 if(liveErrors.length)throw Error("Published-site browser errors: "+liveErrors.join(" | "));
 await livePage.close();
 if(errors.length)throw Error("Browser errors: "+errors.join(" | "));
 console.log(JSON.stringify({verifiedAssets:expectedAssets.length,browserLoadedAssets:browserAssetAudit.length,verifiedActivityImages,verifiedRoutes:routes.length,studentProgressNoResults:"0/10",studentProgressAfterSavedResult:"1/10",studentProgressAfterReload:"1/10",progressScreenshots:["student-home-progress-empty-tablet.png","student-home-progress-saved-tablet.png"],dashboardEmptyAndRealData:"passed",activityImages:"all loaded; no visible fallback placeholders",visibleTextFindings,adultStudentFlow:"passed",backHome:"passed",browserErrors:errors.length,liveSiteUrl:liveOrigin+base,liveBrowserLoadedAssets:liveAssetAudit.length,liveVerifiedRoutes:routes.length,liveBrowserErrors:liveErrors.length},null,2));
}finally{if(browser)await browser.close();server.kill("SIGTERM")}
