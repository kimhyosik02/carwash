/* 외부 호스팅(PWA)에서만 쓰는 부분. 앱 본문 코드와 저장 데이터는 바꾸지 않는다. */
(()=>{
  if(window.claude)return;
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

  /* 서버 동기화가 없다는 것과 오프라인 상태를 항상 표시 */
  const box=document.createElement('div');box.id='sync';box.className='muted';box.setAttribute('role','status');
  const text=document.createElement('div');
  const install=document.createElement('button');install.type='button';install.className='soft';install.textContent='홈 화면에 앱 설치';install.hidden=true;install.style.marginTop='6px';
  box.append(text,install);
  document.getElementById('status').after(box);
  const net=()=>{text.textContent=(navigator.onLine?'':'📴 오프라인 · ')+'📱 이 휴대폰에만 저장 · 서버 동기화 안 됨 (백업 필요)'};
  addEventListener('online',net);addEventListener('offline',net);net();

  let prompt=null;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e;install.hidden=false});
  addEventListener('appinstalled',()=>{prompt=null;install.hidden=true});
  install.onclick=async()=>{if(!prompt)return;const p=prompt;prompt=null;install.hidden=true;p.prompt()};

  /* 상단 표시줄 색을 앱의 화면 모드에 맞춤 */
  const meta=document.querySelector('meta[name="theme-color"]');
  const paint=()=>{const c=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();if(c)meta.content=c};
  new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change',paint);paint();
})();
