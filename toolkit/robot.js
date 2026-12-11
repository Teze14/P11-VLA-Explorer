import {analyze} from './model-engine.js';
import {predict} from './policy.mjs';
import {renderMatchingActivity} from './concept-match.js?v=concepts-1';
const byId=id=>document.getElementById(id);
const canvas=byId('scene'), ctx=canvas.getContext('2d');
const objects=[{name:'blue cube',color:'#287ad2',cell:4},{name:'red ball',color:'#d84b41',cell:2},{name:'yellow cube',color:'#e4ab24',cell:6}];
const center=cell=>[75+150*(cell%3),75+150*Math.floor(cell/3)];
let hand=[225,375],held=null,selected=false;
function circle(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
function draw(arm=true){
 ctx.fillStyle='#f4ecdc';ctx.fillRect(0,0,450,450);
 for(const o of objects){
   const [x,y]=o===held?hand:center(o.cell);
   if(o.name.endsWith('ball'))circle(x,y,41,o.color);
   else {ctx.fillStyle=o.color;ctx.fillRect(x-40,y-38,80,76);ctx.fillStyle='#ffffff55';ctx.fillRect(x-40,y-38,80,12);}
 }
 if(!arm)return;
 const base=[225,450],dx=hand[0]-base[0],dy=hand[1]-base[1],d=Math.hypot(dx,dy);
 const h=Math.sqrt(230**2-d*d/4);
 const elbow=[base[0]+dx/2-dy*h/d,base[1]+dy/2+dx*h/d];
 ctx.strokeStyle='#264a48';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(...base);ctx.lineTo(...elbow);ctx.lineTo(...hand);ctx.stroke();circle(...elbow,9,'#698880');
 const gap=held?10:20;
 ctx.strokeStyle='#163733';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(hand[0]-gap,hand[1]-12);ctx.lineTo(hand[0]-gap,hand[1]+8);ctx.lineTo(hand[0]+gap,hand[1]+8);ctx.lineTo(hand[0]+gap,hand[1]-12);ctx.stroke();
}
draw();
byId('example').onclick=()=>{objects.forEach((o,i)=>o.cell=[4,2,6][i]);hand=[225,375];selected=false;byId('command').value='move the blue cube left';draw();};
byId('right').onclick=()=>byId('command').value='move the blue cube right';
byId('object').onchange=()=>selected=true;
byId('place').onclick=()=>{
 const cell=Number(byId('cell').value)-1,o=objects[byId('object').selectedIndex];
 if(!Number.isInteger(cell)||cell<0||cell>8||objects.some(p=>p!==o&&p.cell===cell)){byId('status').textContent='Choose an empty cell from 1 to 9.';return;}
 if (cell !== o.cell) sceneEdited = true;
 selected=true;o.cell=cell;draw();byId('status').textContent='Scene updated.';
};
const stages = ['beginner','intermediate','advanced'];
let level = 0;
let movementDone = false;
let conceptsDone = false;
let sceneEdited = false;
let running = false;

function updateProgress() {
  const complete = movementDone && conceptsDone;
  byId('next').disabled = running || !complete || level === 2;
  const movement = movementDone ? 'Movement complete.' : 'Movement pending.';
  const concepts = conceptsDone ? 'Concepts matched.' : 'Concept matching pending.';
  byId('completion-status').textContent = complete && level === 2
    ? 'Robot Lab complete. All three levels finished.'
    : movement + ' ' + concepts;
}
function showLevel() {
  stages.forEach((id,index)=>byId(id).hidden=index!==level);
  byId('progress').textContent='Level '+(level+1)+' of 3';
  byId('command').readOnly=level===0;
  byId('right').hidden=level===0;
  movementDone = false;
  conceptsDone = false;
  sceneEdited = false;
  const next = byId('next');
  next.hidden = level === 2;
  next.textContent = level === 0 ? 'Continue to Intermediate →' : 'Continue to Advanced →';
  renderMatchingActivity(byId('matching'), level, () => {
    conceptsDone = true;
    updateProgress();
  });
  updateProgress();
}
byId('next').onclick=()=>{
  if (byId('next').disabled || level === 2) return;
  level++;
  byId('status').textContent = level === 1
    ? 'Run the command with “right” to complete the movement task.'
    : 'Place an object in a new cell and run your own command.';
  showLevel();
  const heading=byId(stages[level]).querySelector('h2'); heading.tabIndex=-1; heading.focus(); heading.scrollIntoView({block:'center'});
};
showLevel();
byId('run').onclick=async()=>{
 const match=/^move (?:the )?(blue cube|red ball|yellow cube|that) (?:to the )?(left|right)[.!]?$/i.exec(byId('command').value.trim());
 if(!match||(match[1].toLowerCase()==='that'&&!selected)){byId('status').textContent='Name an object and a side, or select and place an object before using “that”.';return;}
 const target=match[1].toLowerCase()==='that'?objects[byId('object').selectedIndex].name:match[1].toLowerCase();
 const dest=match[2].toLowerCase()==='left'?3:5;
 running = true;
 const controls = [...document.querySelectorAll('button,input,select')]
   .filter(control => !control.disabled && !control.closest('#matching'));
 controls.forEach(control => control.disabled = true);
 updateProgress();
 let record={command:match[0],actions:[]};
 try{
   draw(false);const imageDataUrl=canvas.toDataURL();draw();
   byId('status').textContent='Computing CLIP scores…';
   const result=await analyze({imageDataUrl,prompt:target,onProgress:p=>{if(p.message)byId('status').textContent=p.message;}});
   const best=result.crops.reduce((a,b)=>a.score>b.score?a:b);
   Object.assign(record,{tokens:result.textTokens,scores:result.crops.map(c=>c.score),selectedCell:best.index+1,shapes:result.shapes});
   for(let i=0;i<90;i++){
     const goal=center(held?dest:best.index);
     const delta=goal.map((v,j)=>v-hand[j]);
     const action=predict(...delta.map(v=>Math.sign(v)*Math.min(1,Math.abs(v)/75)),!!held);
     record.actions.push(action);
     if(action==='grasp'){held=objects.find(o=>o.cell===best.index);if(!held){record.outcome='Empty grasp';break;}}
     else if(action==='release'){
       if(objects.some(o=>o!==held&&o.cell===dest)){record.outcome='Destination occupied; object returned';held=null;break;}
       held.cell=dest;record.outcome=held.name===target?'Correct object delivered':'Different object delivered';held=null;break;
     }else{const axis=['left','right'].includes(action)?0:1;hand[axis]+=Math.sign(delta[axis])*Math.min(15,Math.abs(delta[axis]));}
     draw();byId('status').textContent=action;await new Promise(resolve=>setTimeout(resolve,55));
   }
   record.outcome??='Step limit reached';
   const isIntermediateExample = level === 1 && target === 'blue cube' && dest === 5;
   if (level === 0 || isIntermediateExample || (level === 2 && sceneEdited)) {
     movementDone = true;
   }
   const item=document.createElement('li');item.textContent=record.command+' — cell '+record.selectedCell+' — '+record.outcome;byId('history').prepend(item);
   byId('trace').textContent=JSON.stringify(record,null,2);byId('status').textContent=record.outcome;
 }catch(error){byId('status').textContent='Run failed: '+error.message;}
 finally {
   held = null;
   draw();
   controls.forEach(control => control.disabled = false);
   running = false;
   updateProgress();
 }
};
