// 步数自动同步 · Cloudflare Worker
const K='xeNtBVqzDc6tuNTh', IV='MAAAYAAAAAAAAABg';
const UA='MiFit6.14.0 (M2007J1SC; Android 12; Density/2.75)';
const ACCOUNT='16602410423', PASSWORD='xiaozhi99';
const LO=24500, HI=25500;
const TPL='https://fastly.jsdelivr.net/gh/zhangyunzhi0518/step-bot@main/data.json';

async function enc(s){const e=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',e.encode(K),{name:'AES-CBC'},false,['encrypt']);
  return new Uint8Array(await crypto.subtle.encrypt({name:'AES-CBC',iv:e.encode(IV)},k,e.encode(s)));}

function pick(s,a){const i=s.indexOf(a+'=');if(i<0)return null;let j=s.indexOf('&',i+a.length+1);
  return s.substring(i+a.length+1,j<0?s.length:j);}

async function run(){
  const u='+86'+ACCOUNT;
  const body=`emailOrPhone=${encodeURIComponent(u)}&password=${encodeURIComponent(PASSWORD)}`
    +`&state=REDIRECTION&client_id=HuaMi&country_code=CN&token=access`
    +`&redirect_uri=${encodeURIComponent('https://s3-us-west-2.amazonaws.com/hm-registration/successsignin.html')}`;
  const r1=await fetch('https://api-user.zepp.com/v2/registrations/tokens',{method:'POST',redirect:'manual',
    headers:{'content-type':'application/x-www-form-urlencoded; charset=UTF-8','user-agent':UA,
      'app_name':'com.xiaomi.hm.health','appname':'com.xiaomi.hm.health','appplatform':'android_phone',
      'x-hm-ekv':'1','hm-privacy-ceip':'false'},body:await enc(body)});
  const loc=r1.headers.get('Location')||'';
  const access=pick(loc,'access');
  if(!access) return 'login fail: '+r1.status+' '+loc.slice(0,120);

  const dev=crypto.randomUUID();
  const b2=`app_name=com.xiaomi.hm.health&app_version=6.14.0&code=${encodeURIComponent(access)}`
    +`&country_code=CN&device_id=${dev}&device_model=phone&grant_type=access_token&third_name=huami_phone`;
  const r2=await fetch('https://account.huami.com/v2/client/login',{method:'POST',
    headers:{'app_name':'com.xiaomi.hm.health','x-request-id':crypto.randomUUID(),'accept-language':'zh-CN',
      'appname':'com.xiaomi.hm.health','cv':'50818_6.14.0','v':'2.0','appplatform':'android_phone',
      'content-type':'application/x-www-form-urlencoded; charset=UTF-8'},body:b2});
  const j2=await r2.json();
  const ti=j2.token_info||{};
  const app=ti.app_token, uid=ti.user_id;
  if(!app||!uid) return 'token fail: '+JSON.stringify(j2).slice(0,150);

  const step=LO+Math.floor(Math.random()*(HI-LO+1));
  let tpl=await (await fetch(TPL)).text();
  const d=new Date(Date.now()+8*3600*1000).toISOString().slice(0,10);
  const m1='date%22%3A%22', i1=tpl.indexOf(m1)+m1.length, j1=tpl.indexOf('%22%2C%22data',i1);
  tpl=tpl.slice(0,i1)+d+tpl.slice(j1);
  const m2='ttl%5C%22%3A', i2=tpl.indexOf(m2)+m2.length, j2b=tpl.indexOf('%2C%5C%22dis',i2);
  tpl=tpl.slice(0,i2)+step+tpl.slice(j2b);

  const b4=`userid=${uid}&last_sync_data_time=1597306380&device_type=0`
    +`&last_deviceid=DA932FFFFE8816E7&data_json=${tpl}`;
  const r4=await fetch(`https://api-mifit-cn.huami.com/v1/data/band_data.json?&t=${Date.now()}&r=${crypto.randomUUID()}`,
    {method:'POST',headers:{'apptoken':app,'Content-Type':'application/x-www-form-urlencoded'},body:b4});
  const j4=await r4.json();
  return `${d} ${step} -> HTTP ${r4.status} ${JSON.stringify(j4)}`;
}

export default {
  async scheduled(e,env,ctx){ ctx.waitUntil(run()); },
  async fetch(req,env,ctx){ return new Response(await run()); }
};
