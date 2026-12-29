const ru = document.documentElement.lang === 'ru';
const c = document.querySelector('canvas'), g = c.getContext('2d');
const buttons = [...document.querySelectorAll('[data-key]')];
const [one,two] = document.querySelectorAll('input');
const labels = document.querySelectorAll('.controls span');
const pause = document.querySelector('#pause');
const words = ru ? [
 ['Гравитация','Наклон','Измените размер тени и угол диска. Художественная модель.'],
 ['Поворот','Раскрытие','Проведите по холсту, чтобы повернуть цветок и раскрыть лепестки.'],
 ['Камера','Глубина','Ведите камеру между деревьями.'],
 ['Взгляд','Высота','Переместите взгляд по полю символов.'],
 ['Смещение','Проход','Двигайтесь вдоль центрального прохода и между колоннами.'],
 ['Позиция','Прыжок','Нажмите на холст, чтобы бросить светящуюся искру.']
] : [
 ['Gravity','Tilt','Adjust the shadow and disk angle. An artistic model.'],
 ['Rotation','Bloom','Drag to rotate the flower and unfold its petals.'],
 ['Camera','Depth','Move the camera through the trees.'],
 ['Gaze','Height','Move the gaze across the field of characters.'],
 ['Offset','Walk','Move down the nave and between columns.'],
 ['Position','Jump','Tap the scene to toss a spark.']
];
const {sin,cos,PI,abs,floor}=Math;
let seed=951;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const points=Array.from({length:1550},()=>[random(),random(),random()]);
let scene=0, clock=0, last=0, spark=-1, running=!matchMedia('(prefers-reduced-motion:reduce)').matches;
function circle(x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*PI);g.fill();
}
function glow(x,y,r,color){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 grad.addColorStop(0,color);grad.addColorStop(1,'transparent');
 g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);
}
function line(x,y,u,v,color,width=1){
 g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
function hole(a,b,t){
 const radius=42+a*90;
 glow(0,0,360,'#995633');
 for(const [q,h,j] of points){
  const r=radius+12+q*q*310, angle=h*6.28+t*170/r;
  let x=cos(angle)*r,y=sin(angle)*r*(.08+.42*b)+j*12;
  if(sin(angle)<0)y-=radius*1.25*Math.exp(-x*x/(2*radius*radius));
  const col=q<.42?'#fff0c4':q<.72?'#f59452':'#9c5d66';
  line(x,y,x-sin(angle)*10,y+cos(angle)*3,col,1+j);
 }
 circle(0,0,radius,'#050308');g.strokeStyle='#ffdeac';g.lineWidth=3;g.stroke();
}
function rose(a,b,t){
 glow(0,-20,320,'#64162b');
 g.font='13px monospace';
 for(let y=25;y<305;y+=10){g.fillStyle='#699b7b';g.fillText('|',sin(y*.02)*12,y)}
 for(const side of [-1,1])for(let i=0;i<18;i++){
  for(let j=0;j<sin(i*.18)*6;j++){
   g.fillStyle=j<1?'#65ab83':'#286347';
   g.fillText(j<1?'+':'*',side*i*8,185+side*24-i*5+j*8);
  }
 }
 const dots=[];
 for(let k=0;k<17;k++){
  const size=(k+3)/20, ang=k*2.4+a*6.28+.09*sin(t);
  for(let i=0;i<26;i++)for(let j=-8;j<=8;j++){
   const v=i/25,u=j/8;
   const r=size*(10+v*110+b*v*v*170)+u*u*size*25+13*sin(v*3+size*4);
   const x=r*cos(ang+u*.77), z=r*sin(ang+u*.77);
   const y=60-v*(211+size*58)+b*size*v*v*165+u*u*45+z*.46+13*sin(k*2)*v;
   dots.push([z,x,y,v,u]);
  }
 }
 dots.sort((x,y)=>x[0]-y[0]);
 for(const [z,x,y,v,u] of dots){
  g.fillStyle='#1b040d';g.fillRect(x,y-10,9,12);
  g.fillStyle='hsl(349 88% '+(13+30*v+z*.04+8*abs(u)+(v>.95?19:0))+ '%)';
  g.fillText(v>.95?'@':abs(u)>.8?'+':v>.6?'#':'.',x,y);
 }
}
function journey(a,b,t,forest){
 const eye=(a-.5)*4, distance=b*28;
 glow(0,-54,590,forest?'#54677c':'#735579');
 for(let k=38;k>=0;k--){
  const z=2+k*1.7-distance;if(z<.8)continue;
  const f=460/z, bottom=1.65*f;
  if(!forest)line(-6*f,bottom,6*f,bottom,'#574556',2);
  for(const sign of [-1,1]){
   if(forest){
    for(let j=0;j<5;j++){
     const [v,u,w]=points[5*k+j+(sign+1)*100];
     const x=(sign*(1.6+v*13)-eye)*f;
     const col='hsl(246 17% '+(6+Math.min(27,z*.6))+'%)';
     line(x,bottom,x+f*(u-.5),-320,col,f*(.14+.25*w));
     for(let l=0;l<5;l++)line(x,bottom-f*(2+l),x+f*(l%2?1:-1)*(1+u),bottom-f*(3.7+l),col,.065*f);
    }
   }else{
    const x=(sign*3-eye)*f;
    line(x,bottom,x,-4*f,'#44394b',f*.52);
    line(x-sign*.20*f,bottom,x-sign*.20*f,-4*f,'#c79664',f*.038);
    g.beginPath();g.moveTo(x,-4*f);g.quadraticCurveTo(x,-6*f,-eye*f,-8*f);g.strokeStyle='#aa8d77';g.lineWidth=f*.11;g.stroke();
    line((sign*1.4-eye)*f,bottom,(sign*1.4-eye)*f*1.4,bottom*1.4,'#ac6f56',3);
    glow(x,.6*f,f*.68,'#ffa438aa');circle(x,.6*f,f*.06,'#ffe7a1');
   }
  }
 }
 for(const [x,y,v] of points.slice(0,95))circle(x*1000-500,((y*610+t*12*v)%610)-305,1.5*v,'#f6cf8e');
}
function eyes(a,b,t){
 g.font='bold 15px monospace';
 for(const side of [-1,1]){
  for(let x=-185;x<=185;x+=9)for(let y=-90;y<=90;y+=15){
   const d=Math.hypot(x-(a-.5)*184,y-(b-.5)*100);
   if(x*x/35000+y*y/8100>1-.93*Math.pow(Math.max(0,sin(t*1.4)),38)||d<26)continue;
   g.fillStyle=d<55?'#ffbe8c':d<70?'#ef273b':'#cf3640';
   g.fillText('01<>/{}'[abs(floor(x+y+t*4))%7],x+side*225,y);
  }
 }
}
function pet(a,b,t){
 const x=(a-.5)*790,y=152-b*216+6*sin(t*3);
 glow(x,y,225,'#66498c');
 g.save();g.translate(x,y);
 for(const d of [-1,1]){
  g.beginPath();g.moveTo(d*36,-42);g.lineTo(d*96,-110);g.lineTo(d*80,9);g.fillStyle='#221631';g.fill();
 }
 circle(0,0,90,'#140f20');
 for(const d of [-1,1]){
  glow(d*35,0,47,'#ff9227');circle(d*35,0,17,'#ffc653');
  g.fillStyle='#150e17';g.fillRect(d*35-4,-14,8,27);
  circle(d*32,79,18,'#211634');
 }
 g.restore();
 let dt=t-spark;
 if(dt<1){const sy=y-58-165*sin(dt*PI);glow(x,sy,44,'#f6c073');circle(x,sy,6,'white')}
}
function draw(){
 const a=one.value/100,b=two.value/100;
 g.setTransform(1,0,0,1,500,305);
 g.fillStyle='#07060c';g.fillRect(-500,-305,1000,610);
 for(const [x,y,v] of points.slice(0,400))circle(x*1000-500,y*610-305,v*1.2,'#9786ae');
 if(scene===2||scene===4)journey(a,b,clock,scene===2);
 else [hole,rose,null,eyes,null,pet][scene](a,b,clock);
}
function reset(){
 one.value=two.value=50;clock=0;spark=-1;draw();
}
function choose(){
 scene=Math.max(0,buttons.findIndex(el=>'#'+el.dataset.key===location.hash));
 buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(scene===i)));
 labels.forEach((el,i)=>el.textContent=words[scene][i]);
 document.querySelector('#hint').textContent=words[scene][2];
 document.querySelector('#source').href='https://github.com/FpvPrince/'+buttons[scene].dataset.key;
 c.setAttribute('aria-label',buttons[scene].textContent+' / '+words[scene][2]);
 reset();
}
buttons.forEach(el=>el.onclick=()=>{location.hash=el.dataset.key});
window.onhashchange=choose;
one.oninput=two.oninput=draw;
function drag(e){
 const rect=c.getBoundingClientRect();
 one.value=(e.clientX-rect.left)*100/rect.width;
 two.value=100-(e.clientY-rect.top)*100/rect.height;draw();
}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);spark=clock;drag(e)};
c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId)||scene===3)drag(e)};
c.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return;
 e.preventDefault();
 const slider=['ArrowLeft','ArrowRight'].includes(e.key)?one:two;
 slider.value=+slider.value+(['ArrowRight','ArrowUp'].includes(e.key)?4:-4);draw();
};
function sync(){pause.textContent=running?(ru?'Пауза':'Pause'):(ru?'Пуск':'Play')}
pause.onclick=()=>{running=!running;sync()};
document.querySelector('#reset').onclick=reset;
choose();sync();
function tick(now){
 if(now-last>40){
  if(running){clock+=Math.min(.1,(now-last)/1000);draw()}
  last=now;
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
