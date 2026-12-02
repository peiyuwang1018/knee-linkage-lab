// Nominal D.I.D 520 sprocket, dimensions in mm. Angles in the drawing use degrees.
const sprocket520 = (() => {
  const title = '520 链轮齿形与 Fusion 草图|520 sprocket profile and Fusion sketch';
  const catalogue = 'https://www.did-daido.co.jp/en/request/pdf/chain_E_2020.pdf';
  const presets = [15, 17, 18];
  const roles = ['惰轮|Idler', '主动轮|Driver', '从动轮|Output'];
  let teeth = 17;
  const radians = angle => angle * Math.PI / 180;
  const sin = angle => Math.sin(radians(angle));
  const cos = angle => Math.cos(radians(angle));
  const offset = ([x,y], length, angle) => [x + length*cos(angle), y + length*sin(angle)];

  function profile(count) {
    const p = 15.875, dr = 10.16, beta = 180/count;
    const rp = p/(2*sin(beta)), rf = rp-dr/2, ra = p*(0.6+cos(beta)/sin(beta))/2;
    const A = 35+60/count, B = 18-56/count, g = 17-64/count, phi = B-A;
    const R = 0.5025*dr+0.038, E = 1.3025*dr+0.038;
    const F = dr*(0.8*cos(B)+1.4*cos(g)-1.3025)-0.038;
    const lineLength = dr*(1.4*sin(g)-0.8*sin(B));
    const D = [0,rf], S = [0,rf+R];
    const C = offset(S, -0.8*dr, -A), H = offset(S, 1.4*dr, -beta);
    const X = offset(S, R, -A), Y = offset(C, E, phi), Z = offset(Y, lineLength, 90+phi);
    const oh = Math.hypot(...H);
    // The upper of the two intersections of the topping arc and the nominal tip circle.
    const tipAngle = Math.atan2(H[1], H[0]) + Math.acos((ra*ra-oh*oh-F*F)/(2*oh*F));
    const T = offset(H, F, tipAngle*180/Math.PI);
    return {count,p,dr,beta,rp,rf,ra,A,B,g,R,E,F,lineLength,D,S,C,H,X,Y,Z,T};
  }

  function drawing(s, full) {
    const scale = full ? 85/s.ra : 12.5;
    const origin = full ? [108,99] : [159,183+scale*s.rf];
    const xy = ([x,y]) => [origin[0]+x*scale, origin[1]-y*scale];
    const coord = p => xy(p).join(' ');
    const arc = (r,sweep,p) => ' A '+[r*scale,r*scale,0,0,sweep,...xy(p)].join(' ');
    const half = 'M '+coord(s.D)+arc(s.R,0,s.X)+arc(s.E,0,s.Y)+' L '+coord(s.Z)+arc(s.F,1,s.T);
    const end = offset([0,0],s.ra,90-s.beta);
    const land = arc(s.ra,1,end);
    const mirrored = 'translate('+(2*origin[0])+' 0) scale(-1 1)';
    if (full) {
      const outlines = Array.from({length:s.count}, (_,i) => '<g transform="rotate('+(360*i/s.count)+' 108 99)"><path d="'+half+land+'"/><path transform="'+mirrored+'" d="'+half+land+'"/></g>').join('');
      return '<svg viewBox="0 0 216 198" role="img" aria-label="'+L('整圈齿形与节圆|Full profile and pitch circle')+'"><circle class="sp-pitch" cx="108" cy="99" r="'+s.rp*scale+'"/><g class="sp-outline">'+outlines+'</g><g class="sp-highlight"><path d="'+half+'"/><path transform="'+mirrored+'" d="'+half+'"/></g><path class="sp-guide" d="M101 99h14 M108 92v14"/></svg>';
    }
    const poly = (...points) => '<polyline class="sp-guide" points="'+points.map(coord).join(' ')+'"/>';
    const refCircle = (r,cls) => '<circle class="'+cls+'" cx="'+origin[0]+'" cy="'+origin[1]+'" r="'+r*scale+'"/>';
    const locs = {D:[-10,15], X:[7,12], Y:[-21,2], Z:[7,6], T:[8,-5], S:[-15,0], C:[-12,-6], H:[8,4]};
    const labels = Object.entries(locs).map(([key,[dx,dy]])=>{
      const [x,y]=xy(s[key]);
      return '<circle class="sp-point" cx="'+x+'" cy="'+y+'" r="2.3"/><text x="'+(x+dx)+'" y="'+(y+dy)+'">'+key+'</text>';
    }).join('');
    return '<svg viewBox="0 0 375 212" role="img" aria-label="'+L('一个齿槽的放大图，标有圆心 S、C、H 和轮廓端点 D、X、Y、Z、T|Enlarged tooth gap with centres S, C, H and profile endpoints D, X, Y, Z, T')+'">'+
      refCircle(s.rp,'sp-pitch')+refCircle(s.ra,'sp-guide')+
      poly([0,s.rf-1.6],[0,s.rf+12.6])+poly(s.D,s.S,s.X)+poly(s.C,s.X)+poly(s.C,s.Y)+poly(s.H,s.Z)+poly(s.H,s.T)+
      '<path class="sp-mirror" transform="'+mirrored+'" d="'+half+land+'"/><path class="sp-land" d="M '+coord(s.T)+land+'"/>'+
      '<path class="sp-highlight" d="'+half+'"/>'+labels+'</svg>';
  }

  function table(head, rows) {
    return '<div class="sp-scroll"><table class="params sp-table"><thead><tr>'+head.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(row=>'<tr>'+row.map((c,i)=>i===0?'<th scope="row">'+c+'</th>':'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  const link = (url, name) => '<a href="'+url+'">'+L(name)+'</a>';
  const cataloguePage = (page, name) => link(catalogue+'#page='+page,name);
  const code = value => '<code>'+esc(value)+'</code>';

  function parameters(s) {
    // Expressions copied into Fusion use explicit angle and length units.
    const rows = [
      ['spTeeth','齿数|Tooth count',String(s.count),s.count,''],
      ['spPitch','链节距|Chain pitch','15.875 mm',s.p,'mm'],
      ['spRoller','滚子直径|Roller diameter','10.16 mm',s.dr,'mm'],
      ['spHalf','半齿距角 β|Half pitch angle β','180 deg / spTeeth',s.beta,'deg'],
      ['spPD','节圆直径|Pitch diameter','spPitch / sin(spHalf)',2*s.rp,'mm'],
      ['spRD','齿根圆直径|Root diameter','spPD - spRoller',2*s.rf,'mm'],
      ['spOD','名义齿顶圆直径|Nominal tip diameter','spPitch * (0.6 + 1 / tan(spHalf))',2*s.ra,'mm'],
      ['spAngA','角 A|Angle A','35 deg + 60 deg / spTeeth',s.A,'deg'],
      ['spAngB','角 B|Angle B','18 deg - 56 deg / spTeeth',s.B,'deg'],
      ['spAux','辅助角 γ|Auxiliary angle γ','17 deg - 64 deg / spTeeth',s.g,'deg'],
      ['spSeat','滚子座半径 R|Seat radius R','0.5025 * spRoller + 0.038 mm',s.R,'mm'],
      ['spWork','工作圆弧半径 E|Working radius E','1.3025 * spRoller + 0.038 mm',s.E,'mm'],
      ['spFlat','切线段长度 L|Tangent length L','spRoller * (1.4 * sin(spAux) - 0.8 * sin(spAngB))',s.lineLength,'mm'],
      ['spTip','齿顶过渡半径 F|Topping radius F','spRoller * (0.8 * cos(spAngB) + 1.4 * cos(spAux) - 1.3025) - 0.038 mm',s.F,'mm']
    ];
    return table([L('参数名|Parameter'),L('几何量|Quantity'),L('Fusion 表达式|Fusion expression'),s.count+'T'],
      rows.map(([name,desc,expr,value,unit])=>[code(name),L(desc),code(expr),unit?n(value,4)+(unit==='deg'?'°':' mm'):String(value)]));
  }

  function steps(s) {
    const list = [
      '以轴心 O 为草图原点，+x 向右，+y 从轴心指向齿槽中央。画三个同心圆，直径分别为 spPD、spRD 和 spOD。前两个设为构造线。D 为 +y 轴与齿根圆的交点。下述角度均从 +x 逆时针量取。|Place the shaft centre O at the sketch origin. Point +x right and +y towards the middle of a gap. Draw concentric circles of diameters spPD, spRD and spOD. Make the first two construction geometry. D is the top of the root circle. Measure all angles counterclockwise from +x.',
      '圆心 S 在 D 正上方，DS = spSeat。从 S 到 C 的构造线长 0.8 × spRoller，方向为 180° − A。从 S 到 H 的构造线长 1.4 × spRoller，方向为 −β。|Set S directly above D by spSeat. Draw construction lines from S to C at 180° − A with length 0.8 × spRoller, and from S to H at −β with length 1.4 × spRoller.',
      '滚子座 D→X 以 S 为圆心，以 spSeat 为半径，从 −90° 逆时针转至 −A。工作圆弧 X→Y 以 C 为圆心，以 spWork 为半径，从 −A 逆时针转过 B。两弧在 X 共切。|Draw the seat arc D→X about S with radius spSeat, counterclockwise from −90° to −A. Draw the working arc X→Y about C with radius spWork, counterclockwise from −A through B. They share a tangent at X.',
      '从 Y 沿 90° − A + B 方向画长 spFlat 的直线至 Z。以 H 为圆心、spTip 为半径，从 Z 顺时针画弧，至齿顶圆交点 T。取 +y 轴与右侧相邻齿的中心线之间的交点。Y 和 Z 处共切，在 T 处用相交修剪。|From Y draw a straight segment of length spFlat at 90° − A + B to Z. From Z draw a clockwise arc about H of radius spTip to the tip circle at T. Use the intersection between +y and the centreline of the adjacent tooth on the right. Match tangents at Y and Z. Trim at the intersection at T.',
      '将 D→T 的四段曲线关于 +y 轴镜像。用齿顶圆上跨过齿槽中线的短弧闭合切口，对外径为 spOD 的毛坯贯穿切除一个齿槽。以 O 轴作特征圆周阵列，选整圆，数量 spTeeth（含原切口）。相邻槽中线夹角应为 360° / spTeeth。|Mirror the four curves D→T across the y-axis. Close the cut with the short tip-circle arc across the gap centreline. Extrude-cut this gap through the spOD blank. Pattern the cut as a feature about the shaft axis using Full and quantity spTeeth, including the seed. Adjacent gap centrelines should be 360° / spTeeth apart.'
    ];
    const pts = ['D','S','C','H','X','Y','Z','T'];
    return '<ol class="sp-steps">'+list.map(v=>'<li>'+L(v)+'</li>').join('')+'</ol><details><summary>'+L('校对所选齿数的点坐标（原点 O，mm）|Check point coordinates for this tooth count (origin O, mm)')+'</summary>'+
      table([L('点|Point'),'x / mm','y / mm'],pts.map(k=>[k,...s[k].map(v=>n(v,4))]))+'</details>';
  }

  function page() {
    const s = profile(teeth);
    return brief(title,'链传动 / CAD 参考|Chain transmission / CAD reference','以一个齿槽为草图单元，镜像后绕轴阵列。图中蓝线与 Fusion 构造步骤使用相同的端点字母。|Sketch one tooth gap, mirror its flank and pattern the cut about the shaft. The blue profile and the Fusion instructions use the same point labels.','⚙️')+
      '<article id="sp-reference"><div class="sp-selector"><span>'+L('图纸齿数|Drawing preset')+'</span><div class="segment">'+presets.map((v,i)=>'<button data-sp-teeth="'+v+'" class="'+(v===teeth?'on':'')+'" aria-pressed="'+(v===teeth)+'">'+v+'T · '+L(roles[i])+'</button>').join('')+'</div></div>'+
      '<div class="sp-figures"><figure><figcaption>'+L('右半齿槽 · D → X → Y → Z → T|Right half of one gap · D → X → Y → Z → T')+'</figcaption>'+drawing(s,false)+'</figure><figure><figcaption>'+s.count+'T · '+L('整圈阵列|Circular pattern')+'</figcaption>'+drawing(s,true)+'</figure></div>'+
      '<p class="sp-caption">'+L('蓝线为一个齿槽的构造轮廓，绿色虚线为节圆。S、C、H 分别是滚子座、工作圆弧、齿顶过渡圆弧的圆心。|Blue marks the profile being constructed. The dashed green circle is the pitch circle. S, C and H are the centres of the seat, working and topping arcs.')+'</p>'+
      '<section class="section"><h2>'+L('三只链轮的基准尺寸|Reference diameters for the three sprockets')+'</h2>'+
      table([L('链轮|Sprocket'),L('节圆 Ø / mm|Pitch Ø / mm'),L('齿根 Ø / mm|Root Ø / mm'),L('名义齿顶 Ø / mm|Nominal tip Ø / mm')],presets.map((v,i)=>{const a=profile(v);return [v+'T · '+L(roles[i]),n(2*a.rp,3),n(2*a.rf,3),n(2*a.ra,3)];}))+
      '<p>'+L('520 单排链节距 15.875 mm、滚子直径 10.16 mm、内节内宽 6.35 mm。D.I.D 表列单排轮最大齿宽为 5.8 mm。这个轴向尺寸与侧视图中的齿形独立。|The single-strand 520 has a 15.875 mm pitch, 10.16 mm rollers and a 6.35 mm inner width. D.I.D lists a maximum simplex tooth width of 5.8 mm. This axial dimension is separate from the planar outline.')+' '+cataloguePage(106,'链条尺寸|Chain dimensions')+' · '+cataloguePage(120,'单排齿宽|Simplex tooth width')+'</p></section>'+
      '<section class="section sp-parameters"><h2>'+L('Fusion 用户参数|Fusion user parameters')+'</h2><p>'+L('在「修改 → 更改参数」按表序建立参数，齿数设为无单位整数。切换规格时只修改 spTeeth。表中数值用于核对，草图尺寸引用参数名可保留完整精度。|In Modify → Change Parameters, enter the rows in order. Use a unitless integer for spTeeth. Changing this one input resizes the profile. Reference the parameter names in the sketch to retain full precision.')+'</p>'+parameters(s)+'</section>'+
      '<section class="section"><h2>'+L('一个齿槽的草图约束|Sketch constraints for one tooth gap')+'</h2>'+steps(s)+'</section>'+
      '<section class="section"><h2>'+L('图纸复核与资料出处|Drawing checks and references')+'</h2><ul class="sp-checks"><li>'+L('取相邻两条齿槽中线与节圆的交点，两点之间的直线距离应为 15.875 mm。槽底 D 应落在齿根圆上。17T 时滚子座半径为 5.1434 mm，滚子半径为 5.0800 mm，S 比节圆上的滚子中心径向高 0.0634 mm。|At the pitch circle, the chord between adjacent gap centrelines must measure 15.875 mm. D lies on the root circle. For 17T the seat radius is 5.1434 mm and the roller radius is 5.0800 mm. S sits 0.0634 mm radially above the pitch-circle roller centre.')+'</li><li>'+
      L('本项目采用 D.I.D 的 S 形构造和目录的标准齿顶直径。目录齿形表中的 Ds 和 R 两行系数不一致，此处按 R 行定义滚子座，且 E − R = 0.8 × 滚子直径。项目用名义毛坯外径修剪齿顶，与入齿观察台的取值一致。|This drawing uses the D.I.D S form and its standard blank tip diameter. The catalogue gives inconsistent coefficients in the Ds and R rows. This construction uses the R row, with E − R = 0.8 × roller diameter. The topping arc is trimmed to the nominal blank diameter used by the engagement viewer.')+' '+cataloguePage(122,'S 形齿槽，印刷页 120|S tooth form, printed p. 120')+' · '+cataloguePage(119,'标准直径，印刷页 117|Standard diameters, printed p. 117')+'</li><li>'+
      L('模型给出名义平面轮廓。加工图还需按实际链条和加工方法确定齿宽公差、齿侧倒角及相对安装孔的径向跳动。|This is the nominal planar profile. Specify the tooth-width tolerance, side chamfer and radial runout relative to the mounting bore for the actual chain and manufacturing process.')+'</li></ul></section>'+
      H('chain',L('返回链传动工作台章节|Back to the chain workbench chapter'),'btn')+'</article>';
  }

  function bind() {
    document.querySelectorAll('[data-sp-teeth]').forEach(button => {
      button.onclick = () => {
        teeth = Number(button.dataset.spTeeth);
        render();
        document.querySelector('[data-sp-teeth="'+teeth+'"]').focus({preventScroll:true});
      };
    });
  }
  return {page, bind, title};
})();
