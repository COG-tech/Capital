import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
const code=readFileSync(new URL("../assets/js/analytics-consent.js",import.meta.url),"utf8");
const layout=readFileSync(new URL("../_layouts/custom.html",import.meta.url),"utf8");
const KEY="capital-analytics-consent-v1", DISABLE="ga-disable-G-HM3R7HK297";
const base="https://cog-tech.github.io";
function harness(options={}) {
  const calls=[],nodes=[],events={},devents={},storage=new Map(options.choice?[[KEY,options.choice]]:[]);
  let reloads=0;
  class El {
    constructor(tag){this.tag=tag;this.hidden=false;this.children=[];this.handlers={};this.attrs={};nodes.push(this)}
    append(...els){this.children.push(...els)}
    appendChild(el){this.append(el);if(el.tag==="script")calls.push(el.src)}
    setAttribute(k,v){this.attrs[k]=v}
    addEventListener(k,fn){this.handlers[k]=fn}
    remove(){this.removed=true}
    click(){this.handlers.click?.()}
  }
  const footer=new El("footer"),head=new El("head");
  const navigator={globalPrivacyControl:options.gpc===true,doNotTrack:options.dnt};
  const document={documentElement:{lang:options.lang||"en"},referrer:options.referrer||"",head,hidden:false,
    querySelector:x=>x===".site-footer .container"?footer:x.includes("gtm.js")&&options.existing?{}:null,
    createElement:x=>new El(x),addEventListener:(k,f)=>devents[k]=f};
  const loc=new URL(options.url||base+"/Capital/en/theory.html");
  loc.reload=()=>reloads++;
  const localStorage={
    getItem:k=>{if(options.storageError)throw Error("blocked");return storage.get(k)||null},
    setItem:(k,v)=>{if(options.storageError||options.denyWriteError&&v==="denied")throw Error("blocked");storage.set(k,v)},
    removeItem:k=>{if(options.storageError)throw Error("blocked");storage.delete(k)}
  };
  const window={addEventListener:(k,f)=>events[k]=f};
  vm.runInNewContext(code,{window,document,location:loc,navigator,localStorage,URL,Date});
  const byClass=x=>nodes.find(n=>n.className===x);
  return {calls,nodes,events,devents,storage,window,document,navigator,loc,byClass, get reloads(){return reloads}};
}
test("one local script, no tag or noscript in layout; exact approved IDs",()=>{
  assert.equal((layout.match(/analytics-consent\.js/g)||[]).length,1);
  assert.doesNotMatch(layout,/googletagmanager\.com|gtag\/js|GTM-/);
  assert.match(code,/GTM-WVS8Q28Z/);assert.match(code,/G-HM3R7HK297/);
});
test("first visit blocked until deliberate consent, then one isolated container",()=>{
  const h=harness();assert.equal(h.calls.length,0);assert.equal(h.window[DISABLE],true);
  assert.equal(h.byClass("capital-analytics-panel").hidden,false);
  h.byClass("capital-analytics-allow").click();
  assert.deepEqual(h.calls,["https://www.googletagmanager.com/gtm.js?id=GTM-WVS8Q28Z"]);
  assert.equal(h.window[DISABLE],false);assert.equal(h.storage.get(KEY),"granted");
  const cmds=h.window.dataLayer.map(x=>Array.from(x));
  assert.equal(cmds[0][2].analytics_storage,"granted");assert.equal(cmds[0][2].ad_storage,"denied");
  assert.equal(cmds[0][2].ad_user_data,"denied");assert.equal(cmds[0][2].ad_personalization,"denied");
  assert.equal(cmds[1][1].page_location,base+"/Capital/en/theory.html");
  assert.equal(cmds[1][1].page_referrer,"");assert.equal(cmds[1][1].cookie_prefix,"capital");
  assert.equal(h.window.dataLayer.filter(x=>x.event==="gtm.js").length,1);
  h.byClass("capital-analytics-allow").click();assert.equal(h.calls.length,1);
  assert.equal(h.nodes.find(x=>x.tag==="script").referrerPolicy,"no-referrer");
});
test("no GTM after decline; grant readback required",()=>{
  let h=harness();h.byClass("capital-analytics-deny").click();assert.equal(h.storage.get(KEY),"denied");assert.equal(h.calls.length,0);
  h=harness({choice:"denied"});assert.equal(h.calls.length,0);h=harness({storageError:true});h.byClass("capital-analytics-allow").click();assert.equal(h.calls.length,0)
});
test("all 36 public info locales allowed only after consent",()=>{
  for(const l of "en es fr ar hi bn pt ru id zh-hans zh-hant fil".split(" ")){
    for(const p of ["theory","resources","types"]){
      const h=harness({choice:"granted",url:base+"/Capital/"+l+"/"+p+".html",lang:l});assert.equal(h.calls.length,1,l+"/"+p)
    }
  }
});
test("quiz, 288 type results, legal, unknown routes, wrong host, query and hash always excluded",()=>{
  for(const l of "en es fr ar hi bn pt ru id zh-hans zh-hant fil".split(" ")){
    for(const p of ["","index.html","terms.html","privacy.html",...Array.from({length:24},(_,i)=>"type-"+(i+1)+".html")]){
      const h=harness({choice:"granted",url:base+"/Capital/"+l+"/"+p});assert.equal(h.calls.length,0,l+"/"+p)
    }
  }
  for(const url of [base+"/Capital/",base+"/Capital/zz/theory.html",base+"/Capital/en/theory.html?score=1",base+"/Capital/en/resources.html#result","https://capital-theta-wine.vercel.app/Capital/en/theory.html"]){
    assert.equal(harness({choice:"granted",url}).calls.length,0,url)
  }
});
test("assessment/referrer paths, query and fragment fail closed",()=>{
  for(const ref of [base+"/Capital/en/index.html",base+"/Capital/en/type-14.html",base+"/Capital/en/theory.html?result=x","https://example.com/private/profile","https://example.com/?email=x"]){
    assert.equal(harness({choice:"granted",referrer:ref}).calls.length,0,ref)
  }
  for(const ref of ["",base+"/Capital/en/resources.html","https://example.com/"]){
    assert.equal(harness({choice:"granted",referrer:ref}).calls.length,1,ref)
  }
});
test("GPC, DNT and duplicate loader block even old opt-in",()=>{
  for(const opt of [{gpc:true},{dnt:"1"},{dnt:"yes"},{existing:true}]){
    const h=harness({...opt,choice:"granted"});assert.equal(h.calls.length,0);assert.equal(h.window[DISABLE],true)
  }
});
test("withdrawal and cross-tab revocation disable, remove script, then reload denied",()=>{
  let h=harness({choice:"granted"});h.byClass("capital-analytics-deny").click();
  assert.equal(h.storage.get(KEY),"denied");assert.equal(h.window[DISABLE],true);assert.equal(h.reloads,1);
  assert.equal(h.nodes.find(x=>x.tag==="script").removed,true);
  h=harness({choice:"granted"});h.storage.set(KEY,"denied");h.events.storage({key:KEY});assert.equal(h.reloads,1);assert.equal(h.window[DISABLE],true);
  h=harness({choice:"granted"});h.navigator.globalPrivacyControl=true;h.devents.visibilitychange();assert.equal(h.window[DISABLE],true);assert.equal(h.reloads,1)
});
test("unpersistable withdrawal disables current analytics without unsafe reload",()=>{
  const h=harness({choice:"granted",denyWriteError:true});h.byClass("capital-analytics-deny").click();assert.equal(h.window[DISABLE],true);assert.equal(h.reloads,0);
});
