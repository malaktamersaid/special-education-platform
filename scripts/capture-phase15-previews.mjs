import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";
const base="/special-education-platform/",origin="http://127.0.0.1:4173",url=origin+base+"#/activities/school-bag",output=path.resolve("docs/previews/phase15");
const server=spawn(process.execPath,["node_modules/vite/bin/vite.js","preview","--host","127.0.0.1"],{stdio:"inherit"}),errors=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function ready(){const end=Date.now()+45000;while(Date.now()<end){try{if((await fetch(origin+base)).ok)return}catch{}await wait(400)}throw Error("Preview server timeout")}
async function capture(browser,viewport,suffix){
 const page=await browser.newPage({viewport,locale:"ar-EG",reducedMotion:"reduce"});
 page.on("pageerror",e=>errors.push(e.message));
 page.on("console",m=>{if(m.type()==="error"&&!m.text().includes("Failed to load resource"))errors.push(m.text())});
 await page.goto(url,{waitUntil:"networkidle"});await page.evaluate(()=>document.fonts.ready);await page.locator(".bag-page").waitFor();
 if(!page.url().endsWith("#/activities/school-bag"))throw Error("Route missing");
 if(await page.locator(".teeth-choice").count()!==2)throw Error("Two choices required");
 if(await page.locator(".bag-page").evaluate(e=>getComputedStyle(e).direction)!=="rtl")throw Error("RTL missing");
 const steps=[
  {wrong:"bottle",correct:"book",title:"أضع الكتاب في الحقيبة"},
  {wrong:"ready",correct:"pencil-case",title:"أضع المقلمة في الحقيبة"},
  {wrong:"book",correct:"bottle",title:"أضع زجاجة الماء في جيب الحقيبة"},
  {wrong:"pencil-case",correct:"ready",title:"أحمل الحقيبة وأستعد للمدرسة"}];
 const usedAssets=new Set();
 for(let i=0;i<steps.length;i++){
  const s=steps[i];if(await page.locator(".bag-page").getAttribute("data-step-index")!==String(i))throw Error("Step index mismatch");
  if(!(await page.locator(".handwash-step-card h2").innerText()).includes(s.title))throw Error("Step title mismatch");
  const ids=await page.locator(".teeth-choice").evaluateAll(xs=>xs.map(x=>x.getAttribute("data-choice-id")));
  if(ids.length!==2||!ids.includes(s.correct)||!ids.includes(s.wrong))throw Error("Distractor must be from another step");
  if(ids.indexOf(s.correct)!==(i%2===0?0:1))throw Error("Correct answer position must alternate");
  await page.waitForFunction(()=>[...document.querySelectorAll(".bag-page .teeth-picture img")].every(x=>x.complete&&x.naturalWidth>0&&!x.hidden));
  const imgs=await page.locator(".bag-page .teeth-picture img").evaluateAll(xs=>xs.map(x=>({src:x.getAttribute("src"),hidden:x.hidden,complete:x.complete,naturalWidth:x.naturalWidth,fallbackVisible:getComputedStyle(x.nextElementSibling).display!=="none"})));
  for(const img of imgs){if(!img.src?.includes("/special-education-platform/assets/school-bag/")||img.hidden||!img.complete||img.naturalWidth===0||img.fallbackVisible)throw Error("School-bag image failed to load or fallback remains visible: "+JSON.stringify(img));usedAssets.add(img.src.split("/").pop());}
  const before=await page.locator(".star-reward").innerText();await page.locator('[data-choice-id="'+s.wrong+'"]').click();
  await page.locator(".feedback-message--gentle").waitFor();if(await page.locator(".star-reward").innerText()!==before)throw Error("Wrong answer deducted a star");
  await page.locator('[data-choice-id="'+s.correct+'"]').click();
  if(i<3)await page.waitForFunction(n=>document.querySelector(".bag-page")?.getAttribute("data-step-index")===String(n),i+1);
  else await page.locator(".bag-complete").waitFor({timeout:6000});
  await page.screenshot({path:path.join(output,"school-bag-step"+(i+1)+"-"+suffix+".png"),fullPage:true,animations:"disabled"});
 }
 if(usedAssets.size!==4)throw Error("Not all four deferred image paths were exercised: "+[...usedAssets].join(","));
 await page.waitForFunction(()=>Boolean(localStorage.getItem("sinad.schoolBag.lastResult")));
 const result=await page.evaluate(()=>JSON.parse(localStorage.getItem("sinad.schoolBag.lastResult")||"{}"));
 if(result.activityId!=="school-bag"||result.stars!==4||result.totalSteps!==4)throw Error("Independent four-star result missing");
 if(!(await page.locator(".star-reward").innerText()).includes("٤"))throw Error("Four stars missing");
 await page.screenshot({path:path.join(output,"school-bag-complete-"+suffix+".png"),fullPage:true,animations:"disabled"});
 await page.close();
}
let browser;try{await mkdir(output,{recursive:true});await ready();browser=await chromium.launch({headless:true});
 await capture(browser,{width:1024,height:768},"tablet");await capture(browser,{width:390,height:844},"mobile");
 if(errors.length)throw Error(errors.join(" | "));
 const id=process.env.GITHUB_RUN_ID||"local",repo=process.env.GITHUB_REPOSITORY||"malaktamersaid/special-education-platform",run=id==="local"?"local":"https://github.com/"+repo+"/actions/runs/"+id;
 const lines=["# تجهيز العرض — نشاط ترتيب الحقيبة المدرسية","","Playwright: tablet 1024×768 and mobile 390×844.","","GitHub Actions: "+run,"","الصور الأربع محمّلة فعلياً من المسارات النهائية تحت Base Path، ولا تظهر رموز بديلة.","","## تابلت — 1024 × 768","","![الخطوة الأولى](school-bag-step1-tablet.png)","","![الخطوة الثانية](school-bag-step2-tablet.png)","","![الخطوة الثالثة](school-bag-step3-tablet.png)","","![الخطوة الرابعة](school-bag-step4-tablet.png)","","![الإتمام](school-bag-complete-tablet.png)","","## موبايل — 390 × 844","","![الخطوة الأولى](school-bag-step1-mobile.png)","","![الخطوة الثانية](school-bag-step2-mobile.png)","","![الخطوة الثالثة](school-bag-step3-mobile.png)","","![الخطوة الرابعة](school-bag-step4-mobile.png)","","![الإتمام](school-bag-complete-mobile.png)","","- خياران فقط؛ مشتت من خطوة أخرى؛ ترتيب الإجابة الصحيحة يتناوب.","- تلميح دون خصم، أربع نجوم، حفظ مستقل.","- الصور الأربع محمّلة بأبعاد طبيعية، ولا تظهر رموز بديلة.","- أخطاء المتصفح غير المتوقعة: "+errors.length];
 await writeFile(path.join(output,"README.md"),lines.join("\n")+"\n","utf8");console.log(JSON.stringify({run,errors:errors.length}));
}finally{if(browser)await browser.close();server.kill("SIGTERM")}
