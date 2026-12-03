const OWNER = "unisocsu";
const REPO = "kaggle-transcription";
const API = "https://api.github.com";
const $ = id => document.getElementById(id);
const headers = token => ({Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"});
function say(message){$("message").textContent=message;}
function safeName(name){return name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"-").replace(/^-+|-+$/g,"").slice(-90)||"audio";}
async function uploadAndRun(){
  const token=$("token").value.trim(), file=$("audioFile").files[0], url=$("audioUrl").value.trim();
  if(!token){say("יש להזין GitHub token לצורך העלאה והפעלת התהליך.");return;}
  if((!file&&!url)||(file&&url)){say("בחר קובץ אחד או הזן קישור אחד.");return;}
  $("start").disabled=true;
  try{
    let path;
    if(file){
      say("מעלה את הקובץ למאגר הציבורי…");
      if(file.size>90*1024*1024) throw new Error("הקובץ גדול מדי להעלאה דרך ממשק GitHub זה (מגבלה מעשית: 90MB).");
      const encoded=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(",")[1]);r.onerror=reject;r.readAsDataURL(file);});
      path="uploads/"+Date.now()+"-"+safeName(file.name);
      const res=await fetch(API+"/repos/"+OWNER+"/"+REPO+"/contents/"+path,{method:"PUT",headers:{...headers(token),"Content-Type":"application/json"},body:JSON.stringify({message:"Upload audio for transcription",content:encoded})});
      if(!res.ok) throw new Error("העלאת הקובץ נכשלה: "+(await res.text()).slice(0,240));
    }else{
      if(!/^https:\/\//i.test(url)) throw new Error("יש להזין קישור HTTPS ישיר לקובץ.");
      path=url;
    }
    say("מפעיל את GitHub Actions…");
    const dispatch=await fetch(API+"/repos/"+OWNER+"/"+REPO+"/actions/workflows/transcribe.yml/dispatches",{method:"POST",headers:{...headers(token),"Content-Type":"application/json"},body:JSON.stringify({ref:"main",inputs:{audio_source:path,language:$("language").value}})});
    if(!dispatch.ok) throw new Error("הפעלת התהליך נכשלה: "+(await dispatch.text()).slice(0,240));
    say("הבקשה נשלחה. התמלול יופיע כאן לאחר סיום הריצה.");
    $("audioFile").value="";$("audioUrl").value="";
    setTimeout(loadResults,5000);
  }catch(e){say(e.message||"אירעה שגיאה.");}
  finally{$("start").disabled=false;}
}
async function loadResults(){
  const root=$("results");root.innerHTML='<p class="muted">טוען…</p>';
  try{
    const r=await fetch(API+"/repos/"+OWNER+"/"+REPO+"/contents/results");
    if(r.status===404){root.innerHTML='<p class="muted">עדיין אין תוצאות. לאחר ריצה מוצלחת הן יופיעו כאן.</p>';return;}
    if(!r.ok)throw new Error("לא ניתן לטעון תוצאות");
    const files=await r.json(), txt=files.filter(x=>x.name.endsWith(".txt")).sort((a,b)=>b.name.localeCompare(a.name)).slice(0,12);
    if(!txt.length){root.innerHTML='<p class="muted">עדיין אין תמלולים שמורים.</p>';return;}
    root.innerHTML="";
    for(const f of txt){
      const item=document.createElement("article");item.className="result";
      const title=document.createElement("strong");title.textContent=f.name;
      const link=document.createElement("a");link.href=f.download_url;link.target="_blank";link.rel="noopener";link.textContent="פתיחה / הורדה";
      const copy=document.createElement("button");copy.className="secondary";copy.textContent="העתקה";
      const pre=document.createElement("pre");pre.className="transcript";pre.textContent="לחץ לפתיחת התמלול";
      let content="";
      copy.onclick=async()=>{if(!content)content=await (await fetch(f.download_url)).text();await navigator.clipboard.writeText(content);copy.textContent="הועתק";};
      title.appendChild(document.createTextNode(" "));
      item.append(title,link,copy,pre);link.onclick=async()=>{if(!content){content=await(await fetch(f.download_url)).text();pre.textContent=content;}};
      root.appendChild(item);
    }
  }catch(e){root.innerHTML='<p class="muted">לא ניתן לטעון כרגע את התוצאות.</p>';}
}
$("start").addEventListener("click",uploadAndRun);
$("refresh").addEventListener("click",loadResults);
loadResults();