const $=id=>document.getElementById(id);
const KEY='promptduet_v1';
let db;try{db=JSON.parse(localStorage.getItem(KEY))||{history:[],nova:0,sage:0,words:0}}catch(e){db={history:[],nova:0,sage:0,words:0}}
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mode='duet',lastPrompt='';
/* ---------- admin-only login gate ---------- */
function showApp(){$('gate').hidden=true;$('app').hidden=false;renderDash();}
if(sessionStorage.getItem('pd_admin_v2')==='1')showApp();
$('loginForm').onsubmit=e=>{e.preventDefault();
  if($('user').value.trim()==='admin'&&$('pass').value==='admin369'){sessionStorage.setItem('pd_admin_v2','1');$('loginErr').textContent='';showApp();window.scrollTo(0,0);}
  else{$('loginErr').textContent='Incorrect username or password. Access denied.';$('pass').value='';}};
$('logout').onclick=()=>{sessionStorage.removeItem('pd_admin_v2');location.reload();};
/* ---------- templates ---------- */
const TEMPLATES=[
['✉️ Polite email','Draft a polite, professional email asking my manager for a salary raise, mentioning my recent achievements.'],
['📣 Marketing plan','Write a 7-day marketing plan for a small hardware store to get more customers on a tiny budget.'],
['💡 Business ideas','Give me 5 profitable small business ideas I can start in Pakistan with Rs 100,000, with first steps for each.'],
['🎓 Explain simply','Explain how the internet works, simply, as if I am 12 years old, with a real-life analogy.'],
['📝 Essay outline','Create an essay outline on the benefits and risks of artificial intelligence for students.'],
['💻 Code helper','Write a small JavaScript function that calculates a discount and final price, and explain how it works.'],
['📱 Social post','Write 3 catchy social media posts announcing a 20% discount sale at my shop this weekend.'],
['🧭 Study plan','Make a 14-day study plan to learn English speaking, 30 minutes a day, with daily tasks.'],
['🤝 Job interview','Give me 8 common job interview questions with strong sample answers for a sales job.'],
['🏋️ Fitness plan','Make a simple 4-week home workout and diet plan for a beginner with no equipment.'],
['✈️ Trip planner','Plan a 3-day budget trip to Murree and Nathia Gali with places, food and estimated costs.'],
['🪄 Prompt master','Teach me how to write great AI prompts, with a formula and 3 before-and-after examples.']];
$('templates').innerHTML=TEMPLATES.map((t,i)=>'<button class="tpl" data-t="'+i+'"><b>'+esc(t[0])+'</b><span>'+esc(t[1])+'</span></button>').join('');
document.querySelectorAll('.tpl').forEach(b=>b.onclick=()=>{$('prompt').value=TEMPLATES[+b.dataset.t][1];countWords();$('studio').scrollIntoView({behavior:'smooth'});$('prompt').focus();});
/* ---------- composer ---------- */
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;document.querySelectorAll('.mode').forEach(x=>x.classList.toggle('on',x===b));
  $('novaPanel').classList.toggle('dim',mode==='sage');$('sagePanel').classList.toggle('dim',mode==='nova');});
function countWords(){const n=$('prompt').value.trim()?$('prompt').value.trim().split(/\s+/).length:0;$('wordCount').textContent=n+' words';}
$('prompt').oninput=countWords;
$('creativity').oninput=e=>$('creVal').textContent=e.target.value+'%';
$('surprise').onclick=()=>{const t=TEMPLATES[Math.floor(Math.random()*TEMPLATES.length)];$('prompt').value=t[1];countWords();};
$('improve').onclick=()=>{const p=$('prompt').value.trim();if(!p){$('prompt').value='Write about: ';$('prompt').focus();return;}
  $('prompt').value='Act as a world-class expert. Task: '+p.replace(/\.*$/,'')+'.\nContext: I need a practical result I can use today.\nTone: '+$('tone').value+'. Length: '+$('length').value+'.\nFormat: start with the best answer first, then clear steps or bullet points, then one pro tip. Avoid fluff.';countWords();};
/* ---------- local duet engine ---------- */
function topic(p){return p.replace(/^(please\s+)?(write|create|make|give me|draft|explain|plan|teach me|help me( with)?)\s+/i,'').replace(/\?+$/,'').trim()||p;}
function intent(p){p=p.toLowerCase();
  if(/email|letter|message to|apply|application/.test(p))return'email';
  if(/code|javascript|function|program|website|bug|python/.test(p))return'code';
  if(/market|sell|customers|advertis|social media|post|promotion|discount|sale/.test(p))return'marketing';
  if(/business|idea|earn|money|startup|profit/.test(p))return'business';
  if(/study|learn|exam|english|interview|essay|explain|teach|how does|what is/.test(p))return'learn';
  if(/plan|trip|workout|diet|routine|schedule|itinerary/.test(p))return'plan';
  if(/story|poem|song|joke/.test(p))return'creative';
  return'general';}
const BODY={
email:{steps:['Open with a warm, respectful greeting and one clear purpose sentence.','Give 2–3 concrete facts or achievements — numbers persuade more than adjectives.','Make one specific, polite request with a suggested time to discuss it.','Close with gratitude and your name, role and phone number.'],tip:'Send it Tuesday–Thursday morning, when inboxes are calmest and replies are fastest.'},
code:{steps:['Break the problem into input → process → output before writing any code.','Write the smallest working version first, then test it with real values.','Handle edge cases: empty input, zero, and very large numbers.','Name variables clearly so future-you can read it in seconds.'],tip:'Example pattern: const finalPrice=(price,off)=>price-(price*off/100); — one clear job per function.'},
marketing:{steps:['Hook: lead with the customer benefit, not your product — "Save 20% this weekend only."','Show proof: a photo, a happy customer quote, or a before/after.','One clear call to action: visit, call, or WhatsApp — never three at once.','Post at peak hours (7–9 pm), reply to every comment within an hour, and repeat the winner.'],tip:'A real phone photo of your shop beats a polished stock image — trust sells.'},
business:{steps:['Pick a problem people already pay to solve, close to skills you already have.','Start lean: test with the smallest possible offer before buying stock or renting space.','Price for profit from day one — cost + margin + a buffer for slow weeks.','Get your first 10 customers personally, then ask each for one referral.'],tip:'Validate before you invest: if 5 strangers will pre-pay, you have a business.'},
learn:{steps:['Start with the big picture in one sentence, then zoom into the parts.','Use a real-life analogy — new ideas stick to familiar ones.','Learn in short daily sessions and teach it back in your own words.','Test yourself with questions instead of re-reading notes.'],tip:'The Feynman trick: if you cannot explain it simply, you have not learned it yet.'},
plan:{steps:['Define the finish line and the date — a plan without a deadline is a wish.','Split it into small daily actions you can finish in under an hour.','Prepare the night before so each day starts with zero decisions.','Review every Sunday: keep what worked, drop what did not, adjust once.'],tip:'Consistency beats intensity — 30 focused minutes daily outperforms one exhausting marathon.'},
creative:{steps:['Open in the middle of the action — a surprising image or line.','Give your main character one clear want and one real obstacle.','Use short sentences for tension, longer ones for wonder.','End with a twist or an echo of the opening line.'],tip:'Read it aloud; your ear catches what your eye forgives.'},
general:{steps:['Here is the core idea, stated plainly first, then unpacked.','Break it into the 3 parts that matter most and tackle them in order.','Use concrete examples — one good example beats ten abstractions.','Finish with the single next action you can take today.'],tip:'Ask a follow-up with more detail and the duet will go deeper.'}};
function novaAnswer(p,tone,len,cre){const b=BODY[intent(p)],t=topic(p);
  let s='◆ NOVA — fast answer\n\nYou asked: "'+p+'"\n\n**The short version:** '+t.charAt(0).toUpperCase()+t.slice(1)+' — done the smart way, in a '+tone.toLowerCase()+' tone.\n\n**Do it in 4 steps:**\n'+b.steps.map((x,i)=>(i+1)+'. '+x).join('\n');
  if(len!=='Short')s+='\n\n**Pro tip:** '+b.tip;
  if(len==='Detailed')s+='\n\n**Checklist:** ☐ Start today  ☐ Keep it simple  ☐ Measure the result  ☐ Improve one thing  ☐ Repeat weekly. Creativity dial: '+cre+'% — '+(cre>65?'bold, original angles included.':'safe, proven approach.');
  return s+'\n\nWant it shorter, funnier, or in Urdu? Just ask again with that instruction.';}
function sageAnswer(p,tone,len,cre){const b=BODY[intent(p)],t=topic(p);
  let s='✿ SAGE — thoughtful answer\n\nLet us sit with your request for a moment: "'+p+'"\n\nAt its heart, this is about '+t+'. The '+tone.toLowerCase()+' path I would take begins gently — '+b.steps[0].charAt(0).toLowerCase()+b.steps[0].slice(1)+' From there, '+b.steps[1].charAt(0).toLowerCase()+b.steps[1].slice(1);
  if(len!=='Short')s+='\n\nAs it develops, remember that '+b.steps[2].charAt(0).toLowerCase()+b.steps[2].slice(1)+' And finally, '+b.steps[3].charAt(0).toLowerCase()+b.steps[3].slice(1);
  s+='\n\nOne thing worth holding onto: '+b.tip;
  if(len==='Detailed')s+=' If I were guiding a friend, I would add this — progress loves patience. Do the smallest true step today, notice what it teaches you, and let tomorrow build on real evidence rather than pressure.';
  return s+'\n\nShall we refine this together? Tell me your audience and I will reshape it for them.';}
function stream(el,text,statusEl,done){el.textContent='';statusEl.textContent='thinking…';let i=0;const words=text.split(' ');
  const iv=setInterval(()=>{i+=3;el.textContent=words.slice(0,i).join(' ');if(i>=words.length){clearInterval(iv);statusEl.textContent='done ✓';done&&done();}},28);}
$('ask').onclick=()=>{const p=$('prompt').value.trim();if(!p){$('prompt').focus();$('prompt').placeholder='Type a prompt first — or tap Surprise me 🎲';return;}
  lastPrompt=p;$('verdict').textContent='';const tone=$('tone').value,len=$('length').value,cre=+$('creativity').value;
  const na=novaAnswer(p,tone,len,cre),sa=sageAnswer(p,tone,len,cre);let finished=0;
  const finish=()=>{if(++finished>=(mode==='duet'?2:1)){
    db.history.unshift({p:p,nova:mode!=='sage'?na:'',sage:mode!=='nova'?sa:'',at:new Date().toLocaleString()});
    db.words+=(mode!=='sage'?na.split(/\s+/).length:0)+(mode!=='nova'?sa.split(/\s+/).length:0);save();renderDash();
    if(mode==='duet')$('verdict').textContent='🏆 Both answers are in — tap "Nova wins" or "Sage wins" under your favourite!';}};
  if(mode!=='sage')stream($('novaAnswer'),na,$('novaStatus'),finish);else{$('novaAnswer').innerHTML='<p class="placeholder">Nova is resting in Sage-only mode.</p>';$('novaStatus').textContent='resting';}
  if(mode!=='nova')stream($('sageAnswer'),sa,$('sageStatus'),finish);else{$('sageAnswer').innerHTML='<p class="placeholder">Sage is resting in Nova-only mode.</p>';$('sageStatus').textContent='resting';}
  document.querySelector('.panels').scrollIntoView({behavior:'smooth'});};
$('prompt').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))$('ask').click();});
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText($(b.dataset.copy).textContent);b.textContent='✓ Copied';setTimeout(()=>b.textContent='⧉ Copy',1400);});
document.querySelectorAll('[data-vote]').forEach(b=>b.onclick=()=>{if(!lastPrompt){$('verdict').textContent='Ask the duet first, then vote!';return;}
  if(b.dataset.vote==='Nova')db.nova++;else db.sage++;save();renderDash();
  $('verdict').textContent=(b.dataset.vote==='Nova'?'◆ Nova':'✿ Sage')+' wins this round! Score — Nova '+db.nova+' : '+db.sage+' Sage';});
/* ---------- dashboard ---------- */
function renderDash(){$('stPrompts').textContent=db.history.length;$('stWords').textContent=db.words.toLocaleString();
  $('stNova').textContent=db.nova;$('stSage').textContent=db.sage;
  $('history').innerHTML=db.history.length?db.history.slice(0,20).map(h=>'<div class="hist"><b>'+esc(h.at)+'</b> — '+esc(h.p)+'<p>'+esc((h.nova||h.sage).slice(0,240))+'…</p></div>').join(''):'<p class="muted">No prompts yet — ask your first question above.</p>';}
$('clearBtn').onclick=()=>{if(confirm('Clear all PromptDuet history and scores?')){db={history:[],nova:0,sage:0,words:0};save();renderDash();}};
$('exportBtn').onclick=()=>{const txt=db.history.map(h=>'['+h.at+'] '+h.p+'\n\n'+h.nova+'\n\n'+h.sage+'\n\n---\n').join('\n')||'No history yet.';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'}));a.download='promptduet-history.txt';a.click();};
countWords();renderDash();
