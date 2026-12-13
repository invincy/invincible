const test=require('node:test'),assert=require('node:assert/strict');
const {requestGemini38,isGemini38,applyGain,GoogleTtsError}=require('../src/tts-gemini38');
const languages=[['hi-IN','एलआईसी जीवन लक्ष्य में Savings और Life Cover साथ मिलते हैं।'],['gu-IN','એલઆઈસી જીવન લક્ષ્યમાં Savings અને Life Cover સાથે મળે છે.']];
for(const [languageCode,text] of languages)test('3.8 preserves '+languageCode+' transcript, Aoede, and structured direction',async()=>{
 const wav=Buffer.from('fixture WAV'),style='Natural pace; warm and clear. Speak English financial terms naturally.';
 let called=0;
 const result=await requestGemini38({modelName:'gemini-3.8-flash-tts',text,style,languageCode,speaker:'Aoede'},{projectId:'life-by-adichimp',credential:{getAccessToken:async()=>({access_token:'fixture'})},fetcher:async(url,options)=>{
  called++;assert.equal(url,'https://aiplatform.googleapis.com/v1/projects/life-by-adichimp/locations/global/publishers/google/models/gemini-3.8-flash-tts:generateContent');
  assert.deepEqual(JSON.parse(options.body),{contents:[{role:'user',parts:[{text,speechMetadata:{style}}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{voice:'Aoede'},languageCode},responseFormat:[{audio:{mimeType:'AUDIO_WAV',sampleRate:24000}}]}});
  return{ok:true,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{inlineData:{mimeType:'audio/wav',data:wav.toString('base64')}}]}}]})};
 }});
 assert.equal(called,1);assert.deepEqual(result,wav);
});
test('unsupported models and incomplete results fail, without fallback or retry',async()=>{
 assert.equal(isGemini38('gemini-2.5-flash-tts'),false);assert.equal(isGemini38('gemini-3.8-flash-lite-tts'),true);
 let calls=0;const input={modelName:'gemini-3.8-flash-lite-tts',text:'Hello',style:'Calm',languageCode:'en-IN',speaker:'Aoede'};
 const options={projectId:'life-by-adichimp',credential:{getAccessToken:async()=>({access_token:'fixture'})},fetcher:async()=>{calls++;return{ok:false,status:404};}};
 await assert.rejects(()=>requestGemini38(input,options),e=>e instanceof GoogleTtsError&&e.status===404);
 assert.equal(calls,1);
 await assert.rejects(()=>requestGemini38({...input,modelName:'gemini-2.5-flash-tts'},options));assert.equal(calls,1);
 await assert.rejects(()=>requestGemini38(input,{...options,fetcher:async()=>({ok:true,json:async()=>({candidates:[{finishReason:'MAX_TOKENS'}]})})}),/incomplete/);
});
test('gain preserves old data and clamps PCM instead of overflowing',()=>{
 const pcm=Buffer.alloc(6);pcm.writeInt16LE(10000,0);pcm.writeInt16LE(30000,2);pcm.writeInt16LE(-30000,4);
 assert.equal(applyGain(pcm,0),pcm);
 const changed=applyGain(pcm,6);assert.equal(changed.readInt16LE(0),19953);assert.equal(changed.readInt16LE(2),32767);assert.equal(changed.readInt16LE(4),-32768);assert.equal(pcm.readInt16LE(2),30000);
});
