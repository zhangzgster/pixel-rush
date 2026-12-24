// Only the published game reports events. Local builds and previews stay offline.
const recordEvent=(()=>{
  if(location.origin!=='https://zhangzgster.github.io'||!location.pathname.startsWith('/pixel-rush/')||
     navigator.globalPrivacyControl||navigator.doNotTrack==='1')return ()=>{};
  const config={
    projectId:'pixel-jump-28583',
    appId:'1:808589677318:web:62e92c4082fc3f6f5e0487',
    apiKey:'AIzaSyC3jNSDiRtDzZ8oDOVuWt3i4o0OjlvYHIk',
    measurementId:'G-C17WLPWVJF'
  };
  let pending=[],send;
  async function connect(){
    const [{initializeApp},{initializeAnalytics,isSupported,logEvent}]=await Promise.all([
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-analytics.js')
    ]);
    if(!await isSupported()){pending=null;return}
    const analytics=initializeAnalytics(initializeApp(config),{config:{
      allow_google_signals:false,allow_ad_personalization_signals:false,
      page_location:location.origin+location.pathname,page_referrer:''
    }});
    send=(name,params)=>logEvent(analytics,name,params);
    for(const args of pending)send(...args);
    pending=null;
  }
  connect().catch(()=>{pending=null;send=null});
  return (name,params={})=>{
    try{
      if(send)send(name,params);
      else if(pending&&pending.length<50)pending.push([name,params]);
    }catch{} // A blocked analytics script must never interrupt play.
  };
})();
