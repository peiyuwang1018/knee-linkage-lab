
'use strict';
const data=JSON.parse(document.getElementById('wiki-data').textContent);
const files=new Map(data.files.map(f=>[f.path,f]));
const allForces=Object.values(data.cases).flatMap(c=>c.rows.flatMap(r=>r.forces));
const forceMin=Math.min(0,...allForces),forceMax=Math.max(1,...allForces);
const M='kneelab/model.py', A='kneelab/api.py', S='kneelab/scan.py', X='kneelab/export.py';
const params=new URLSearchParams(location.search);
let lang=params.get('lang')==='zh'?'zh':'en', frame=60, ratio='1', stage=4, route=0, node=0;
const $=id=>document.getElementById(id);
const L=value=>{const [zh,en]=value.split('|');return lang==='en'&&en?en:zh};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n=(v,d=2)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});
const H=(id,txt,cls='')=>`<a href="#${esc(id)}" class="${cls}">${esc(txt)}</a>`;
const F=(path,txt)=>H('file/'+path,txt||path,'txtlink codepath');
const chapters=data.operations;
const chapterKeys=Object.keys(chapters);
const paths=['home','trace','map','files','verify',...chapterKeys];
const titles=['计算手册|Handbook','逐帧计算单|Frame worksheet','代码架构|Code architecture','源文件索引|Source index','复算与边界|Reproduction & limits',...chapterKeys.map(key=>chapters[key].title)];
const groups={
 inputs:{label:'配置与算例|Inputs & examples',icon:'🧰'},
 mechanics:{label:'杆力与结果|Linkage & results',icon:'📐'},
 runtime:{label:'程序入口与运行环境|Entry points & runtime',icon:'⚙️'},
 ui:{label:'界面与读数|Interface & readouts',icon:'🖥️'},
 checks:{label:'验证与测试|Verification',icon:'🧪'},
 chain:{label:'链传动分支|Chain transmission',icon:'🔗'}
};
const subtitles=['工作台导览|Handbook overview','足端力怎样分给两根杆|From foot load to rod forces','一次请求经过哪些文件|Trace a request','逐文件阅读实现|Browse the implementation','用手算与测试核对结果|Check a result independently'];
const mark=`<svg class="mark" viewBox="0 0 44 44" aria-hidden="true"><rect width="44" height="44" rx="9" fill="#1d2933"/><path d="m12 10 18 12-15 13" stroke="#dbeafa" stroke-width="4.5" fill="none"/><path d="m15 8 20 13-16 16" stroke="#ea9956" stroke-width="1.5" fill="none"/><g fill="#1d2933" stroke="#f6f8fa" stroke-width="2"><circle cx="12" cy="10" r="3"/><circle cx="30" cy="22" r="4"/><circle cx="15" cy="35" r="3"/></g></svg>`;
function page(){
 let target;
 try{target=decodeURIComponent(location.hash.slice(1))}catch{return 'home'}
 if(target==='verify/reading-order')return 'verify';
 if(target==='file/static/guide.html')return 'linkage';
 if(target==='file/static/chain-guide.html')return 'chain';
 const chapter=target.split('/')[0];
 if(chapterKeys.includes(chapter))return chapter;
 return paths.includes(target)||target.startsWith('file/')&&files.has(target.slice(5))?target:'home';
}
function workbenchUrl(chapter){
 const filename=chapter==='chain'?'chain.html':'index.html';
 return siteAsset('./'+filename);
}
function siteAsset(href){
 if(location.protocol==='file:'&&href.startsWith('./'))return 'https://peiyuwang1018.github.io/knee-linkage-lab/'+href.slice(2);
 return href;
}
function headingIcon(icon){return `<span class="heading-emoji" aria-hidden="true">${icon}</span>`}
function brief(title,subtitle,lead='',icon=''){return `<div class="eyebrow">${esc(L(subtitle))}</div><h1>${icon?headingIcon(icon):''}${esc(L(title))}</h1>${lead?`<p class="intro">${esc(L(lead))}</p>`:''}`}
function navItem(id,title,index,current){return `<a class="nav${current===id?' active':''}" href="#${id}" ${current===id?'aria-current="page"':''}><i aria-hidden="true">${['⌂','∑','⋈','≡','✓','↔','⚙'][index]}</i>${esc(L(title))}</a>`}
function chrome(current){
 const selected=current.startsWith('file/')?'files':current;
 $('rail').innerHTML=`<div class="brandgroup"><a class="brand" href="#home">${mark}<div><b>Knee Linkage Lab</b><small>Mechanics handbook</small></div></a></div><label><input class="search" id="search" type="search" aria-label="${L('搜索手册|Search handbook')}" placeholder="${L('搜索文件或原理…|Search files or principles…')}"></label><div class="searchhits" id="hits" aria-live="polite"></div><nav><div class="groupname">${L('阅读导航|HANDBOOK')}</div>${paths.slice(0,5).map((x,i)=>navItem(x,titles[i],i,selected)).join('')}<div class="groupname">${L('工作台操作|WORKBENCH OPERATION')}</div>${chapterKeys.map(x=>navItem(x,chapters[x].title,paths.indexOf(x),selected)).join('')}<div class="groupname">${L('常用源码|SOURCE SHORTCUTS')}</div>${[M,S,'tests/test_mechanics.py'].map(p=>H('file/'+p,p.split('/').pop(),'nav codepath')).join('')}</nav><div class="railfoot">Quadrunoid · Knee Linkage Lab<br>Python / JavaScript</div>`;
 $('bar').innerHTML=`<button class="menu smallbtn" id="menu" aria-controls="rail" aria-expanded="${document.body.classList.contains('open')}">☰ ${L('目录|Menu')}</button><span>Wiki / ${esc(L(titles[paths.indexOf(selected)]))}</span><div class="tools"><div class="lang" aria-label="Language"><button data-lang="en" class="${lang==='en'?'on':''}" aria-pressed="${lang==='en'}" lang="en">EN</button><button data-lang="zh" class="${lang==='zh'?'on':''}" aria-pressed="${lang==='zh'}" lang="zh">中文</button></div><a class="barlink" href="${workbenchUrl(current==='chain'||(current.startsWith('file/')&&files.get(current.slice(5))?.group==='chain')?'chain':'linkage')}">${L('计算工作台|Workbench')}</a></div>`;
 $('search').oninput=e=>{
  const term=e.target.value.trim().toLowerCase();
  if(!term){$('hits').innerHTML='';return}
  const hits=[];
  for(const key of chapterKeys){
   const chapter=chapters[key];
   if(chapter.title.toLowerCase().includes(term))hits.push(H(key,L(chapter.title),'hit'));
   for(const topic of chapter.sections){
    if([topic.title,...topic.items,topic.formula||''].join(' ').toLowerCase().includes(term))
     hits.push(H(key+'/'+topic.id,L(topic.title),'hit'));
   }
  }
  for(const f of data.files){
   if([f.path,f.title,f.body,f.rule].join(' ').toLowerCase().includes(term))hits.push(H('file/'+f.path,f.path,'hit'));
  }
  $('hits').innerHTML=hits.join('')||`<span class="searchempty">${L('没有匹配条目|No matching entries')}</span>`;
 };
 $('menu').onclick=()=>{$('menu').setAttribute('aria-expanded',String(document.body.classList.toggle('open')))};
 document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang;const u=new URL(location.href);u.searchParams.set('lang',lang);try{history.replaceState(null,'',u)}catch{}render();if(chapterKeys.includes(page()))positionPage()});
}
function sourceLine(path,needle){const i=files.get(path).source.findIndex(s=>s.includes(needle));if(i<0)throw Error('Missing source anchor '+path+' '+needle);return i+1}

const grammarFor={py:'python',js:'javascript',mjs:'javascript',cjs:'javascript',html:'markup',css:'css',json:'json',yml:'yaml'};
const colouredFiles=new Map();

// Tokenise the whole file so that excerpts retain multiline string and comment context.
function colourLines(source,language){
 const lines=[''];
 function append(token,classes=[]){
  if(Array.isArray(token)){token.forEach(child=>append(child,classes));return;}
  if(typeof token!=='string'){
   append(token.content,[...classes,token.type].concat(token.alias||[]));return;
  }
  token.split('\n').forEach((part,i)=>{
   if(i)lines.push('');
   if(part)lines[lines.length-1]+=classes.length?`<span class="token ${classes.join(' ')}">${esc(part)}</span>`:esc(part);
  });
 }
 append(Prism.tokenize(source,Prism.languages[language]));
 return lines;
}
const sharingBlocks=[
 ['stiffness = sum','stiffness = sum','等效刚度|Torsional stiffness'],
 ['if stiffness <=','raise ValueError("No torsional','奇异位形检查|Singularity check'],
 ['twist = output_torque','return [k*b','弹性转角与杆力|Elastic twist and rod forces']
];
function excerpt(path,start,count=7,full=false){
 const f=files.get(path),ln=typeof start==='string'?sourceLine(path,start):start;
 const from=full?1:ln,end=full?f.source.length:Math.min(ln+count-1,f.source.length);
 const language=grammarFor[path.split('.').pop()];
 if(!colouredFiles.has(path))colouredFiles.set(path,colourLines(f.source.join('\n'),language));
 const lines=colouredFiles.get(path);
 const blocks=path===M?sharingBlocks.map(([a,b,name],i)=>({lo:sourceLine(path,a),hi:sourceLine(path,b),name,i})).filter(b=>b.hi>=from&&b.lo<=end):[];
 const legend=blocks.length?`<div class="blocklegend">${blocks.map(b=>`<span class="group-${b.i}">L${b.lo}${b.hi!==b.lo?'–'+b.hi:''} · ${L(b.name)}</span>`).join('')}</div>`:'';
 const rows=lines.slice(from-1,end).map((line,i)=>{
  const no=from+i,group=blocks.find(b=>b.lo<=no&&b.hi>=no);
  return `<span class="srcrow${group?' group-'+group.i:no===ln?' focus':''}"><span class="ln" aria-hidden="true">${no}</span><span class="src">${line}</span></span>`;
 });
 const pretty={markup:'HTML',python:'Python',javascript:'JavaScript',css:'CSS',json:'JSON',yaml:'YAML'};
 return `<div class="codebox"><div class="codehead"><span>${esc(path)} · L${from}–${end}</span><span>${pretty[language]}</span></div><pre tabindex="0"><code>${rows.join('\n')}</code></pre>${legend}</div>`;
}
function terminal(commands){
 return `<div class="codebox"><div class="codehead"><span>Terminal</span><span>Shell</span></div><pre tabindex="0"><code>${colourLines(commands,'bash').join('\n')}</code></pre></div>`;
}

function fileList(fs){
 return `<div class="filegrid">${fs.map(f=>`<a class="filelink" href="#file/${f.path}"><b>${esc(f.path)}</b><small class="file-tag" data-role="${esc(f.role)}">${esc(L(f.title))}</small></a>`).join('')}</div>`;
}
function indexPage(){
 const intro=brief(titles[3],'实现参考|IMPLEMENTATION REFERENCE','按职责选文件。每一项都附有实际代码、输入输出关系和阅读提示。|Choose a file by responsibility. Each entry gives implementation excerpts, a data relationship and a reading cue.','🗂️');
 return intro+Object.entries(groups).map(([key,group])=>
  `<section class="filegroup"><h2>${headingIcon(group.icon)}${esc(L(group.label))}</h2>${fileList(data.files.filter(f=>f.group===key))}</section>`
 ).join('');
}
function filePage(f){return `<div class="eyebrow">${H('files',L(titles[3]))} / ${L(groups[f.group].label)}</div><h1 class="filetitle">${esc(f.path.split('/').pop())}</h1><h2>${esc(L(f.title))}</h2><p class="intro">${esc(L(f.body))}</p><div class="math">${esc(f.rule)}</div><p>${esc(L(f.read))}</p>${f.path===M?H('trace',L('打开逐帧计算单|Open the frame worksheet'),'btn primary'):''}<section class="section"><h2>${L('实现片段|Implementation excerpt')}</h2>${excerpt(f.path,f.line)}<details><summary>${L('查看完整文件|Read full file')} · ${f.source.length} ${L('行|lines')}</summary>${excerpt(f.path,f.line,0,true)}</details></section><div class="actions">${H('map',L(titles[2]),'btn')}${H('files',L(titles[3]),'btn')}</div>`}
const R=()=>data.cases[ratio].rows[frame];
const testPath='tests/test_mechanics.py';
const stages=[
 ['任务与轨迹|Motion','quintic','t → q, q̇, q̈','每个单程使用归一化时间 u=t/T，回程从零计时。五次插值使起点和终点的速度、加速度均为零。默认 T=2 s，往返共 4 s。|Normalise each pass to u=t/T, restarting time on the return. The quintic gives zero speed and acceleration at the ends. The default pass lasts 2 s, so a round trip lasts 4 s.','s(u)=10u³−15u⁴+6u⁵\nq=qₐ+(qᵦ−qₐ)s(u)','def quintic','test_margin_limits_both_directions',r=>`t = ${n(r.t)} s    q = ${n(r.q_deg)}°    q̇ = ${n(r.qdot,4)} rad/s`],
 ['足端与载荷|Foot load','pose','q, d, s → K, Fz','足固定于 (0,0)，髋 O 的 x=0。大腿长 d、小腿长 s 决定髋高与膝点 K。默认恒载下单腿承重 50%。轨迹载荷模式另用 ḧ=h″q̇²+h′q̈。|The foot stays at (0,0) and hip O at x=0. Thigh d and shank s determine hip height and knee K. Default constant load supports half the mass. Trajectory mode uses ḧ=h″q̇²+h′q̈.','h=√(d²+s²+2ds cos q)\nFz=m · share · g · load_factor   [constant]\nFz=m · share · (g+ḧ)   [trajectory]','factor = c.load_factor','test_height_acceleration_finite_difference',r=>`h = ${n(r.hip[1],5)} m    xₖ = ${n(r.knee[0],5)} m\n80 × 0.5 × 9.81 × 1 = ${n(r.fz,1)} N`],
 ['膝力矩|Knee moment','cycle','Fz, xₖ → τout','地面力竖直向上，作用线通过足端。膝点到这条线的有符号水平偏距决定所需的平衡力矩。|The vertical ground force acts through the foot. The signed horizontal offset of the knee sets the torque required to balance it.','τout = −(foot−K) × (0,Fz) = xₖ Fz','tau_out = p["knee"]','test_output_moment_independent',r=>`${n(r.knee[0],6)} m × ${n(r.fz,1)} N ≈ ${n(r.tau_out,4)} N·m`],
 ['闭合与力臂|Moment arms','geometry','β, A, B → aᵢ, bᵢ','局部 x 轴沿 O→K，uᵢ 为 Aᵢ→Bᵢ 单位向量。有符号叉积给出输出盘力臂。多杆采用等半径平行机构，单杆一般情况用两圆交点求装配分支。|Local x runs from O to K. uᵢ is the unit vector from Aᵢ to Bᵢ. Signed cross products give output arms. Multiple rods use equal-radius parallelograms; the general single rod uses circle intersection and branch tracking.','β = q + δ      ·      |Bᵢ−Aᵢ| = L\naᵢ = (Aᵢ−O) × uᵢ      bᵢ = (Bᵢ−K) × (−uᵢ)','arm_in.append','test_general_fourbar_virtual_work_and_velocity',r=>`β = ${n(r.beta)}°    b₁ = ${n(r.arm[0]*1000,3)} mm    b₂ = ${n(r.arm[1]*1000,3)} mm`],
 ['刚度分载|Force sharing','stiffness_forces','τout, bᵢ, kᵢ → Nᵢ','设输入盘固定，输出盘发生很小的弹性转角 φ。每根杆伸长 bᵢφ，按轴向刚度产生轴力。将各杆力矩相加，就可以由给定膝力矩反求 φ。正轴力为拉，负轴力为压。|With the input fixed, a small output twist φ extends each rod by bᵢφ. Axial stiffness converts extension to force. Summing rod moments determines φ for the required knee torque. Positive force is tension; negative is compression.','Kθ = Σ kᵢ bᵢ²      φ = τout / Kθ\nNᵢ = kᵢ bᵢ φ      Σ bᵢ Nᵢ = τout','stiffness = sum','test_equal_two_rods_analytical',r=>`Kθ = ${n(r.torsional_stiffness,1)} N·m/rad\nφ = ${n(r.tau_out,4)} / ${n(r.torsional_stiffness,1)} = ${n(r.tau_out/r.torsional_stiffness,7)} rad\nN₁ ≈ 10⁷ × (${n(r.arm[0],6)}) × φ = ${n(r.forces[0])} N\nN₂ ≈ ${ratio} × 10⁷ × (${n(r.arm[1],6)}) × φ = ${n(r.forces[1])} N`],
 ['输入与支承|Drive & supports','cycle','Nᵢ → τin, Rₒ, Rₖ','杆对输入盘的合力为 Σ Nᵢuᵢ，旋转到世界系后记作 S。输入支承抵消 S，输出侧还要计入地面反力。输入角速度来自闭合约束的速度比。|The rod resultant on the input is Σ Nᵢuᵢ. Rotate it to the world frame to obtain S. The input support balances S, while the knee support also balances the foot load. Input speed follows the closure velocity ratio.','τin = −Σ aᵢNᵢ      θ̇ = (−bⱼ/aⱼ)q̇\nRₒ = −S      Rₖ = S − (0,Fz)','tau_in = -sum','test_total_force_equilibrium',r=>`τin = ${n(r.tau_in)} N·m    θ̇ = ${n(r.motor_speed,4)} rad/s\nRₒ = (${r.reaction_input.map(v=>n(v,1)).join(', ')}) N\nRₖ = (${r.reaction_knee.map(v=>n(v,1)).join(', ')}) N`],
 ['平衡核对|Residuals','cycle','ΣM, ΣF, ΔP','两根杆的输出力矩之和应等于抵消足端载荷所需的膝力矩。另核对世界系支承合力与动力传递功率。下面用未舍入的当前帧数值回代。|Sum the two output moments and compare with the imposed foot-load moment. Independently check global force balance and transmitted power. Substitution uses unrounded frame data.','εM = Σ bᵢNᵢ − τout      εP = τin θ̇ − τout q̇\nεF = Rₒ + Rₖ + (0,Fz)','moment_residual=sum','test_output_moment_independent',r=>`${n(r.arm[0]*r.forces[0],4)} + ${n(r.arm[1]*r.forces[1],4)} ≈ ${n(r.tau_out,4)} N·m\nεM = ${r.moment_residual.toExponential(2)} N·m    εP = ${r.power_residual.toExponential(2)} W\nεF = (${(r.reaction_input[0]+r.reaction_knee[0]).toExponential(1)}, ${(r.reaction_input[1]+r.reaction_knee[1]+r.fz).toExponential(1)}) N`]
];


function line(p,q,stroke,width=1,dash=''){return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${stroke}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''} stroke-linecap="round"/>`}
function arrow(p,q,colour){
 const dx=q[0]-p[0],dy=q[1]-p[1],length=Math.hypot(dx,dy);
 if(length<1)return '';
 const ux=dx/length,uy=dy/length;
 const head=Math.min(5.5,length*.45),wing=head*.45;
 const back=[q[0]-head*ux,q[1]-head*uy];
 return line(p,q,colour,1.35)
  +line(q,[back[0]-wing*uy,back[1]+wing*ux],colour,1.35)
  +line(q,[back[0]+wing*uy,back[1]-wing*ux],colour,1.35);
}
function pin(p,col,r=3){return `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#ffffff" stroke="${col}" stroke-width="1.2"/>`}
function label(p,txt,x=8,y=-8){return `<text x="${p[0]+x}" y="${p[1]+y}">${txt}</text>`}
function mechanism(world=false){
 const r=R(),c1='#346aa1',c2='#ac5622',base='#71808b';let draw='';
 const ang=Math.atan2(r.knee[1]-r.hip[1],r.knee[0]-r.hip[0]);
 function xy(p){if(world)return [p[0]*280,213-p[1]*280];
 const x=p[0]-r.hip[0],z=p[1]-r.hip[1];return [93+830*(x*Math.cos(ang)+z*Math.sin(ang)),121-830*(-x*Math.sin(ang)+z*Math.cos(ang))]}
 const O=xy(r.hip),K=xy(r.knee),foot=xy(r.foot);
 if(world){
 draw+=line(O,K,base,1.6)+line(K,foot,base,1.6)+line([foot[0]-35,foot[1]+3],[foot[0]+36,foot[1]+3],'#87939e');
 draw+=arrow(foot,[foot[0],foot[1]-51],c1)+label(foot,'Fz',-29,-26);
 draw+=line([foot[0],K[1]],K,c2,1,'3 4')+label([(foot[0]+K[0])/2,K[1]],'xₖ',0,15);
 }else{
 draw+=line([23,O[1]],[425,K[1]],'#9ba6b0',1,'4 6');
 for(const p of [O,K])draw+=`<circle cx="${p[0]}" cy="${p[1]}" r="49.8" fill="#eaf0f533" stroke="#a8b5c0" stroke-dasharray="3 5"/>`;
 draw+=line(O,K,base,1.4);
 }
 for(let i=0;i<2;i++){
 const a=xy(r.A[i]),b=xy(r.B[i]),col=[c1,c2][i];
 draw+=line(O,a,col,1.4)+line(K,b,col,1.4)+line(a,b,col,1.8)+pin(a,col)+pin(b,col);
 if(!world&&page()==='trace'){
  if(stage===3){
   const edgeX=K[0]-(i===0?68:95);
   draw+=line([edgeX,K[1]],[edgeX,b[1]],col,.85,'3 2')+line([edgeX-4,K[1]],[edgeX+4,K[1]],col,1)+line([edgeX-4,b[1]],[edgeX+4,b[1]],col,1);
   draw+=label([edgeX,(K[1]+b[1])/2],i?'b₂':'b₁',i?-22:5,4);
  }else if(stage===4||stage===5){
   // Project the signed end force onto the local rod axis. Both cases here use parallel rods.
   const scale=38/Math.max(forceMax,-forceMin);
   const dx=scale*r.forces[i];draw+=arrow(a,[a[0]-dx,a[1]],col)+arrow(b,[b[0]+dx,b[1]],col);
  }
 }
 if(!world){
 // Keep labels on opposite sides if the parallel rods overlap in projection.
 const other=xy(r.A[1-i]);const dy=a[1]<other[1]||a[1]===other[1]&&i===0?-10:17;
 draw+=label(a,'A'+(i+1),-18,dy)+label(b,'B'+(i+1),5,dy);
 }
 }
 draw+=pin(O,'#384651',3.7)+pin(K,'#384651',3.7)+label(O,'O',-16,19)+label(K,'K',8,19);
 if(world)draw+=pin(foot,'#384651')+label(foot,L('足|Foot'),9,-5);
 return `<figure class="plate"><div class="platehead"><b>${L(world?'整腿姿态|Leg pose':'连杆机构|Linkage geometry')}</b><span>${L(world?'世界坐标 x–z|World x–z':'大腿局部坐标|Thigh-local frame')}</span></div><svg viewBox="${world?'0 0 440 225':'0 41 440 160'}" role="img" aria-label="${L('当前采样帧的两杆机构|Two-rod mechanism in the selected frame')}">${draw}</svg><figcaption class="platefoot"><span>${page()==='trace'&&stage===3?L('虚线 bᵢ · 膝轴至杆力作用线|Dashed bᵢ · knee axis to force line'):page()==='trace'&&(stage===4||stage===5)?L('箭头 · 杆端受到的力|Arrows · forces acting on rod ends'):'O · '+L('输入轴|Input shaft')+'　 K · '+L('膝轴|Knee shaft')}</span><b>q = ${n(r.q_deg,1)}°</b></figcaption></figure>`;
}
function chart(){
 const rows=data.cases[ratio].rows,w=420,h=95,pad=8,lo=forceMin,hi=forceMax;
 const x=i=>pad+(w-2*pad)*i/(rows.length-1), y=v=>pad+(h-2*pad)*(hi-v)/(hi-lo);
 return `<svg viewBox="0 0 ${w} ${h}" class="plot" role="img" aria-label="${L('两根杆的有符号轴力历程，竖线为当前帧|Signed rod forces over time, with a cursor on the current frame')}">${line([pad,y(0)],[w-pad,y(0)],'#a3aab3',1,'3 4')}${[0,1].map((k)=>`<polyline fill="none" stroke="${k?'#ac5622':'#346aa1'}" stroke-width="1.6" stroke-dasharray="${k?'6 2':'none'}" points="${rows.map((r,i)=>n(x(i),1)+','+n(y(r.forces[k]),1)).join(' ')}"/>`).join('')}${line([x(frame),2],[x(frame),h-2],'#58616b',.9,'3 3')}${[0,1].map(k=>`<circle cx="${x(frame)}" cy="${y(rows[frame].forces[k])}" r="2.5" fill="white" stroke-width="1.25" stroke="${k?'#ac5622':'#346aa1'}"/>`).join('')}</svg>`;
}
function compactFacts(){const r=R();return `<div class="facts">${[[L('足端反力|Foot force'),n(r.fz,1)+' N'],[L('膝力矩|Knee moment'),n(r.tau_out,2)+' N·m'],[L('输出盘弹性转角|Elastic twist'),n(r.twist_deg,4)+'°']].map(([k,v])=>`<div class="fact"><small>${k}</small><b>${v}</b></div>`).join('')}</div>`}
function slider(){return `<label class="ctl" for="frame">${L('周期游标|Cycle cursor')} <output id="frameVal">${n(R().t)} s · ${frame}/240</output></label><input class="plateslider" type="range" id="frame" min="0" max="240" value="${frame}" aria-label="${L('采样帧|Sample frame')}">`}
function operationPage(key){
 const chapter=chapters[key];
 const jump=chapter.sections.map(topic=>H(key+'/'+topic.id,esc(L(topic.title)),'btn')).join('');
 const sections=chapter.sections.map(topic=>{
  const items=topic.items.map(item=>`<li>${esc(L(item))}</li>`).join('');
  const links=(topic.links||[]).map(([url,label])=>`<a href="${esc(siteAsset(url))}">${esc(L(label))}</a>`).join('');
  return `<section class="section cut operation-topic" id="${key}-${topic.id}"><h2>${esc(L(topic.title))}</h2>
   <ul class="formula-list">${items}</ul>${topic.formula?`<pre class="math">${esc(topic.formula)}</pre>`:''}
   ${links?`<div class="operation-links">${links}</div>`:''}</section>`;
 }).join('');
 return brief(chapter.title,'工作台操作|Workbench operation',chapter.intro,key==='chain'?'🔗':'📐')
  +`<nav class="tabs" aria-label="${L('本章目录|In this chapter')}">${jump}</nav>${sections}
  <div class="actions"><a class="btn primary" href="${workbenchUrl(key)}">${L('打开工作台|Open workbench')}</a>${H('home',L('手册首页|Handbook home'),'btn')}</div>`;
}
function home(){
 return `<section class="hero"><div>${brief('膝关节杆力计算手册|Knee linkage mechanics','Knee Linkage Lab / Wiki','模型根据给定的膝角轨迹计算各杆轴力。每个采样点记录足端反力、膝力矩、杆件拉压和支承反力。|The model calculates rod forces for a prescribed knee motion. Each sample records the ground reaction, knee moment, tension or compression in each rod, and loads at both supports.')}<div class="actions">${H('trace',L('打开逐帧计算单|Explore a frame'),'btn primary')}${H('map',L('查看代码架构|Explore the code'),'btn')}</div></div><div><div id="diagram">${mechanism()}</div>${slider()}</div></section>
 <div class="operation-links home-workbenches">${chapterKeys.map(key=>H(key,L(chapters[key].title),'txtlink')).join('')}</div>
 <section class="cut"><h2>${L('从这里读起|Reading paths')}</h2><div class="cards">${[['∑','trace','两杆分载|Load sharing between rods','拖动姿态或改变刚度比，逐项核对力臂、杆力与力矩平衡。|Move through the cycle or change the stiffness ratio to check moment arms, rod forces and equilibrium.'],['⌘','map','跟踪一次调用|Follow one call','在网页、本机和命令行路径之间切换，点选模块查看其实现。|Switch between browser, local and CLI paths. Select a module to inspect its implementation.'],['≈','verify','复现解析算例|Reproduce a hand check','120 N·m 两杆解析解、默认周期的对照数值和测试命令。|Hand calculation at 120 N·m, reference values for the default cycle and test commands.']].map(([icon,id,t,b])=>`<a class="card" href="#${id}"><span class="icon">${icon}</span><h3>${L(t)}</h3><p>${L(b)}</p></a>`).join('')}</div></section><section class="section"><h2>${L('默认算例|Default case')}</h2><p class="intro">${L('两根杆共用输入盘和输出盘。大腿轴距 300 mm，小腿长 340 mm，两盘曲柄半径均为 60 mm，两杆相位相差 90°。给定膝角轨迹，逐点计算理想平面机构的载荷。|Two rods connect common input and output discs. The axes are 300 mm apart, the shank is 340 mm long and the cranks have 60 mm radii and a 90° phase spacing. Prescribed knee motion determines the loads in this planar model.')}</p>${F('examples/default.json')}</section>`;
}

const derivations=[
 ['五次轨迹的导数|Differentiating the trajectory','单程内 Δq=qᵦ−qₐ。把 u=t/T 代入并用链式法则，可以直接算出速度与加速度。回程交换起止角。|Within each pass let Δq=qᵦ−qₐ. Substituting u=t/T and applying the chain rule yields speed and acceleration. End angles exchange roles on return.','q̇=Δq(30u²−60u³+30u⁴)/T\nq̈=Δq(60u−180u²+120u³)/T²'],
 ['从腿长到足端反力|From lengths to ground force','q=0 对应伸直。程序通过髋、膝和固定足形成的三角形求髋高。轨迹模式只考虑髋处集中质量的竖直加速度；默认恒载模式使用指定的载荷系数。|q=0 is straight extension. The hip–knee–foot triangle determines hip height. Trajectory mode uses the vertical acceleration of a hip lumped mass. Constant mode uses the specified load factor.','h′=−ds sin(q)/h\nh″=−ds cos(q)/h−(ds sin(q))²/h³\nḧ=h″q̇²+h′q̈'],
 ['绕哪个点取矩|Choosing a moment centre','在 x–z 平面中，二维叉积按代码的分量顺序定义。关于膝点 K 取矩可以消去作用在该点的未知支承力。在足端 x 坐标为零且只有竖直地面力时，平衡式化为 xₖFz。|The 2D cross product follows the code’s x–z component order. Taking moments about K eliminates its unknown support force. With the foot at x=0 and only vertical ground load, equilibrium gives xₖFz.','cross(r,F)=rₓFz−rzFₓ\nτout + cross(foot−K,Fground)=0'],
 ['一般单杆四连杆的求解|The general single four-bar','输出盘角 β 决定输出销 B 的位置。输入销 A 同时位于以 O 为圆心、半径 rᵢ 的圆，以及以 B 为圆心、半径 L 的圆上。两个交点是两个装配分支。随后在可行区间中跟踪相邻帧的输入角。|The prescribed angle β sets the position of output pin B. Input pin A lies on both a circle about O of radius rᵢ and a circle about B of radius L. The intersections are assembly branches. The solver follows a continuous branch across admissible poses.','D=|OB|      γ=atan2(Bz,Bx)\nθ=γ ± arccos[(D²+rᵢ²−L²)/(2D rᵢ)]\nθ̇/β̇=−bᵢ/aᵢ'],
 ['为什么需要刚度|Why stiffness is required','两个未知杆力只有一个独立输出力矩平衡方程。程序用小转角相容性补上条件：同一输出盘转动 φ，每根杆按自己的力臂伸缩。等价地，在线弹性模型中，最小化总应变能并施加力矩约束，得到同一分载。|There is one output moment equation for two unknown rod forces. Compatibility supplies the missing relation: one common twist extends each rod according to its own arm. Minimising linear elastic strain energy under the torque constraint gives the same solution.','ΔLᵢ=bᵢφ      Nᵢ=kᵢΔLᵢ\nU=½ Σ Nᵢ²/kᵢ      Σ bᵢNᵢ=τout\nk₁=10,000 N/mm=10⁷ N/m'],
 ['受力对象与方向|Which body carries the force?','uᵢ 指向 A→B。正轴力令杆端 A 受 −Nᵢuᵢ、端 B 受 +Nᵢuᵢ。销盘受到大小相等、方向相反的作用力。计算合力时，所有向量须使用同一坐标系。|uᵢ points from A to B. In tension, the rod sees −Nᵢuᵢ at A and +Nᵢuᵢ at B. Each disc sees the opposite force. Rotate vectors into a common frame before summing.','Frod,A+Frod,B=0\nFdisc,A=−Frod,A      Fdisc,B=−Frod,B'],
 ['残差的含义|What a residual checks','若整套计算的单位或符号错配，分别回代力矩、支承合力、功率有助于定位。独立手算可核对力和力矩的量级。浮点舍入会使理论零值留下很小的余量。|Back-substitution into torque, support-force and power balances helps isolate sign or unit errors. A separate hand check establishes the scale. Floating-point rounding can leave a small nonzero residual.','1 N·mm = 0.001 N·m\nPin=τin θ̇      Pout=τout q̇']
];
function derivation(i){const [t,b,eq]=derivations[i];return `<details><summary>${L(t)}</summary><p>${L(b)}</p><div class="math">${esc(eq)}</div></details>`}

function cardForStage(i,print=false){
 const [title,symbol,flow,body,eq,anchor,test,calc]=stages[i];
 return `<article class="${print?'printstep':'panel'}"><div class="eyebrow">${i+1} / ${stages.length} · ${esc(symbol)}</div><h${print?'3':'2'}>${L(title)}</h${print?'3':'2'}><p>${L(body)}</p><div class="math">${esc(eq)}</div><p class="calc mono">${esc(calc(R())).replaceAll('\n','<br>')}</p>${print?`<div class="codepath">${M} · L${sourceLine(M,anchor)} · ${test}</div>`:`<div class="refline">${F(M)} · L${sourceLine(M,anchor)}</div>`}</article>`;
}
function stagePanel(){const s=stages[stage];return `<div class="split">${cardForStage(stage)}<section><h3>${L('对应源码|Source at this step')}</h3>${excerpt(M,s[5],stage===5?13:stage===4?5:6)}${derivation(stage)}<details><summary>${L('查看这一步的测试|Inspect the associated test')}</summary>${excerpt(testPath,'def '+s[6],8)}</details></section></div>`}
function worksheet(){
 return brief(titles[1],'Linkage / '+L('受力路径|Load path'),'选择一帧，顺着力的传递方向阅读。每项代入值均取自下方选定的同一工况。|Select a frame and follow the force path. Every substitution uses that frame and the selected stiffness case.')+
 `<div class="sheet">
   <div>
    <div id="diagram" class="noprint">${mechanism(stage<=2)}</div>
    <div id="facts">${compactFacts()}</div>
   </div>
   <section class="panel control noprint"><h3>${L('同一姿态的刚度对照|Stiffness at the same pose')}</h3><div class="tagline">${L('第二根杆相对刚度|Second rod stiffness ratio')} · k₂/k₁</div><div class="segment">${['0.5','1','2'].map(k=>`<button data-ratio="${k}" class="${ratio===k?'on':''}" aria-pressed="${ratio===k}">${k}×</button>`).join('')}</div><div id="plot">${chart()}</div><div id="legend" class="legend"></div>${slider()}<div class="tagline">${L('横轴 0–4 s，各工况共用力刻度。正值为拉，负值为压。|Time spans 0–4 s with a shared force scale. Positive is tension; negative is compression.')}</div></section>
 </div><div class="printonly"><p id="printcase"></p></div><div class="noprint"><h2>${L('力的计算路径|Calculation path')}</h2><div class="steps">${stages.map((s,i)=>`<button class="chip ${stage===i?'selected':''}" data-stage="${i}" aria-pressed="${stage===i}">${i+1} · ${L(s[0])}</button>`).join('')}</div><div id="stage">${stagePanel()}</div></div><div id="printsteps" class="printonly"></div><div class="noprint"><details><summary>${L('读懂这几行 Python|Reading the Python')}</summary><ul class="formula-list"><li><code>rows[60]</code> · ${L('列表从 0 开始计数，所以这里取第 61 个采样点。|Lists start at zero, so this selects the 61st sample.')}</li><li><code>zip(stiffnesses, arms)</code> · ${L('把第 i 根杆的刚度和自己的力臂配成一对。|Pairs each rod’s stiffness with its own moment arm.')}</li><li><code>sum(k*b*b for k, b in …)</code> · ${L('每根杆对扭转刚度的贡献为 kᵢbᵢ²，所有杆的贡献之和为总扭转刚度。|Computes kᵢbᵢ² for each pair and adds the terms to obtain torsional stiffness.')}</li><li><code>return […], twist, stiffness</code> · ${L('函数将多个结果交还给 cycle。forces 是每根杆的轴力列表，twist 的单位为 rad。|The function sends multiple results back to cycle. forces holds one axial force per rod and twist is in radians.')}</li></ul></details></div><p class="tagline">${L('工况输入：总质量 80 kg，单腿份额 0.5，恒载系数 1，k₁ = 10,000 N/mm。假设销铰理想、杆仅受轴向力、初始间隙与预紧为零。|Inputs: 80 kg total mass, 0.5 leg share, constant load factor 1, k₁ = 10,000 N/mm. Ideal pins, axial rods, zero initial clearance and zero preload.')}</p><div class="actions"><button class="btn" id="print">${L('打印本帧全部计算|Print all steps for this frame')}</button>${H('verify',L('查看独立手算|See independent hand check'),'btn')}</div>`;
}
function syncFrame(){
 const t=page()==='trace';
 $('frameVal').textContent=`${n(R().t)} s · ${frame}/240`;
 const world=t&&stage<=2;
 const diagram=$('diagram');
 diagram.innerHTML=mechanism(world);
 if(world){
  // Centre the visible pose and its labels while preserving scale and ground height.
  const svg=diagram.querySelector('svg');
  const bounds=svg.getBBox();
  const view=svg.viewBox.baseVal;
  view.x=bounds.x+(bounds.width-view.width)/2;
 }
 if(!t)return;
 $('plot').innerHTML=chart();$('legend').innerHTML=`<b class="r1">R1 · ${n(R().forces[0],1)} N</b><b class="r2">R2 · ${n(R().forces[1],1)} N</b>`;
 $('facts').innerHTML=compactFacts();$('stage').innerHTML=stagePanel();
 $('printcase').textContent=`${L('采样帧|Frame')} ${frame} · t = ${n(R().t)} s · q = ${n(R().q_deg)}° · k₂/k₁ = ${ratio}`;
 $('printsteps').innerHTML=stages.map((_,i)=>cardForStage(i,true)).join('');
}


const flows=[
 ['静态网页|Hosted browser',[
  ['static/app.js','提交当前参数|Submit parameters'],['static/runtime.js','选择 Worker|Select worker'],['static/solver-worker.mjs','装载 Python|Load Python'],[A,'分发 /api/cycle|Dispatch /api/cycle'],[M,'返回逐帧结果|Return frames']]],
 ['本机网页|Local browser',[
  ['static/app.js','读取控件|Read inputs'],['static/runtime.js','发送 HTTP|Send HTTP'],['server.py','解析请求|Parse request'],[A,'分发 /api/cycle|Dispatch /api/cycle'],[M,'计算周期|Solve cycle']]],
 ['命令行导出|CLI export',[
  ['examples/default.json','给定工况|Define inputs'],['cli.py','解析 JSON|Parse JSON'],[M,'计算周期|Solve cycle'],[X,'将结果写成 CSV|Serialise CSV']]],
 ['扫描候选|Design sweep',[
  ['static/app.js','选择网格|Choose grid'],[A,'分发 /api/scan|Dispatch /api/scan'],[S,'枚举候选|Enumerate candidates'],[M,'逐个求解|Solve each case'],[S,'筛选与排序|Filter and rank']]],
 ['链传动|Chain drive',[
  ['static/chain.js','提交链型与齿数|Send chain and teeth'],[A,'分发链请求|Dispatch chain request'],['kneelab/chain.py','组织几何与工况|Prepare geometry & task'],['kneelab/chain_route.py','解路径闭合|Close the route'],['kneelab/chain.py','求两边张力|Solve span tensions']]]
];
function mapPage(){
 const [title,seq]=flows[route],f=files.get(seq[node][0]);
 const overrides={};
 if(route===3&&node===4)overrides.anchor='for a in candidates:';
 if(route===4&&node===2)overrides.anchor='def evaluate(';
 const anchor=overrides.anchor||f.anchor;
 return brief(titles[2],'Implementation / '+L('调用路径|Call paths'),'上方标签对应不同的执行路径。箭头标出数据流向。点击文件名可查看该处的代码。|Each tab shows one execution path. Arrows show the direction of data flow. Select a filename to inspect the code at that point.')+
 `<div class="tabs">${flows.map(([t],i)=>`<button class="chip ${route===i?'selected':''}" data-route="${i}" aria-pressed="${route===i}">${L(t)}</button>`).join('')}</div><div class="flow" aria-label="${esc(L(title))}">${seq.map(([p,t],i)=>`${i?'<span class="conn" aria-hidden="true">→</span>':''}<button data-node="${i}" class="node ${node===i?'on':''}" aria-pressed="${node===i}"><small>${L(t)}</small><b class="codepath">${p.split('/').pop()}</b></button>`).join('')}</div><div class="split"><article class="panel"><div class="eyebrow">${L(groups[f.group].label)}</div><h2>${L(f.title)}</h2><p>${L(f.body)}</p><div class="math">${esc(f.rule)}</div><p>${L(f.read)}</p>${F(f.path,L('打开文件详解|Read the file guide'))}</article><section><h3>${L('当前节点源码|Selected implementation')}</h3>${excerpt(f.path,anchor,9)}</section></div><section class="section cut"><h2>${L('结果返回后|Following the result')}</h2><p>${L('cycle 返回 rows、summary、motion 和 errors。图表按 rows 的帧号同步；统计保留极值所在的帧；文件导出保留无效帧和原因。|cycle returns rows, summary, motion and errors. Plots share a frame index, extrema keep the originating frame, and exports preserve invalid rows and their reasons.')}</p>${fileList(['kneelab/statistics.py','static/analysis.js',X].map(p=>files.get(p)))}</section>`;
}

function readingOrder(){
 const sections=[
  ['请求行程|Requested travel',[
   ['<code>summary.complete</code>', '请求的去程和回程是否全部有效。|Whether the requested outbound and return travel is valid throughout.'],
   ['<code>motion.limited</code>', '单杆的死点保护可能缩短行程。此时预览可连续播放，完整行程判定仍为 false。|Dead-centre protection can shorten a single-rod stroke. The shortened preview can be valid throughout while the requested stroke remains incomplete.']]],
  ['单帧有效性|Frame validity',[
   ['<code>rows[i].valid</code> · <code>reasons</code>', '该帧是否有杆力解，以及导致无效的具体原因。|Availability of a rod-force solution at sample i and the reasons for an invalid frame.'],
   ['<code>contact_lost</code>', '轨迹载荷模式下，Fz ≤ 0 表示固定足端无法提供所需支撑。该帧的 forces 在 JSON 中为 null。|In trajectory mode, Fz ≤ 0 means the prescribed foot support is unavailable. The JSON forces field is null for that sample.']]],
  ['峰值与采样密度|Peak force and sampling density',[
   ['<code>summary.peak_rod_n</code>', '所有有效采样帧、所有杆件中的最大轴力绝对值，单位 N。|Largest absolute axial force across rods and valid samples, in N.'],
   ['<code>samples</code>', '分别取 241 和 1001，几何、刚度、载荷与单程时间保持一致。对照峰值大小、杆号和对应膝角。|Compare 241 and 1001 samples with identical geometry, stiffness, load and stroke time. Record the peak magnitude, rod identity and knee angle.']]],
  ['实体设计所需的补充校核|Checks for the physical linkage',[
   ['', '受压杆的截面与屈曲载荷，销轴和轴承的承载能力。|Section properties and buckling load of compressed rods, plus pin and bearing capacity.'],
   ['', '间隙、预紧、关节柔度与干涉。动态工况还需要构件惯性和实测载荷。|Clearance, preload, joint compliance and interference. Dynamic cases also require link inertias and measured loads.']]]
 ];
 return `<section class="section cut" id="reading-order"><h2>${L('结果判读|Interpreting results')}</h2><h3>${L('阅读顺序|Reading order')}</h3><ol class="read-order">${sections.map(([title,items])=>`<li><strong>${L(title)}</strong><ul>${items.map(([field,desc])=>`<li>${field?field+' · ':''}${L(desc)}</li>`).join('')}</ul></li>`).join('')}</ol></section>`;
}

function verify(){
 const r=data.cases['1'].rows[60],s=data.cases['1'].summary;
 return brief(titles[4],'Verification / '+L('独立计算|Independent checks'),'两项对照采用不同输入。解析题指定 120 N·m。默认工况的膝力矩由足端反力和膝的位置决定。|The analytical case prescribes a torque of 120 N·m. In the default cycle, the foot force and knee position determine the torque.')+
 `<section class="section split"><article class="panel"><h2>${L('两杆解析解|Two-rod analytical check')}</h2><p>${L('独立给定 τ=120 N·m、r=0.06 m、β=30°、相位差 90°，两根杆刚度均为 10⁷ N/m。两杆力臂分别为 r sin β 和 r cos β。|Prescribe τ=120 N·m, r=0.06 m, β=30° and 90° phase spacing. Both stiffnesses are 10⁷ N/m. The moment arms are r sin β and r cos β.')}</p><div class="math">b₁ = 0.06 sin 30° = 0.03000 m\nb₂ = 0.06 cos 30° ≈ 0.05196 m\nKθ = 10⁷ (b₁² + b₂²) = 36,000 N·m/rad\nφ = 120/36,000 = 1/300 rad\nN₁ = 1,000 N    N₂ = 1,000√3 N\nΣ bᵢNᵢ = 30 + 90 = 120 N·m</div><p>${L('两根杆在这个姿态都受拉。按上述力臂代入力矩，两根杆分别承担 30 和 90 N·m。|Both rods are in tension at this pose. Their moment arms give individual torque contributions of 30 and 90 N·m.')}</p>${F(testPath)}</article><div><h3>${L('测试中的预期值|Expected values in the test')}</h3>${excerpt(testPath,'def test_equal_two_rods_analytical',7)}<p>${L('额外检验：把两根杆刚度同时加倍。载荷和几何相同，轴力保持相同，弹性转角减半。|Additional check: double both stiffnesses. With fixed geometry and load, axial forces stay the same and elastic twist halves.')}</p>${excerpt(testPath,'def test_stiffness_scale',4)}</div></section>
 <section class="section"><h2>${L('复现默认周期|Reproduce the default cycle')}</h2><p>${L('在项目根目录运行。输出前缀指定 JSON 和 CSV 的保存位置；需要保留旧算例时换一个前缀。|Run at the project root. The prefix names the JSON and CSV outputs. Choose a new prefix to keep earlier runs.')}</p>${terminal(`python3 cli.py cycle --config examples/default.json --out output/wiki-cycle
python3 examples/walkthrough.py
python3 -m unittest discover -s tests -v
node --test tests/test_analysis.cjs`)}<table class="params"><thead><tr><th>${L('读取位置|Read from')}</th><th>${L('字段|Field')}</th><th>${L('默认值|Default result')}</th></tr></thead><tbody>${[['rows[60]','t / q_deg',`${n(r.t)} s / ${n(r.q_deg)}°`],['rows[60]','tau_out',n(r.tau_out,5)+' N·m'],['rows[60]','forces',r.forces.map(v=>n(v,4)).join(' / ')+' N'],['summary','valid_samples / samples',s.valid_samples+' / '+s.samples],['summary','peak_rod_n',n(s.peak_rod_n,4)+' N'],['summary','max_moment_residual_nm',s.max_moment_residual_nm.toExponential(3)+' N·m']].map(a=>'<tr>'+a.map(v=>`<td>${v}</td>`).join('')+'</tr>').join('')}</tbody></table><p class="tagline">${L('rows[60] 是从 0 开始计数的第 61 个样本。CSV 中按 t_s=1.0 查找，避免将表头算进采样行。|rows[60] is the 61st sample with zero-based indexing. In the CSV, locate t_s=1.0 to avoid counting the header as a frame.')}</p></section>
 ${readingOrder()}`;
}
function render(focusTarget){
 const id=page();document.documentElement.lang=lang==='en'?'en':'zh-CN';
 chrome(id);const main=$('content');
 main.innerHTML=id==='home'?home():id==='trace'?worksheet():id==='map'?mapPage():id==='files'?indexPage():id==='verify'?verify():chapterKeys.includes(id)?operationPage(id):filePage(files.get(id.slice(5)));
 document.title=(id.startsWith('file/')?id.slice(5):L(titles[paths.indexOf(id)]))+' · Knee Linkage Lab';
 if($('frame')){$('frame').oninput=e=>{frame=Number(e.target.value);syncFrame()};syncFrame()}
 const switcher=(name,update)=>document.querySelectorAll('[data-'+name+']').forEach(b=>b.onclick=()=>{const v=b.dataset[name];update(v);render({name,v})});
 switcher('ratio',v=>ratio=v);switcher('stage',v=>stage=Number(v));switcher('route',v=>{route=Number(v);node=0});switcher('node',v=>node=Number(v));
 if($('print'))$('print').onclick=()=>window.print();
 if(focusTarget)document.querySelector(`[data-${focusTarget.name}="${focusTarget.v}"]`)?.focus({preventScroll:true});
}
function positionPage(){
 const [route,section]=location.hash.slice(1).split('/');
 const anchor=route==='verify'&&section==='reading-order'?'reading-order':chapterKeys.includes(route)&&section?route+'-'+section:'';
 const target=$(anchor);
 if(target)target.scrollIntoView({behavior:'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',()=>{document.body.classList.remove('open');render();positionPage();$('content').focus({preventScroll:true})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('open');$('menu')?.setAttribute('aria-expanded','false');if($('search')){$('search').value='';$('hits').innerHTML=''}}});
document.addEventListener('click',e=>{if(e.target.closest('#rail a')){document.body.classList.remove('open');$('menu')?.setAttribute('aria-expanded','false')}});
$('skip').onclick=e=>{e.preventDefault();$('content').focus()};
render();
if(location.hash.includes('/'))requestAnimationFrame(positionPage);
