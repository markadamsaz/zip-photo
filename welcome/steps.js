(async()=>{
 const {el,know,link}=Intro
 const ask=(act,value='')=>window.webkit.messageHandlers.zip.postMessage({act,value})
 const state=await ask('state')
 let checked=false
 Intro.start({at:state.at,still:state.still,moved:id=>ask('at',id),steps:[
 {id:'meet',move:'big_jump',title:'Meet Zip',text:'Your photo editor has a helper. Tell Zip what you want to change and he’ll find the right tool.',next:'Show me how'},
 {id:'how',move:'hop',title:'Try Ask Zip',text:'Open a photo and press ⌘⇧J. Choose a suggestion or describe one edit at a time.',card:()=>[el('div',{cls:'card'},know(['You ask “Can you brighten this?”','Zip suggests Exposure. Open the preview and adjust the slider.','Choose OK to keep it or Cancel to go back.']))]},
 {id:'promise',move:'look_around',title:'A quick promise',text:'Before you start editing',card:()=>[el('div',{cls:'card'},know(['Use photos you have permission to edit.','Save a copy before making changes. AI can get things wrong.','Your photos stay on your Mac unless you share or sync them.']),el('div',{cls:'read'},...['terms','privacy','credits'].map((s,i)=>link(['Terms of Service','Privacy Policy','Credits'][i],()=>ask('read',s))))),
 !state.agreed&&el('label',{cls:'agree'},el('input',{type:'checkbox',checked,onchange:e=>{checked=e.target.checked;document.querySelector('.next').disabled=!checked}}),el('span',{textContent:'I am 18 or older and agree to the Terms of Service and Privacy Policy.'}))],
 next:()=>state.agreed?'Next':'I agree',locked:()=>!state.agreed,disabled:()=>!state.agreed&&!checked,proceed:async()=>{if(!state.agreed)state.agreed=await ask('agree')}},
 {id:'sent',move:'hop',title:'AI on your Mac',text:'Apple Intelligence interprets requests on supported Macs. Quick picks and Apple’s subject detection work without a chat model. No subscription or API key.'},
 {id:'done',move:'wave',title:"You’re all set",text:'Start with File → Open. Try removing the background, then export a PNG to keep it transparent.',next:'Open Zip Photo'}
 ],finish:()=>ask('finish')})
})()
