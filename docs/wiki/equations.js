'use strict';

// Each @name in a TeX expression resolves to the same notation and glossary entry.
const tex = String.raw;
const symbols = {
  time: ['t', '从周期起点计量的时间。|Elapsed time from the start of the cycle.', 's'],
  pass: ['T', '去程或回程的持续时间。|Duration of one pass.', 's'],
  elapsed: [tex`t_{\mathrm{p}}`, '从当前单程起点计量的时间。|Time elapsed within the current pass.', 's'],
  u: ['u', '当前单程的时间进度，从 0 增至 1。|Fraction of the current pass elapsed, from 0 to 1.', '1'],
  progress: ['s(u)', '五次插值给出的角位移完成比例。|Fraction of angular travel given by the quintic interpolation.', '1'],
  q: ['q', '膝关节角，伸直时为零。|Knee angle, with zero at straight extension.', 'rad'],
  qa: ['q_a', '本单程的起始膝角。|Knee angle at the start of this pass.', 'rad'],
  qb: ['q_b', '本单程的终止膝角。|Knee angle at the end of this pass.', 'rad'],
  dq: [tex`\Delta q`, '单程终止膝角减去起始膝角。|End angle minus start angle for this pass.', 'rad'],
  qd: [tex`\dot q`, '膝关节角速度。|Knee angular velocity.', 'rad/s'],
  qdd: [tex`\ddot q`, '膝关节角加速度。|Knee angular acceleration.', 'rad/s²'],
  h: ['h', '髋轴相对固定足端的竖直高度。|Height of the hip axis above the fixed foot.', 'm'],
  hp: ["h'", '髋高对膝角的一阶导数。|First derivative of hip height with respect to knee angle.', 'm/rad'],
  hpp: ["h''", '髋高对膝角的二阶导数。|Second derivative of hip height with respect to knee angle.', 'm/rad²'],
  hdd: [tex`\ddot h`, '髋部集中质量的竖直加速度，向上为正。|Vertical acceleration of the hip mass, positive upwards.', 'm/s²'],
  d: ['d', '髋轴到膝轴的距离，即大腿长。|Distance between hip and knee axes (thigh length).', 'm'],
  shank: ['s', '膝轴到足端的距离，即小腿长。|Distance from the knee axis to the foot (shank length).', 'm'],
  mass: ['m', '模型中分配给各支撑腿的总质量。|Total mass shared by the supporting legs.', 'kg'],
  share: [tex`\eta`, '该支撑腿分担的总质量比例。|Fraction of total mass supported by this leg.', '1'],
  g: ['g', '重力加速度的大小，取 9.81 m/s²。|Magnitude of gravitational acceleration, taken as 9.81 m/s².', 'm/s²'],
  factor: [tex`\lambda`, '恒载模式下静态支撑力的倍率。|Multiplier on static support force in constant-load mode.', '1'],
  Fz: ['F_z', '作用在足端的竖直地面反力，向上为正。|Vertical ground reaction on the foot, positive upwards.', 'N'],
  xk: ['x_K', '膝轴相对足端作用线的有符号水平坐标。|Signed horizontal coordinate of the knee relative to the foot’s line of action.', 'm'],
  torque: [tex`\tau_{\mathrm{out}}`, '平衡足端载荷所需的输出盘力矩，绕膝轴取矩。|Output torque required to balance the foot load about the knee.', 'N·m'],
  input: [tex`\tau_{\mathrm{in}}`, '驱动输入盘所需的力矩，绕输入轴取矩。|Drive torque required about the input shaft.', 'N·m'],
  foot: [tex`\mathbf p_{\mathrm{foot}}`, '固定足端在世界坐标系的位置。|Fixed foot position in world coordinates.', 'm'],
  O: ['O', '输入盘的轴心。|Centre of the input disc.', 'm'],
  K: ['K', '输出盘的轴心，即膝轴中心。|Centre of the output disc at the knee.', 'm'],
  A: ['A_i', '第 i 根杆在输入盘上的销心。|Input-disc pin centre for rod i.', 'm'],
  B: ['B_i', '第 i 根杆在输出盘上的销心。|Output-disc pin centre for rod i.', 'm'],
  length: ['L', '连杆两端销心之间的距离。|Pin-to-pin rod length.', 'm'],
  dir: [tex`\mathbf u_i`, '沿杆由输入端 A 指向输出端 B 的单位向量。|Unit vector along rod i from its input pin A to its output pin B.', '1'],
  beta: [tex`\beta`, '输出盘的几何角度，含安装相位偏移。|Output disc angle including its mounting offset.', 'rad'],
  bd: [tex`\dot\beta`, '输出盘角速度。安装偏角固定时等于膝角速度。|Output disc angular velocity, equal to knee angular velocity for a fixed offset.', 'rad/s'],
  offset: [tex`\delta`, '输出盘相对膝角的安装偏角。|Fixed angular offset between output disc and knee.', 'rad'],
  a: ['a_i', '第 i 根杆相对输入轴的有符号力臂。|Signed input moment arm of rod i about the input axis.', 'm'],
  b: ['b_i', '第 i 根杆相对膝轴的有符号输出力臂。|Signed output moment arm of rod i about the knee axis.', 'm'],
  aj: ['a_j', '选来计算速比的杆的输入力臂；其输入力臂绝对值最大。|Input arm of the rod with the greatest absolute input arm, used for the speed ratio.', 'm'],
  bj: ['b_j', '用于计算速比的同一根杆的输出力臂。|Output arm of the same rod used for the speed ratio.', 'm'],
  b1: ['b_1', '第一根杆的有符号输出力臂。|Signed output moment arm of rod 1.', 'm'],
  b2: ['b_2', '第二根杆的有符号输出力臂。|Signed output moment arm of rod 2.', 'm'],
  k: ['k_i', '第 i 根杆的轴向刚度，等于轴力与伸长量之比。|Axial stiffness of rod i, the ratio of axial force to extension.', 'N/m'],
  k1: ['k_1', '第一根杆的轴向刚度。|Axial stiffness of rod 1.', 'N/m'],
  kt: [tex`K_{\theta}`, '输入盘固定时，输出盘单位弹性转角对应的力矩。|Output torque per unit elastic twist with the input disc fixed.', 'N·m/rad'],
  twist: [tex`\varphi`, '输入盘固定时，输出盘在载荷下产生的小弹性转角。|Small elastic rotation of the loaded output disc with the input fixed.', 'rad'],
  axial: ['N_i', '第 i 根杆的轴力，正值为拉力，负值为压力。|Axial force in rod i, positive in tension and negative in compression.', 'N'],
  N1: ['N_1', '第一根杆的轴力，正拉负压。|Axial force in rod 1, positive in tension.', 'N'],
  N2: ['N_2', '第二根杆的轴力，正拉负压。|Axial force in rod 2, positive in tension.', 'N'],
  index: ['i', '求和下标，遍历当前机构的所有连杆。|Summation index over the rods in the mechanism.', ''],
  extension: [tex`\Delta L_i`, '第 i 根杆的一阶轴向伸长量。|First-order axial extension of rod i.', 'm'],
  energy: ['U', '所有连杆的轴向弹性应变能之和。|Total axial strain energy stored in the rods.', 'J'],
  theta: [tex`\theta`, '输入盘相对大腿局部坐标系的角度。|Input disc angle in the thigh-local frame.', 'rad'],
  speed: [tex`\dot\theta`, '输入盘的角速度。|Angular velocity of the input disc.', 'rad/s'],
  S: [tex`\mathbf S`, '各杆施加于输入盘的合力，已转到世界坐标系。|Resultant rod force on the input disc, expressed in the world frame.', 'N'],
  RO: [tex`\mathbf R_O`, '世界坐标系中的输入轴支承反力。|Input shaft support reaction in world coordinates.', 'N'],
  RK: [tex`\mathbf R_K`, '世界坐标系中的膝轴支承反力。|Knee shaft support reaction in world coordinates.', 'N'],
  eM: [tex`\varepsilon_M`, '各杆输出力矩之和减去所需膝力矩。|Sum of rod output moments minus required knee torque.', 'N·m'],
  eP: [tex`\varepsilon_P`, '输入功率减去输出功率。|Input power minus output power.', 'W'],
  eF: [tex`\boldsymbol{\varepsilon}_F`, '世界坐标系中两个支承反力和足端反力之和。|Vector sum of both support reactions and the ground reaction.', 'N'],
  D: ['D', '输入盘轴心到输出销心的距离。|Distance from the input axis to the output pin.', 'm'],
  gamma: [tex`\gamma`, '输入轴心指向输出销心的方向角。|Bearing angle from the input centre to the output pin.', 'rad'],
  ri: [tex`r_{\mathrm{in}}`, '从输入盘轴心到销心的半径。|Radius from the input axis to its pin.', 'm'],
  Bx: ['B_x', '输出销心相对输入轴心的局部水平分量。|Local horizontal component of the output pin relative to the input axis.', 'm'],
  Bz: ['B_z', '输出销心相对输入轴心的局部纵向分量。|Local transverse component of the output pin relative to the input axis.', 'm'],
  rx: ['r_x', '取矩点到作用点的位置向量的水平分量。|Horizontal displacement from moment centre to point of force application.', 'm'],
  rz: ['r_z', '取矩点到作用点的位置向量的竖直分量。|Vertical displacement from moment centre to point of force application.', 'm'],
  Fx: ['F_x', '外力的水平分量。|Horizontal force component.', 'N'],
  ground: [tex`\mathbf F_{\mathrm{g}}`, '足端的地面反力向量。|Ground-reaction vector at the foot.', 'N'],
  rodA: [tex`\mathbf F_{\mathrm{rod},A}`, '输入销施加在杆端 A 上的力。|Force exerted by the input pin on rod end A.', 'N'],
  rodB: [tex`\mathbf F_{\mathrm{rod},B}`, '输出销施加在杆端 B 上的力。|Force exerted by the output pin on rod end B.', 'N'],
  discA: [tex`\mathbf F_{\mathrm{disc},A}`, '杆施加在输入盘销心 A 上的力。|Force exerted by the rod on the input disc at A.', 'N'],
  discB: [tex`\mathbf F_{\mathrm{disc},B}`, '杆施加在输出盘销心 B 上的力。|Force exerted by the rod on the output disc at B.', 'N'],
  Pin: [tex`P_{\mathrm{in}}`, '输入轴的机械功率。|Mechanical power at the input shaft.', 'W'],
  Pout: [tex`P_{\mathrm{out}}`, '输出轴的机械功率。|Mechanical power at the output shaft.', 'W']
};

const stageMath = [
  [[tex`@u=\frac{@elapsed}{@pass}`, '@progress=10@u^3-15@u^4+6@u^5'], ['@q=@qa+(@qb-@qa)@progress']],
  [[tex`@h=\sqrt{@d^2+@shank^2+2@d @shank\cos @q}`], ['@Fz=@mass @share @g @factor'], ['@Fz=@mass @share (@g+@hdd)']],
  [[tex`@torque=-(@foot-@K)\times(0,@Fz)`], ['@torque=@xk @Fz']],
  [['@beta=@q+@offset', tex`\lVert @B-@A \rVert=@length`], [tex`@a=(@A-@O)\times @dir`], [tex`@b=(@B-@K)\times(-@dir)`]],
  [[tex`@kt=\sum_{@index} @k @b^2`, tex`@twist=\frac{@torque}{@kt}`], ['@axial=@k @b @twist', tex`\sum_{@index} @b @axial=@torque`]],
  [[tex`@input=-\sum_{@index} @a @axial`, tex`@speed=-\frac{@bj}{@aj}@qd`], ['@RO=-@S', '@RK=@S-(0,@Fz)']],
  [[tex`@eM=\sum_{@index}@b @axial-@torque`], ['@eP=@input @speed-@torque @qd'], ['@eF=@RO+@RK+(0,@Fz)']]
];

const derivationMath = [
  [['@dq=@qb-@qa'], [tex`@qd=\frac{@dq}{@pass}(30@u^2-60@u^3+30@u^4)`], [tex`@qdd=\frac{@dq}{@pass^2}(60@u-180@u^2+120@u^3)`]],
  [[tex`@hp=-\frac{@d @shank\sin @q}{@h}`], [tex`@hpp=-\frac{@d @shank\cos @q}{@h}-\frac{(@d @shank\sin @q)^2}{@h^3}`], ['@hdd=@hpp @qd^2+@hp @qdd']],
  [[tex`@torque+(@foot-@K)\times @ground=0`], [tex`(@rx,@rz)\times(@Fx,@Fz)=@rx @Fz-@rz @Fx`]],
  [[tex`@D=\sqrt{@Bx^2+@Bz^2}`, tex`@gamma=\operatorname{atan2}(@Bz,@Bx)`], [tex`@theta=@gamma\pm\arccos\!\left(\frac{@D^2+@ri^2-@length^2}{2@D @ri}\right)`], [tex`\frac{@speed}{@bd}=-\frac{@b}{@a}`]],
  [['@extension=@b @twist', '@axial=@k @extension'], [tex`@energy=\tfrac12\sum_{@index}\frac{@axial^2}{@k}`, tex`\sum_{@index}@b @axial=@torque`], [tex`@k1=10\,000\,\mathrm{N/mm}=10^7\,\mathrm{N/m}`]],
  [['@rodA+@rodB=0'], ['@discA=-@rodA', '@discB=-@rodB']],
  [[tex`1\,\mathrm{N\,mm}=0.001\,\mathrm{N\,m}`], ['@Pin=@input @speed', '@Pout=@torque @qd']]
];

function mathScientific(value, places) {
  if (!value) return '0';
  const [coefficient, exponent] = value.toExponential(places).split('e');
  return tex`${coefficient}\times10^{${Number(exponent)}}`;
}

function evaluatedMath(i,r) {
  const pair = vector => '('+vector.map(v=>n(v,1)).join(', ')+')';
  switch (i) {
    case 0: return [[tex`@time=${n(r.t)}\,\mathrm{s}`, tex`@q=${n(r.q_deg)}^\circ`], [tex`@qd=${n(r.qdot,4)}\,\mathrm{rad/s}`]];
    case 1: return [[tex`@h=${n(r.hip[1],5)}\,\mathrm m`, tex`@xk=${n(r.knee[0],5)}\,\mathrm m`], [tex`@Fz=${data.base.mass_kg}\times ${data.base.share}\times 9.81\times ${data.base.load_factor}=${n(r.fz,1)}\,\mathrm N`]];
    case 2: return [[tex`@torque=${n(r.knee[0],6)}\times ${n(r.fz,1)}\approx ${n(r.tau_out,4)}\,\mathrm{N\,m}`]];
    case 3: return [[tex`@beta=${n(r.beta)}^\circ`], [tex`@b1=${n(r.arm[0]*1000,3)}\,\mathrm{mm}`, tex`@b2=${n(r.arm[1]*1000,3)}\,\mathrm{mm}`]];
    case 4: {
      const stiffness = data.base.stiffness_n_mm*1000;
      return [[tex`@kt=${n(r.torsional_stiffness,1)}\,\mathrm{N\,m/rad}`],
        [tex`@twist=\frac{${n(r.tau_out,4)}}{${n(r.torsional_stiffness,1)}}\approx ${n(r.twist_deg*Math.PI/180,7)}\,\mathrm{rad}`],
        ...r.forces.map((force,j) => [tex`@N${j+1}\approx ${mathScientific(stiffness*(j===0?1:Number(ratio)),0)}(${n(r.arm[j],6)})\,@twist\approx ${n(force)}\,\mathrm N`])];
    }
    case 5: return [[tex`@input=${n(r.tau_in)}\,\mathrm{N\,m}`, tex`@speed=${n(r.motor_speed,4)}\,\mathrm{rad/s}`], [tex`@RO=${pair(r.reaction_input)}\,\mathrm N`], [tex`@RK=${pair(r.reaction_knee)}\,\mathrm N`]];
    case 6: return [[tex`${n(r.arm[0]*r.forces[0],4)}+(${n(r.arm[1]*r.forces[1],4)})\approx ${n(r.tau_out,4)}\,\mathrm{N\,m}`],
      [tex`@eM=${mathScientific(r.moment_residual,2)}\,\mathrm{N\,m}`, tex`@eP=${mathScientific(r.power_residual,2)}\,\mathrm W`],
      [tex`@eF=(${mathScientific(r.reaction_input[0]+r.reaction_knee[0],1)},\,${mathScientific(r.reaction_input[1]+r.reaction_knee[1]+r.fz,1)})\,\mathrm N`]];
  }
}

function notation(expression, interactive=true, display=false) {
  const source = expression.replace(/@([a-z][a-z0-9]*)/gi, (_,key) => {
    const [glyph] = symbols[key];
    return interactive ? tex`\data{symbol=${key}}{${glyph}}` : '{'+glyph+'}';
  });
  return temml.renderToString((display ? '\\displaystyle ' : '')+source, {
    throwOnError:true, trust: context => context.command==='\\data'
  }).replace(/data-symbol="(\w+)"/g, (attr,key) =>
    attr+' tabindex="0" role="button" aria-label="'+esc(L(symbols[key][1]))+'"');
}

function formulaBlock(rows, className, interactive=true, labels=[]) {
  return '<div class="formula-block '+className+'">'+rows.map((row,i)=>
    '<div class="formula-row">'+row.map(eq=>'<span class="formula-expression">'+notation(eq,interactive,true)+'</span>').join('')+
    (labels[i]?'<small>'+esc(L(labels[i]))+'</small>':'')+'</div>').join('')+'</div>';
}

function mathProse(text,interactive=true) {
  return esc(L(text)).replace(/@([a-z][a-z0-9]*)/gi,token=>notation(token,interactive));
}

const symbolTip = document.getElementById('symbol-tip');
let activeSymbol = null;
let symbolPinned = false;
let tipTimer;

function hideSymbolTip() {
  clearTimeout(tipTimer);
  activeSymbol?.removeAttribute('aria-describedby');
  activeSymbol = null;
  symbolPinned = false;
  symbolTip.hidden = true;
}

function positionSymbolTip() {
  if (!activeSymbol) return;
  const rect = activeSymbol.getBoundingClientRect();
  const box = symbolTip.getBoundingClientRect();
  const gutter = 8;
  const left = Math.max(gutter, Math.min(innerWidth-box.width-gutter, rect.left+(rect.width-box.width)/2));
  const top = rect.top >= box.height+2*gutter ? rect.top-box.height-gutter : Math.min(innerHeight-box.height-gutter, rect.bottom+gutter);
  symbolTip.style.left = left+'px';
  symbolTip.style.top = Math.max(gutter,top)+'px';
}

function showSymbolTip(target) {
  clearTimeout(tipTimer);
  if (activeSymbol === target) return;
  hideSymbolTip();
  activeSymbol = target;
  const key = target.getAttribute('data-symbol');
  const [,definition,unit] = symbols[key];
  const unitText = unit==='1' ? L('无量纲|dimensionless') : unit;
  symbolTip.innerHTML = '<div class="symbol-heading">'+notation('@'+key,false)+
    (unitText?'<span>'+esc(unitText)+'</span>':'')+'</div><p>'+esc(L(definition))+'</p>';
  target.setAttribute('aria-describedby','symbol-tip');
  symbolTip.hidden = false;
  positionSymbolTip();
}

const symbolAt = target => target?.closest?.('[data-symbol]');
document.addEventListener('pointerover',event=>{
  if (event.pointerType==='touch') return;
  const symbol = symbolAt(event.target);
  if (symbol) showSymbolTip(symbol);
  else if (symbolTip.contains(event.target)) clearTimeout(tipTimer);
});
document.addEventListener('pointerout',event=>{
  if (event.pointerType==='touch' || symbolPinned || !activeSymbol) return;
  if ((activeSymbol.contains(event.target) || symbolTip.contains(event.target)) &&
      !activeSymbol.contains(event.relatedTarget) && !symbolTip.contains(event.relatedTarget))
    tipTimer=setTimeout(hideSymbolTip,180);
});
document.addEventListener('focusin',event=>{
  const symbol=symbolAt(event.target);
  if (symbol) showSymbolTip(symbol);
  else hideSymbolTip();
});
document.addEventListener('focusout',event=>{
  if (activeSymbol?.contains(event.target) && !activeSymbol.contains(event.relatedTarget)) hideSymbolTip();
});
function toggleSymbol(target) {
  if (target===activeSymbol && symbolPinned) hideSymbolTip();
  else { showSymbolTip(target); symbolPinned=true; }
}
document.addEventListener('click',event=>{
  const symbol=symbolAt(event.target);
  if (symbol) toggleSymbol(symbol);
  else if (!symbolTip.contains(event.target)) hideSymbolTip();
});
document.addEventListener('keydown',event=>{
  if (event.key==='Escape') hideSymbolTip();
  const symbol=symbolAt(event.target);
  if (symbol && (event.key==='Enter' || event.key===' ')) {
    event.preventDefault();
    toggleSymbol(symbol);
  }
});
window.addEventListener('resize',positionSymbolTip);
window.addEventListener('scroll',hideSymbolTip,true);
