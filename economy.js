'use strict';
/* ================= THE BOOKS (money pass, C5) =================
   Cash poured in from rent, the Empire, dividends and the casino with almost nothing recurring to pay for, and the rent
   arrived silently, so players never saw where money came from. This file adds:
   - UPKEEP on every home you own except Room 14: 0.5% of its price after each job (staff, the pool guy, the dock fees).
     A home rented to a tenant still pays its rent; upkeep never takes the wallet below zero.
   - THE BOOKS: after each job a banner sums what came in and went out (rent, upkeep), next to the Empire's own note.
   - PAY OFF METRO-DADE in the Empire screen: a bribe that cools every crew's heat by 40, so fewer raids. It costs
     $2,000 plus 2 jobs of Empire income, and once per job.
   - ECON: one table of every price and every income in the game (scripts/economy.cjs prints it to docs/ECONOMY.md).
   Loaded before the inline script; game globals are used at call time only. */
const ECON={upkeep:0.005,bribeBase:2000,bribeJobs:2,bribeHeat:40};
/* what a home costs to run after a job: owned homes except Room 14 (index 0) */
function econUpkeep(p){let t=0;for(const i of p.homes||[0]){if(!i)continue;const h=typeof HOMEDEF!=='undefined'&&HOMEDEF[i];if(h&&h.price>0)t+=h.price*ECON.upkeep;}return Math.round(t/50)*50;}
/* after a job's payout: charge upkeep and report the books. rent is what mallRent already paid in */
function econBooks(p,rent){const up=Math.min(econUpkeep(p),Math.max(0,p.wallet|0));if(up>0){p.wallet-=up;p.upkeepTot=(p.upkeepTot||0)+up;}
 const bits=[];if(rent)bits.push('RENT +$'+fmt(rent));if(up)bits.push('UPKEEP -$'+fmt(up));
 if(bits.length&&typeof empNote==='function')empNote('THE BOOKS · '+(rent-up>=0?'+$':'-$')+fmt(Math.abs(rent-up)),bits.join(' · '));
 return up;}

/* ---- the Metro-Dade payoff in the Empire screen ---- */
function econBribeCost(p){return ECON.bribeBase+ECON.bribeJobs*(typeof empIncome==='function'?empIncome(p):0);}
function econBribeState(p){const e=empSave(p),hot=Object.keys(EMP_GANGS).some(g=>(e.heat[g]|0)>0&&empActive(g)&&!empWiped(g,p));
 if(e.bribe===e.day)return 'used';if(!hot)return 'cool';return p.wallet<econBribeCost(p)?'poor':'ok';}
function econBribeHTML(p){const s=econBribeState(p),c=econBribeCost(p);
 const t=s==='used'?'METRO-DADE IS PAID FOR THIS JOB':s==='cool'?'NO HEAT ON YOU RIGHT NOW':'PAY OFF METRO-DADE $'+fmt(c)+' · ALL HEAT -'+ECON.bribeHeat;
 return `<div class="emBribe" style="border:2px solid #2de2e6;padding:6px 8px;margin:4px 0;background:linear-gradient(#10202e,#081218)"><div class="emN" style="color:#2de2e6">METRO-DADE POLICE</div><div class="emA">A captain on Flagler takes envelopes. Less heat means fewer raids on your places.</div><div class="emBtns"><button class="btn sm emGo" data-act="bribe" data-i="-1"${s==='ok'?'':' disabled'}>${t}</button></div></div>`;}
function econBribe(){const p=myProg(),s=econBribeState(p);if(s!=='ok'){sfx('blip');return s==='poor'?'Not enough cash for the envelope.':s==='used'?'He already took one this job.':'Nobody is hot on you.';}
 const e=empSave(p),c=econBribeCost(p);p.wallet-=c;p.bribeTot=(p.bribeTot||0)+c;e.bribe=e.day;p.cops=0;for(const g in EMP_GANGS)e.heat[g]=Math.max(0,(e.heat[g]|0)-ECON.bribeHeat);saveProg();sfx('cash');
 return 'The envelope is gone. Every crew is '+ECON.bribeHeat+' heat cooler.';}

/* ---- every price and income in one place, for the money table (scripts/economy.cjs) and for tuning ---- */
function econLedger(){const out={prices:[],income:[]},P=(cat,name,price,note)=>out.prices.push({cat,name,price,note:note||''}),I=(src,amount,per,note)=>out.income.push({src,amount,per,note:note||''});
 try{for(let i=1;i<HOMEDEF.length;i++)if(HOMEDEF[i])P('home',HOMEDEF[i].name,HOMEDEF[i].price,'upkeep $'+fmt(HOMEDEF[i].price*ECON.upkeep)+' a job');}catch(e){}
 try{for(const k in DEALER_CARS)P('car',DEALER_CARS[k].name,DEALER_CARS[k].price);}catch(e){}
 try{for(const q of MALL_PROPS){P('property',q.name,q.price,'rent $'+fmt(q.rent)+' a job');I('rent: '+q.name,q.rent,'job','after buying for $'+fmt(q.price));}}catch(e){}
 try{for(const k in SHOPP)P('weapon',(typeof KNAME!=='undefined'&&KNAME[k])||k,SHOPP[k]);for(const k in ARMOUR)P('armour',ARMOUR[k].name||k,ARMOUR[k].price);}catch(e){}
 try{for(const x of EMP_PLACES)I('empire: '+x.name,x.pay||0,'job',x.t);}catch(e){}
 try{for(const s of STK_LIST)I('stock: '+s.name,Math.round(((s.mu||0)+(s.div||0))*1000)/10,'% a job','expected drift + dividend, volatility '+Math.round(s.vol*100)+'%');}catch(e){}
 try{P('mansion','Velvet Vault girl',MV_HIRE);}catch(e){}
 return out;}
