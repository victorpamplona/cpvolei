'use strict';
const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const whatsapp = message => 'https://wa.me/5591992200880?text=' + encodeURIComponent(message);

const menu = one('#menu');
function navigation(open) {
  document.body.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  menu.setAttribute('aria-label',open?'Fechar menu':'Abrir menu');
  one('main').inert = one('footer').inert = open;
}
menu.onclick = () => navigation(!document.body.classList.contains('open'));
all('header a').forEach(link=>link.onclick=()=>navigation(false));
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && document.body.classList.contains('open')) {navigation(false);menu.focus()}
});
matchMedia('(min-width: 941px)').addEventListener('change',()=>navigation(false));

function carousel(container, slides, update){
  let current=0, start;
  const move=delta=>{
    current=(current+delta+slides.length)%slides.length;
    slides.forEach((item,i)=>update(item,i===current,current));
  };
  container.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>move(i?1:-1));
  container.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  container.addEventListener('touchend',e=>{
    if(!start)return;
    const end=e.changedTouches[0], dx=end.clientX-start.clientX;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5)move(dx<0?1:-1);
    start=null;
  },{passive:true});
}
carousel(one('.hero'), all('.photos img'), (img,active,n)=>{
  img.classList.toggle('active',active);
  if(active){one('.count').textContent='0'+(n+1);one('.controls i').style.setProperty('--pos',n)}
});
carousel(one('.voices'),all('blockquote'),(quote,active)=>quote.hidden=!active);

const categories=all('[data-cat]');
const planByCategory={Kids:0,Iniciantes:1,Feminino:2,Masculino:2,Misto:1};
categories.forEach(button=>button.onclick=()=>{
  categories.forEach(other=>{
    const active=other===button;
    other.setAttribute('aria-pressed',active);
    document.getElementById(other.getAttribute('aria-controls')).hidden=!active;
  });
  compare(planByCategory[button.dataset.cat]);
});

const prices=[[159,179],[139,159],[179,199],[239,259],[309,329]];
const frequency=all('.frequencies button');
function compare(index){
  frequency.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
  all('.offers article').forEach((card,i)=>{
    const cost='R$ '+prices[index][i]+',90';
    card.querySelector('strong').textContent=cost;
    card.querySelector('a').href=whatsapp('Olá, CP Vôlei! Tenho interesse no plano '+card.querySelector('h3').textContent+', '+frequency[index].textContent+' por semana, por '+cost+' ao mês. Como faço a matrícula?');
  });
}
frequency.forEach((b,i)=>b.onclick=()=>compare(i));
compare(0);
if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.add('show');observer.unobserve(target)}
 }),{rootMargin:'0px 0px 4% 0px'});
 all('h2, figure, .offers, .addresses').forEach(el=>observer.observe(el));
}

// The first touch starts when the court enters view. The controls also work without autoplay.
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const court=one('.court'), ball=one('.court video'), shadow=one('.shade');
const play=one('#play'), phases=all('.phases button'), tips=all('.tips p');
const progressBar=one('.timeline i'), track=one('.flight'), hit=one('.hit');
const marks=[0, .36, .7, .85, 1];
let progress=0, stage=-1, visible=false, playing=!reduced.matches, frame, last;
function draw(t){
  const section=t<marks[1]?0:t<marks[2]?1:t<marks[3]?2:3;
  const u=(t-marks[section])/(marks[section+1]-marks[section]);
  const v=1-u;
  // Quadratic flight paths in the 640 x 500 court, with a short bounce towards the viewer.
  const arc=(a,b,c)=>v*v*a+2*u*v*b+u*u*c;
  const [x,y,size]=[
    [arc(96,236,380),arc(278,-8,154),arc(176,121,86)],
    [arc(380,411,475),arc(154,-25,104),arc(86,62,94)],
    [arc(475,412,326),arc(104,182,392),arc(94,102,113)],
    [arc(326,280,320),arc(392,110,236),arc(113,203,356)]
  ][section];
  ball.style.transform='translate('+100*x/640+'%,'+100*y/640+'%) translate(-50%,-50%) scale('+size/600+')';
  shadow.style.transform='translate('+100*x/640+'%,'+100*(section<2?287:287+Math.min((t-.7)/.15,1)*158)/640+'%) translate(-50%,-50%) scale('+size/640+',.025)';
  progressBar.style.transform='scaleX('+t+')';
  track.style.strokeDashoffset=1-Math.min(t/.85,1);
  hit.style.opacity=section===3?1-u:0;
  hit.setAttribute('r',20+u*90);
  const next=Math.min(section,2);
  if(stage!==next){
    stage=next;
    phases.forEach((button,i)=>{
      button.setAttribute('aria-pressed',i===stage);
      tips[i].hidden=i!==stage;
    });
  }
}
function tick(now){
  if(last)progress=Math.min(1,progress+Math.min(now-last,80)/8000);
  last=now;
  draw(progress);
  if(progress===1){playing=false;sync()}
  else frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  last=0;
  play.textContent=playing?'Pausar':progress===1?'Reiniciar':progress?'Continuar':'Iniciar';
  if(!playing||!visible||document.hidden){ball.pause();return}
  ball.muted=true;
  ball.play().catch(()=>{}); // The poster follows the same path when video playback is restricted.
  frame=requestAnimationFrame(tick);
}
function seek(to,run){
  progress=to;
  playing=run;
  draw(progress);
  sync();
}
play.onclick=()=>seek(progress===1?0:progress,!playing);
one('#replay').onclick=()=>seek(0,true);
phases.forEach((button,i)=>button.onclick=()=>seek(marks[i],false));
reduced.addEventListener('change',()=>{if(reduced.matches)seek(0,false);onScroll()});
document.addEventListener('visibilitychange',sync);
draw(0);
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.5;
    sync();
  },{threshold:[0,.5]}).observe(court);
}else{visible=true;sync()}

// Let the page scroll normally. Animate only the composited layers in view.
const portrait=one('#coach figure');
const photos=one('.photos'), hero=one('.hero'), floor=one('.surface'), stripe=one('.ribbon div');
let pending=false;
function onScroll(){
  if(pending)return;
  pending=true;
  requestAnimationFrame(()=>{
    pending=false;
    const top=hero.getBoundingClientRect().bottom, rect=court.getBoundingClientRect(), coach=portrait.getBoundingClientRect();
    const y=reduced.matches?0:Math.max(0,window.scrollY);
    if(coach.top<innerHeight && coach.bottom>0){
      const p=reduced.matches?1:Math.min(1,(innerHeight-coach.top)/Math.min(innerHeight*.72,coach.height));
      portrait.style.setProperty('--expand',.5+.5*p);
      portrait.style.setProperty('--shift',(1-p)*-28+'px');
      portrait.style.setProperty('--drift',(1-p)*-95+'px');
    }
    if(top>-150){
      photos.style.transform='translateY('+y*.14+'px) scale('+(1+y*.00011)+')';
      stripe.style.transform='translateX('+(-y*.46)+'px)';
    }
    if(rect.top<innerHeight && rect.bottom>0){
      const arrival=reduced.matches?1:Math.min(1,(innerHeight-rect.top)/rect.height*1.3);
      floor.style.transform='translateY('+(1-arrival)*90+'px) rotateX('+(1-arrival)*50+'deg)';
    }
  });
}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',onScroll);
onScroll();

