/* Calendar: month / week / day / list views, event pages, event editor */
(function(){
const P=window.PLUG;let calm='month',cald=null,evx=null,evNew=false;
const C=()=>window.CC;
const css=`
.cmon{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px}
.cmon .wd{text-align:center;font-size:12px;font-weight:800;opacity:.75;padding:2px 0}
.cmc{min-height:74px;border:0;border-radius:10px;background:color-mix(in srgb,#fff 78%,transparent);color:#241a1d;padding:3px;display:flex;flex-direction:column;align-items:stretch;gap:2px;text-align:left;overflow:hidden}
.cmc.out{opacity:.45}.cmc.td{box-shadow:inset 0 0 0 2px var(--mi)}.cmc.sel{box-shadow:inset 0 0 0 3px #241a1d}
.cmc .dn{font-weight:800;font-size:13px;padding:0 2px;display:flex;justify-content:space-between;align-items:center}
.cmc .dn i{font-style:normal;font-size:10px;font-weight:700;opacity:.6}
.chp{display:block;font-size:10.5px;line-height:1.25;font-weight:700;border-radius:5px;padding:1px 4px;background:var(--c);color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chp.dl{background:none;color:var(--c);box-shadow:inset 0 0 0 1.5px var(--c)}
.chp em{font-style:normal;opacity:.85}@media(max-width:599px){.chp em{display:none}}.chp.more{background:none;color:#241a1d;opacity:.65;padding:0 4px}
@media(min-width:900px){.cmc{min-height:108px;padding:5px}.chp{font-size:12px;padding:2px 6px}}
.calnav{display:flex;align-items:center;gap:8px;margin:14px 0 8px}.calnav b{flex:1;text-align:center;font-size:18px}
.calnav .mini{min-width:44px}
.tg{position:relative;display:grid;grid-template-columns:44px repeat(var(--n),minmax(var(--cw,0px),1fr));overflow-x:auto}
.tgw{overflow-x:auto;border:1px solid var(--line);border-radius:16px;background:var(--card)}
.tgh{position:sticky;top:0;z-index:2;background:var(--card);border-bottom:1px solid var(--line);font-weight:800;font-size:13px;text-align:center;padding:6px 2px;cursor:pointer}
.tgh.td{color:var(--top)}.tgh small{display:block;font-size:18px}
.tgad{border-bottom:1px solid var(--line);padding:3px;min-height:26px;display:flex;flex-direction:column;gap:2px}
.tgl{font-size:11px;color:var(--muted);text-align:right;padding-right:6px;transform:translateY(-7px)}
.tgc{position:relative;border-left:1px solid var(--line)}
.tgc .hr{height:44px;border-top:1px solid color-mix(in srgb,var(--line) 70%,transparent)}
.tge{position:absolute;left:2px;right:2px;border-radius:8px;background:var(--c);color:#fff;font-size:12px;font-weight:700;padding:3px 6px;overflow:hidden;text-align:left;border:0;line-height:1.25;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.tge span{display:block;font-weight:600;opacity:.85;font-size:11px}
.nowl{position:absolute;left:0;right:0;height:2px;background:#e0245e;z-index:1}.nowl::before{content:"";position:absolute;left:-4px;top:-4px;width:10px;height:10px;border-radius:50%;background:#e0245e}
.agd{margin:16px 0 6px;font-weight:800;display:flex;gap:8px;align-items:baseline}.agd small{color:var(--muted);font-weight:700}
.evh{display:grid;gap:10px}.evc{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:4px 16px}
.evi{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--line);align-items:flex-start}.evi:last-child{border-bottom:0}
.evi .k{flex:none;width:92px;font-size:13px;font-weight:800;color:var(--muted);padding-top:2px}.evi .v{flex:1;line-height:1.45;overflow-wrap:anywhere}
.evi .v a{color:var(--top);font-weight:700}
.leave{background:color-mix(in srgb,var(--c) 14%,var(--card));border-radius:18px;padding:14px 16px;font-weight:800;color:var(--c);display:flex;gap:10px;align-items:center}
.evacts{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0}
.etypes{display:flex;flex-wrap:wrap;gap:6px}
details.more{margin:8px 0}details.more summary{font-weight:800;cursor:pointer;padding:8px 0}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const mins=t=>{if(!t)return null;const[a,b]=t.split(':').map(Number);return a*60+(b||0)};
const hm=m=>{m=((m%1440)+1440)%1440;return C().pad(Math.floor(m/60))+':'+C().pad(m%60)};
const evs=()=>C().S.items.filter(x=>x.kind==='event'&&x.wt==='day'&&C().inF(x.sp));
const evOnD=d=>evs().filter(x=>x.wv===d||(x.end&&x.wv<d&&d<=x.end)).sort((a,b)=>(((a.wv===d&&a.time)||'')).localeCompare((b.wv===d&&b.time)||''));
const timed=(x,d)=>x.time&&x.wv===d&&!(x.end&&x.end>x.wv);
const ttxt=x=>{const c=C();if(x.end&&x.end>x.wv)return c.fmt(x.wv,{weekday:'short',month:'short',day:'numeric'})+' – '+c.fmt(x.end,{weekday:'short',month:'short',day:'numeric'});return c.fmt(x.wv,{weekday:'long',month:'long',day:'numeric'})+(x.time?' · '+c.ftime(x.time)+(x.etime?' – '+c.ftime(x.etime):''):' · All day')};
const leaveAt=x=>{if(!x.time||!(+x.trav))return null;return mins(x.time)-(+x.trav)-(+x.buf||0)};
const dls=d=>{try{return P.day.filter(f=>f!==calDay).flatMap(f=>f(d))}catch(e){return []}};
const typeName=x=>{const t=C().ET.find(y=>y[0]===x.et);return t?t[1]:'Event'};

function head(title){const c=C();
const seg='<div class="seg">'+[['month','Month'],['week','Week'],['day','Day'],['list','List']].map(m=>'<button class="'+(calm===m[0]?'on':'')+'" data-act="calm" data-c="'+m[0]+'">'+m[1]+'</button>').join('')+'</div>';
return c.top('Calendar','<span></span>','<button class="pillbtn" data-act="evnew" data-c="'+(cald||c.today())+'">+ Event</button>','<p class="meta" style="margin-top:6px">Appointments, plans, trips and deadlines</p>'+seg,'#2f5d8a')}
function nav(lbl){return '<div class="calnav"><button class="mini" data-act="calmv" data-c="-1" aria-label="Back">‹</button><b>'+lbl+'</b><button class="mini" data-act="calmv" data-c="1" aria-label="Forward">›</button><button class="mini" data-act="calt">Today</button></div>'}

function monthV(){const c=C(),f=c.pd(cald);f.setDate(1);const m=f.getMonth(),s=c.wkOf(c.ymd(f)),MC=c.MC[m];
let h='<div><div><div class="mcard" style="--mb:'+MC[0]+';--mf:'+MC[1]+';--mi:'+MC[2]+'"><span class="vname">'+c.esc(c.fmt(c.ymd(f),{month:'long'}).toLowerCase())+'</span><div><div class="mtop"><small>'+f.getFullYear()+'</small><b class="mnum">'+c.pad(m+1)+'</b></div><div class="cmon">'+c.WD.map(w=>'<div class="wd">'+w+'</div>').join('');
for(let i=0;i<42;i++){const d=c.addD(s,i),dd=c.pd(d);if(i>=35&&dd.getMonth()!==m)break;const ev=evOnD(d),dl=dls(d),td=c.onDay(d).filter(x=>x.kind!=='event').length,all=[...ev.map(x=>'<span class="chp" style="--c:'+c.evc(x)+'">'+(timed(x,d)?'<em>'+c.esc(c.ftime(x.time).replace(/:00| /g,''))+' </em>':'')+(x.away?'✈︎ ':'')+c.esc(x.title)+'</span>'),...dl.map(z=>'<span class="chp dl" style="--c:'+z.c+'">'+c.esc(z.text)+'</span>')];
h+='<button class="cmc'+(dd.getMonth()!==m?' out':'')+(d===c.today()?' td':'')+(d===cald?' sel':'')+'" data-act="calsel" data-c="'+d+'"><span class="dn">'+dd.getDate()+(td?'<i>'+td+'•</i>':'')+'</span>'+all.slice(0,3).join('')+(all.length>3?'<span class="chp more">+'+(all.length-3)+' more</span>':'')+'</button>'}
h+='</div></div></div></div><div style="max-width:760px">'+dayAgenda(cald)+'</div></div>';return h}

function dayAgenda(d){const c=C(),ev=evOnD(d),dl=dls(d),td=c.onDay(d).filter(x=>x.kind!=='event');
let h='<h2 class="sec">'+c.esc(c.fmt(d,{weekday:'long',month:'short',day:'numeric'}))+'<button class="mini" style="--c:var(--top)" data-act="evnew" data-c="'+d+'">+ Event</button></h2>';
h+=ev.length?ev.map(x=>evCard(x,d)).join(''):'<p class="empty">No events.</p>';
if(dl.length)h+='<h3 class="sec">Deadlines</h3>'+dl.map(z=>'<button class="evr" style="--c:'+z.c+'" data-act="go" data-c="'+c.esc(z.go||'apps')+'"><span class="et">Due</span><span class="eb"><b>'+c.esc(z.text)+'</b><span>'+c.esc(z.sub||'')+'</span></span></button>').join('');
h+='<button class="pl panel" style="width:100%;margin-top:10px" data-act="calday" data-c="'+d+'"><span class="txt"><b>'+td.length+' to-do'+(td.length===1?'':'s')+' that day</b>Open the day in Plan</span>›</button>';return h}

function evCard(x,d){const c=C(),multi=x.end&&x.end>x.wv,lv=leaveAt(x),n=multi?Math.round((c.pd(d)-c.pd(x.wv))/864e5)+1:0,tot=multi?Math.round((c.pd(x.end)-c.pd(x.wv))/864e5)+1:0;
return '<button class="evr" style="--c:'+c.evc(x)+'" data-act="evopen" data-id="'+c.esc(x.id)+'"><span class="et">'+(multi?'Day '+n+'/'+tot:x.time?c.ftime(x.time):'All day')+'</span><span class="eb"><b>'+(x.away?'✈︎ ':'')+c.esc(x.title)+'</b><span>'+[typeName(x),x.etime&&!multi?'until '+c.ftime(x.etime):'',x.loc?c.esc(x.loc.split('\n')[0]):'',lv!=null&&x.wv===d?'leave by '+c.ftime(hm(lv)):''].filter(Boolean).join(' · ')+'</span></span></button>'}

function grid(days){const c=C(),S0=6*60,E0=24*60,H=44,now=new Date(),nm=now.getHours()*60+now.getMinutes();
let h='<div class="tgw"><div class="tg" style="--n:'+days.length+';--cw:'+(days.length>1?'96px':'0px')+'"><div class="tgh"></div>'+days.map(d=>'<div class="tgh'+(d===c.today()?' td':'')+'" data-act="calsel2" data-c="'+d+'">'+c.esc(c.fmt(d,{weekday:'short'}))+'<small>'+c.pd(d).getDate()+'</small></div>').join('');
h+='<div class="tgad tgl" style="transform:none;font-size:10px">all day</div>'+days.map(d=>'<div class="tgad">'+[...evOnD(d).filter(x=>!timed(x,d)).map(x=>'<button class="chp" style="--c:'+c.evc(x)+';border:0;text-align:left" data-act="evopen" data-id="'+c.esc(x.id)+'">'+(x.away?'✈︎ ':'')+c.esc(x.title)+'</button>'),...dls(d).map(z=>'<span class="chp dl" style="--c:'+z.c+'">'+c.esc(z.text)+'</span>')].join('')+'</div>').join('');
h+='<div>';for(let m=S0;m<E0;m+=60)h+='<div class="hr tgl" style="height:'+H+'px">'+(m===S0?'':c.ftime(hm(m)).replace(':00',''))+'</div>';h+='</div>';
days.forEach(d=>{const t=evOnD(d).filter(x=>timed(x,d)).map(x=>({x,s:Math.max(S0,mins(x.time)),e:Math.max(mins(x.time)+30,mins(x.etime)||mins(x.time)+60)})).sort((a,b)=>a.s-b.s),lanes=[];
t.forEach(o=>{let i=lanes.findIndex(e=>e<=o.s);if(i<0){i=lanes.length;lanes.push(0)}lanes[i]=o.e;o.l=i});const nl=Math.max(1,lanes.length);
h+='<div class="tgc" data-act="calslot" data-c="'+d+'">';for(let m=S0;m<E0;m+=60)h+='<div class="hr"></div>';
t.forEach(o=>{const w=100/nl;h+='<button class="tge" style="--c:'+c.evc(o.x)+';top:'+((o.s-S0)/60*H)+'px;height:'+Math.max(22,(o.e-o.s)/60*H-2)+'px;left:calc('+(o.l*w)+'% + 2px);width:calc('+w+'% - 4px);right:auto" data-act="evopen" data-id="'+c.esc(o.x.id)+'">'+c.esc(o.x.title)+'<span>'+c.ftime(o.x.time)+(o.x.loc?' · '+c.esc(o.x.loc.split('\n')[0]):'')+'</span></button>'});
if(d===c.today()&&nm>=S0)h+='<div class="nowl" style="top:'+((nm-S0)/60*H)+'px"></div>';h+='</div>'});
return h+'</div></div><p class="hint">Tap an empty spot to add an event at that time.</p>'}

function listV(){const c=C(),t=c.today();let h='',n=0;
for(let i=0;i<90;i++){const d=c.addD(cald<t?t:cald,i),ev=evOnD(d),dl=dls(d);if(!ev.length&&!dl.length)continue;n++;
h+='<div class="agd">'+c.esc(c.fmt(d,{weekday:'long',month:'short',day:'numeric'}))+'<small>'+(d===t?'Today':d===c.addD(t,1)?'Tomorrow':'')+'</small></div>'+ev.map(x=>evCard(x,d)).join('')+dl.map(z=>'<button class="evr" style="--c:'+z.c+'" data-act="go" data-c="'+c.esc(z.go||'apps')+'"><span class="et">Due</span><span class="eb"><b>'+c.esc(z.text)+'</b><span>'+c.esc(z.sub||'')+'</span></span></button>').join('')}
return h||'<p class="empty" style="margin-top:16px">Nothing in the next 90 days.</p>'}

P.views.cal=function(){const c=C();if(!cald)cald=c.today();let h=head()+'<main class="wrap list">';
if(calm==='month'){const f=c.pd(cald);h+=nav(c.fmt(cald,{month:'long',year:'numeric'}))+monthV()}
else if(calm==='week'){const s=c.wkOf(cald),days=[...Array(7)].map((_,i)=>c.addD(s,i));h+=nav(c.fmt(s,{month:'short',day:'numeric'})+' – '+c.fmt(c.addD(s,6),{month:'short',day:'numeric'}))+grid(days)}
else if(calm==='day'){h+=nav(c.fmt(cald,{weekday:'short',month:'short',day:'numeric'}))+'<div class="cols"><div>'+grid([cald])+'</div><div>'+dayAgenda(cald)+'</div></div>'}
else h+=nav('From '+c.fmt(cald<c.today()?c.today():cald,{month:'short',day:'numeric'}))+listV();
h+='<p class="hint" style="margin-top:18px">Google Calendar: not connected yet. You\'ll be able to connect it in Style.</p>';
return h+'</main>'};

/* event page */
P.routes.push(['ev-',r=>{const c=C(),x=c.S.items.find(y=>y.id===r.slice(3));if(!x)return '<main class="wrap list"><p class="empty">That event was deleted.</p><button class="mini" data-act="go" data-c="cal">Back to Calendar</button></main>';
const col=c.evc(x),lv=leaveAt(x),q=encodeURIComponent((x.loc||'').replace(/\n/g,', '));
let h=c.top(c.esc(x.title),c.back('cal','Calendar'),'<button class="pillbtn" data-act="evedit" data-id="'+c.esc(x.id)+'">Edit</button>','<p class="meta" style="margin-top:6px">'+c.esc(typeName(x))+' · '+c.esc(ttxt(x))+(x.away?' · away':'')+'</p>',col)+'<main class="wrap list" style="max-width:760px"><div class="evh" style="--c:'+col+'">';
if(lv!=null)h+='<div class="leave">🚗 Leave by '+c.ftime(hm(lv))+'<span style="font-weight:600;color:var(--ink,inherit);opacity:.8">'+(+x.trav)+' min travel'+((+x.buf)?' + '+(+x.buf)+' min buffer':'')+'</span></div>';
const row=(k,v)=>v?'<div class="evi"><span class="k">'+k+'</span><span class="v">'+v+'</span></div>':'';
const lines=t=>c.esc(t||'').replace(/\n/g,'<br>');
h+='<div class="evc">'+row('When',c.esc(ttxt(x)))+row('Where',x.loc?lines(x.loc)+'<br><a href="https://maps.apple.com/?daddr='+q+'" target="_blank" rel="noopener">Directions in Apple Maps</a> · <a href="https://www.google.com/maps/dir/?api=1&destination='+q+'" target="_blank" rel="noopener">Google Maps</a>':'')+row('Parking',lines(x.park))+row('Dress code',lines(x.dress))+row('Who',lines(x.who))+row('Link',x.link?'<a href="'+c.esc(/^https?:/i.test(x.link)?x.link:'https://'+x.link)+'" target="_blank" rel="noopener">'+c.esc(x.link)+'</a>':'')+row('Notes',lines(x.note))+'</div>';
const br=x.bring||[];h+='<h2 class="sec">What to bring · '+br.filter(b=>b.d).length+' of '+br.length+'</h2>'+br.map(b=>'<button class="item'+(b.d?' done':'')+'" data-act="evbr" data-id="'+c.esc(x.id)+'" data-c="'+c.esc(b.id)+'">'+c.box()+'<span class="txt">'+c.esc(b.t)+'</span></button>').join('')+'<form class="add" id="evbrf" data-id="'+c.esc(x.id)+'"><input placeholder="Add something to bring" autocomplete="off" enterkeyhint="done"><button>Add</button></form>';
h+='<h2 class="sec">Plan ahead</h2><div class="evacts"><button class="mini" data-act="evprep" data-id="'+c.esc(x.id)+'">Add "get ready" to the day before</button>'+(lv!=null?'<button class="mini" data-act="evleave" data-id="'+c.esc(x.id)+'">Add "leave at '+c.ftime(hm(lv))+'" to my to-dos</button>':'')+'<button class="mini" data-act="evics" data-id="'+c.esc(x.id)+'">Add to my phone calendar</button><button class="mini" data-act="evdup" data-id="'+c.esc(x.id)+'">Duplicate</button></div>';
return h+'</div></main>'}]);

/* editor */
function sheet(){const c=C(),x=evx;const chip=(k,v,lab,on,col)=>'<button class="cc'+(on?' on':'')+'"'+(col?' style="--c:'+col+'"':'')+' data-act="evset" data-k="'+k+'" data-c="'+v+'">'+lab+'</button>';
const spaces=Object.keys(c.SP).filter(k=>!c.SP[k].p||true);
c.openSheet('<h2>'+(evNew?'New event':'Edit event')+'</h2><label class="lab">What<input id="e_t" autocomplete="off" placeholder="Dentist, dinner with Sam, Beach trip"></label>'+
'<div class="lab">Type<div class="etypes">'+c.ET.map(t=>chip('et',t[0],t[1],x.et===t[0],t[2])).join('')+'</div></div>'+
'<div class="two"><label class="lab">Start date<input id="e_d" type="date"></label><label class="lab">End date<input id="e_e" type="date"></label></div>'+
'<div class="two"><label class="lab">Start time<input id="e_s" type="time"></label><label class="lab">End time<input id="e_f" type="time"></label></div><p class="hint" style="margin:-4px 4px 10px">Leave times blank for all day. Leave the end date blank for one day.</p>'+
'<label class="lab">Address or place<textarea id="e_l" rows="2" placeholder="Street, city"></textarea></label>'+
'<div class="two"><label class="lab">Travel time (min)<input id="e_tr" type="number" min="0" inputmode="numeric" placeholder="25"></label><label class="lab">Buffer (min)<input id="e_b" type="number" min="0" inputmode="numeric" placeholder="10"></label></div>'+
'<button class="stp" data-act="evset" data-k="away" data-c="1"><span style="display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;border:2px solid var(--top);'+(x.away?'background:var(--top);color:#fff':'')+'">'+(x.away?'✓':'')+'</span><span class="t">I\'ll be away or out (vacation, trip, sick day)</span></button>'+
'<details class="more"'+(x.park||x.dress||x.who||x.link||(x.bring||[]).length?' open':'')+'><summary>Parking, dress code, what to bring…</summary><label class="lab">Parking<textarea id="e_p" rows="2" placeholder="Garage on 5th, validate at front desk"></textarea></label><label class="lab">Dress code<input id="e_dr" autocomplete="off" placeholder="Business casual"></label><label class="lab">What to bring (one per line)<textarea id="e_br" rows="3" placeholder="ID&#10;Insurance card"></textarea></label><label class="lab">Who\'s going<input id="e_w" autocomplete="off"></label><label class="lab">Link<input id="e_k" inputmode="url" autocomplete="off" placeholder="Zoom, tickets, confirmation"></label></details>'+
'<label class="lab">Notes<textarea id="e_n" rows="2"></textarea></label><div class="lab">Space<div class="etypes">'+['life','cycle','mcat','writing'].filter(k=>c.SP[k]).map(k=>chip('sp',k,c.esc(c.SP[k].n),x.sp===k,c.spc(k))).join('')+'</div></div>'+
'<div class="row2">'+(evNew?'':'<button class="cancel" data-act="evdel">Delete</button>')+'<button class="cancel" data-act="close">Cancel</button><button class="go" data-act="evsave">Save</button></div>');
const $=c.$;$('#e_t').value=x.title||'';$('#e_d').value=x.wv||c.today();$('#e_e').value=x.end||'';$('#e_s').value=x.time||'';$('#e_f').value=x.etime||'';$('#e_l').value=x.loc||'';$('#e_tr').value=x.trav||'';$('#e_b').value=x.buf??'';$('#e_p').value=x.park||'';$('#e_dr').value=x.dress||'';$('#e_br').value=(x.bring||[]).map(b=>b.t).join('\n');$('#e_w').value=x.who||'';$('#e_k').value=x.link||'';$('#e_n').value=x.note||''}
function read(){const c=C(),$=c.$,x=evx;if(!$('#e_t'))return;x.title=$('#e_t').value;x.wv=$('#e_d').value||x.wv||c.today();const e=$('#e_e').value;x.end=e&&e>x.wv?e:'';x.time=$('#e_s').value;x.etime=$('#e_f').value;x.loc=$('#e_l').value.trim();x.trav=$('#e_tr').value;x.buf=$('#e_b').value;x.park=$('#e_p').value.trim();x.dress=$('#e_dr').value.trim();
const old=x.bring||[];x.bring=$('#e_br').value.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>{const o=old.find(b=>b.t===t);return o||{id:c.uid(),t,d:false}});x.who=$('#e_w').value.trim();x.link=$('#e_k').value.trim();x.note=$('#e_n').value}
const A=P.acts;
A.evnew=(b,id,v)=>{const c=C();evNew=true;evx={id:c.uid(),title:'',sp:'life',wt:'day',wv:v||c.today(),time:b.dataset.t||'',etime:'',kind:'event',done:false,note:'',et:'appt',bring:[]};if(evx.time)evx.etime=hm(mins(evx.time)+60);sheet();c.$('#e_t').focus()};
A.evedit=(b,id)=>{const c=C(),x=c.S.items.find(y=>y.id===id);if(!x)return;evNew=false;evx=JSON.parse(JSON.stringify(x));sheet()};
A.evopen=(b,id)=>{C().go('ev-'+id)};
A.evset=(b,id,v)=>{read();const k=b.dataset.k;if(k==='away')evx.away=!evx.away;else evx[k]=v;sheet()};
A.evsave=()=>{const c=C();read();evx.title=evx.title.trim()||'Event';const S=c.S,j=S.items.findIndex(y=>y.id===evx.id);if(j>-1)S.items[j]=evx;else S.items.push(evx);const nw=evNew;c.closeSheet();c.save();c.toast(nw?'Added to your calendar':'Saved')};
A.evdel=()=>{const c=C(),snap=JSON.stringify(c.S);c.S.items=c.S.items.filter(y=>y.id!==evx.id);c.closeSheet();if(c.route().startsWith('ev-'))c.go('cal');c.save();c.toast('Deleted',snap)};
A.evbr=(b,id,v)=>{const c=C(),x=c.S.items.find(y=>y.id===id),it=x&&(x.bring||[]).find(z=>z.id===v);if(!it)return;it.d=!it.d;c.save()};
A.evprep=(b,id)=>{const c=C(),x=c.S.items.find(y=>y.id===id);if(!x)return;const det=[x.dress?'Outfit: '+x.dress:'',(x.bring||[]).length?'Pack: '+x.bring.map(z=>z.t).join(', '):'',x.park?'Parking: '+x.park:''].filter(Boolean).join(' · ');c.S.items.push({id:c.uid(),title:'Get ready for '+x.title,sp:x.sp,wt:'day',wv:c.addD(x.wv,-1),time:'',kind:'task',done:false,note:det});c.save();c.toast('Added to '+c.fmt(c.addD(x.wv,-1),{weekday:'long'}))};
A.evleave=(b,id)=>{const c=C(),x=c.S.items.find(y=>y.id===id);if(!x)return;const lv=leaveAt(x);c.S.items.push({id:c.uid(),title:'Leave for '+x.title,sp:x.sp,wt:'day',wv:x.wv,time:hm(lv),kind:'task',done:false,note:x.loc||''});c.save();c.toast('Added at '+c.ftime(hm(lv)))};
A.evdup=(b,id)=>{const c=C(),x=c.S.items.find(y=>y.id===id);if(!x)return;evNew=true;evx=JSON.parse(JSON.stringify(x));evx.id=c.uid();(evx.bring||[]).forEach(z=>{z.id=c.uid();z.d=false});delete evx.gid;sheet()};
A.evics=(b,id)=>{const c=C(),x=c.S.items.find(y=>y.id===id);if(!x)return;const E=t=>String(t||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;'),D=d=>d.replace(/-/g,''),T=(d,t)=>D(d)+'T'+t.replace(':','')+'00';
const desc=[x.park?'Parking: '+x.park:'',x.dress?'Dress code: '+x.dress:'',(x.bring||[]).length?'Bring: '+x.bring.map(z=>z.t).join(', '):'',x.who?'Who: '+x.who:'',x.link||'',x.note||''].filter(Boolean).join('\n');
let L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Command Center//EN','BEGIN:VEVENT','UID:'+x.id+'@commandcenter','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','SUMMARY:'+E(x.title)];
if(x.time&&!(x.end&&x.end>x.wv)){L.push('DTSTART:'+T(x.wv,x.time));L.push('DTEND:'+T(x.wv,x.etime||hm(mins(x.time)+60)))}else{L.push('DTSTART;VALUE=DATE:'+D(x.wv));L.push('DTEND;VALUE=DATE:'+D(c.addD(x.end||x.wv,1)))}
if(x.loc)L.push('LOCATION:'+E(x.loc.replace(/\n/g,', ')));if(desc)L.push('DESCRIPTION:'+E(desc));if(x.link)L.push('URL:'+E(x.link));
if(x.time){const lead=(+x.trav||0)+(+x.buf||0)+15;L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+E(x.title),'TRIGGER:-PT'+lead+'M','END:VALARM')}
L.push('END:VEVENT','END:VCALENDAR');const blob=new Blob([L.join('\r\n')],{type:'text/calendar'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=(x.title||'event').replace(/[^\w\- ]+/g,'')+'.ics';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},2000)};
A.calm=(b,id,v)=>{calm=v;C().render()};
A.calmv=(b,id,v)=>{const c=C(),n=+v;if(calm==='month'){const f=c.pd(cald);f.setDate(1);f.setMonth(f.getMonth()+n);cald=c.ymd(f)}else cald=c.addD(cald,n*(calm==='week'?7:calm==='list'?30:1));c.render()};
A.calt=()=>{cald=C().today();C().render()};
A.calsel=(b,id,v)=>{cald=v;C().render()};
A.calsel2=(b,id,v)=>{cald=v;calm='day';C().render()};
A.calday=(b,id,v)=>{C().setPlan(v,'day');C().go('plan')};
A.calslot=(b,id,v,e)=>{if(e.target.closest('.tge'))return;const r=b.getBoundingClientRect(),m=6*60+Math.floor((e.clientY-r.top)/44*2)*30;b.dataset.t=hm(m);A.evnew(b,id,v)};
P.subs.evbrf=e=>{const c=C(),inp=e.target.querySelector('input'),v=inp.value.trim();if(!v)return;const x=c.S.items.find(y=>y.id===e.target.dataset.id);if(!x)return;(x.bring=x.bring||[]).push({id:c.uid(),t:v,d:false});c.save();const f=document.querySelector('#evbrf input');if(f)f.focus()};
function calDay(){return []}
})();
