// Lotus generative study — p5.js
// All shapes are drawn procedurally. Press SPACE to pause; use REPLAY to restart.
let pg;
let startedAt = 0;
let paused = false;
let pauseAt = 0;
let completeSent = false;
let lotusProgress = 0;
let petals = [];
let specks = [];

function setup() {
  const holder = document.getElementById('canvas-holder');
  const c = createCanvas(holder.clientWidth, holder.clientHeight);
  c.parent('canvas-holder');
  pixelDensity(Math.min(window.devicePixelRatio || 1, 2));
  colorMode(HSB, 360, 100, 100, 100);
  angleMode(RADIANS);
  buildPetals();
  for (let i = 0; i < 90; i++) {
    specks.push({x: random(-1,1), y: random(-1,1), r: random(0.5,2), phase: random(TWO_PI), speed: random(.3,1.2)});
  }
  startedAt = millis();
}

function buildPetals() {
  petals = [];
  const layers = [
    {count: 13, length: .38, width: .17, hue: 329, sat: 62, bright: 90},
    {count: 11, length: .34, width: .16, hue: 338, sat: 70, bright: 98},
    {count: 9, length: .29, width: .15, hue: 350, sat: 55, bright: 100},
    {count: 7, length: .22, width: .13, hue: 315, sat: 45, bright: 100}
  ];
  layers.forEach((layer, l) => {
    for (let i = 0; i < layer.count; i++) {
      petals.push({...layer, layer:l, angle: TWO_PI*i/layer.count + (l%2)*.18, delay:l*.12+i*.008});
    }
  });
}

function draw() {
  clear();
  const w = width, h = height;
  const unit = Math.min(w, h);
  const cx = w * .5, cy = h * .54;
  const t = paused ? pauseAt : (millis()-startedAt)/1000;
  const grow = constrain(t/4.5, 0, 1);
  lotusProgress = Math.round(grow*100);
  const p = document.getElementById('progress');
  if (p) p.textContent = String(lotusProgress).padStart(2,'0');

  // Soft halo and quiet floating particles
  noStroke();
  for (let i=0;i<5;i++) {
    fill(326, 42, 36, 5-i*.7);
    ellipse(cx, cy-unit*.06, unit*(.46+i*.12), unit*(.42+i*.12));
  }
  drawParticles(cx, cy, unit, t);
  drawWater(cx, cy, unit, t);
  drawLilyPads(cx, cy, unit, t);

  push();
  translate(cx, cy-unit*.09);
  // Back petals first, then smaller layers
  petals.forEach((petal, index) => {
    const local = constrain((t-petal.delay)/2.7, 0, 1);
    if (local <= 0) return;
    const eased = 1-Math.pow(1-local,3);
    push();
    rotate(petal.angle + Math.sin(t*.45+index)*.018);
    translate(0, unit*.025);
    scale(eased);
    drawPetal(petal, unit, t, index);
    pop();
  });
  drawHeart(unit, t);
  pop();
  drawForegroundRipples(cx, cy, unit, t);

  if (grow >= 1 && !completeSent) {
    completeSent = true;
    window.dispatchEvent(new Event('lotus-complete'));
  }
}

function drawPetal(p, u, t, index) {
  const len = u*p.length;
  const wid = u*p.width;
  const sway = Math.sin(t*.7+index*.4)*u*.006;
  push();
  translate(sway, 0);
  // Bezier silhouette with a gently pointed tip
  fill(p.hue, p.sat, p.bright, 94);
  stroke(p.hue-5, Math.min(100,p.sat+5), Math.max(40,p.bright-12), 62);
  strokeWeight(Math.max(0.7,u*.002));
  beginShape();
  vertex(0, 0);
  bezierVertex(-wid*.9, -len*.25, -wid*.78, -len*.78, 0, -len);
  bezierVertex(wid*.78, -len*.78, wid*.9, -len*.25, 0, 0);
  endShape(CLOSE);
  // Center vein
  noFill(); stroke(0, 0, 100, 25); strokeWeight(Math.max(.6,u*.0015));
  bezier(0, -u*.018, -wid*.12, -len*.32, wid*.12, -len*.66, 0, -len*.9);
  pop();
}

function drawHeart(u, t) {
  noStroke();
  for (let i=0;i<3;i++) {
    fill(42+i*5, 60, 100, 14-i*3);
    ellipse(0, -u*.035, u*(.13-i*.025), u*(.1-i*.02));
  }
  fill(42, 72, 100, 100);
  for (let i=0;i<24;i++) {
    const a = i*TWO_PI/24;
    circle(Math.cos(a)*u*.045, -u*.045+Math.sin(a)*u*.035, u*.008);
  }
  fill(352, 52, 100, 95);
  ellipse(0, -u*.04, u*.065, u*.045);
}

function drawWater(cx, cy, u, t) {
  push();
  noFill();
  for (let i=0;i<6;i++) {
    const phase=(t*.2+i*.17)%1;
    const r=u*(.12+phase*.32);
    stroke(183, 42, 75, (1-phase)*13);
    strokeWeight(Math.max(.6,u*.0015));
    ellipse(cx,cy+u*.15,r*2,r*.38);
  }
  pop();
}

function drawLilyPads(cx, cy, u, t) {
  const pads=[
    {x:-.29,y:.24,s:.25,a:-.22},{x:.29,y:.25,s:.27,a:.35},
    {x:-.04,y:.36,s:.21,a:.12},{x:.45,y:.12,s:.15,a:-.4},
    {x:-.47,y:.12,s:.16,a:.3}
  ];
  pads.forEach((p,i)=>{
    push(); translate(cx+p.x*u,cy+p.y*u+Math.sin(t*.7+i)*u*.004); rotate(p.a);
    fill(150,48,34,90); noStroke();
    arc(0,0,u*p.s,u*p.s*.62,.08,TWO_PI-.08,PIE);
    fill(150,42,48,80);
    arc(0,0,u*p.s*.86,u*p.s*.51,.08,TWO_PI-.08,PIE);
    stroke(143,40,67,30); strokeWeight(u*.001);
    line(0,0,0,-u*p.s*.25);
    pop();
  });
}

function drawParticles(cx,cy,u,t) {
  noStroke();
  specks.forEach((s,i)=>{
    const x=cx+s.x*u*.7+Math.sin(t*s.speed+s.phase)*u*.012;
    const y=cy+s.y*u*.55+Math.cos(t*.35+s.phase)*u*.012;
    fill(325,35,100,20+25*(.5+.5*Math.sin(t+s.phase)));
    circle(x,y,s.r);
  });
}

function drawForegroundRipples(cx,cy,u,t) {
  noFill(); stroke(160,28,70,18); strokeWeight(Math.max(.7,u*.001));
  arc(cx-u*.32,cy+u*.22,u*.25,u*.09,PI,TWO_PI);
  arc(cx+u*.28,cy+u*.27,u*.22,u*.08,PI,TWO_PI);
}

function windowResized() {
  const holder=document.getElementById('canvas-holder');
  if (holder) resizeCanvas(holder.clientWidth,holder.clientHeight);
}

function keyPressed() {
  if (key === ' ') {
    paused=!paused;
    if (paused) pauseAt=millis();
    else startedAt += millis()-pauseAt;
    return false;
  }
}

window.restartLotus = function() {
  startedAt=millis();
  paused=false;
  completeSent=false;
  document.getElementById('message').textContent='Building petals from simple curves';
};
