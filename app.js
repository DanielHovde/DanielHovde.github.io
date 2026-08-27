const KEY="harbor-web-v1";
let S=JSON.parse(localStorage.getItem(KEY)||"null")||{name:"",ok:0,i:0,a:{},done:0};
const save=()=>localStorage.setItem(KEY,JSON.stringify(S));
const el=id=>document.getElementById(id);
function score(){
  const raw={},w={};
  const add=(k,v,wt)=>{raw[k]=(raw[k]||0)+v*wt;w[k]=(w[k]||0)+4*wt};
  Q.forEach(it=>{
    const a=S.a[it.id]; if(a===undefined||a==="")return;
    if(!it.type||it.type==="scale"){let v=+a; if(it.inv)v=4-v; Object.entries(it.d||{}).forEach(([k,wt])=>add(k,v,wt));}
    if(it.type==="choice"){const o=(it.o||[]).find(x=>x.v===a); if(o&&o.d) Object.entries(o.d).forEach(([k,wt])=>add(k,4,wt));}
  });
  const pct={}; Object.keys(raw).forEach(k=>pct[k]=Math.round(raw[k]/w[k]*100));
  const ranked=ARCH.map(ar=>({...ar,s:Math.round(ar.k.reduce((t,k)=>t+(pct[k]||0),0)/ar.k.length)})).sort((a,b)=>b.s-a.s);
  return {pct,p:ranked[0],x:ranked[1],flag:+S.a.q53>=3,ext:S.a.q54==="ja"};
}
function render(){
  const app=el("app");
  if(!S.ok){
    app.innerHTML=`<p class="k">Harbor</p><h1>56 spørsmål. Ett skjema.</h1>
    <p class="mute">Ikke diagnose. Ikke behandling. 18+. Ved fare for liv: 113. Et menneske: 116 123.</p>
    <div class="card"><label class="mute">Hva skal Harbor kalle deg
    <input id="nm" value="${S.name||""}" placeholder="Fornavn"></label>
    <label class="opt"><input type="checkbox" id="ad"> Jeg er 18 eller eldre. Dette stiller ikke diagnose.</label>
    <div class="row"><button class="btn" id="go">Start skjemaet</button></div></div>`;
    el("go").onclick=()=>{
      const n=el("nm").value.trim(); if(!n||!el("ad").checked)return;
      S.name=n;S.ok=1;S.i=0;save();render();
    };
    return;
  }
  if(S.done){
    const r=score();
    app.innerHTML=`<p class="k">Havnekart · ikke diagnose</p><h1>${r.p.n}</h1>
    <p>${r.p.line}</p><p class="mute">Ved siden av: ${r.x.n}. ${r.x.line}</p>
    ${r.flag?`<div class="card">Tunge tanker om livet. 113 ved fare. 116 123 for et menneske.</div>`:""}
    ${r.ext?`<div class="card">Ytre opplevelser tatt som sanne: snakk med lege / 116 117.</div>`:""}
    <div class="card">${DIMS.map(d=>{const n=r.pct[d.id]||0;return `<div class="dim"><div>${d.l}<div class="b"><i style="width:${n}%"></i></div></div><small>${n}</small></div>`}).join("")}</div>
    <div class="row"><button class="btn g" id="again">Ta skjemaet på nytt</button></div>`;
    el("again").onclick=()=>{S.i=0;S.a={};S.done=0;save();render();};
    return;
  }
  const it=Q[S.i], ch=CH.find(c=>c.id===it.ch), prev=S.i?Q[S.i-1].ch:null, beat=prev!==it.ch;
  let field="";
  const val=S.a[it.id];
  if(!it.type||it.type==="scale"){
    field=SCALE.map((l,i)=>`<label class="opt ${String(val)===String(i)?"on":""}"><input type="radio" name="q" value="${i}" ${String(val)===String(i)?"checked":""}> ${l}</label>`).join("");
  } else if(it.type==="choice"){
    field=it.o.map(o=>`<label class="opt ${val===o.v?"on":""}"><input type="radio" name="q" value="${o.v}" ${val===o.v?"checked":""}> ${o.l}</label>`).join("");
  } else if(it.type==="multi"){
    const set=new Set(Array.isArray(val)?val:[]);
    field=it.o.map(o=>`<label class="opt ${set.has(o.v)?"on":""}"><input type="checkbox" name="q" value="${o.v}" ${set.has(o.v)?"checked":""}> ${o.l}</label>`).join("");
  } else {
    field=`<textarea id="tx" placeholder="${it.ph||""}">${val||""}</textarea>`;
  }
  app.innerHTML=`${beat?`<p class="k">${ch.t}</p><p class="mute">${ch.b}</p>`:`<p class="k">${ch.t}</p>`}
    <div class="bar"><i style="width:${(S.i/Q.length)*100}%"></i></div>
    <div class="card"><div class="mute">Spørsmål ${S.i+1} / ${Q.length}</div>
    <h1>${it.q}</h1><div class="why">${it.w}</div>${field}</div>
    <div class="row">
      <button class="btn g" id="back" ${S.i===0?"disabled":""}>Forrige</button>
      <button class="btn" id="next">${S.i===Q.length-1?"Lag kartet":"Neste"}</button>
    </div>`;
  const read=()=>{
    if(it.type==="multi") return [...document.querySelectorAll("input[name=q]:checked")].map(x=>x.value);
    if(it.type==="text") return (el("tx")||{}).value||"";
    const x=document.querySelector("input[name=q]:checked"); return x?x.value:(S.a[it.id]??"");
  };
  el("next").onclick=()=>{
    const v=read();
    if(!it.opt && (v===""||v==null||(Array.isArray(v)&&!v.length))) return;
    S.a[it.id]=v; S.i++; if(S.i>=Q.length){S.done=1;S.i=Q.length;} save(); render(); window.scrollTo(0,0);
  };
  el("back").onclick=()=>{ if(S.i>0){S.i--; save(); render(); window.scrollTo(0,0);} };
}
render();
