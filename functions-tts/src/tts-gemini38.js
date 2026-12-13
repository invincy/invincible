// Agent Platform Gemini 3.8 TTS is a distinct API from Cloud Text-to-Speech.
const MODELS=['gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts'];
const isGemini38=model=>MODELS.includes(model);
class GoogleTtsError extends Error{constructor(status){super('Google Text-to-Speech request failed.');this.status=status;}}
async function requestGemini38({modelName,text,style,languageCode,speaker},{credential,projectId,fetcher=fetch}={}){
 if(!isGemini38(modelName))throw Error('Unsupported Agent Platform TTS model.');
 if(typeof projectId!=='string'||! /^[a-z0-9][a-z0-9-]{4,62}$/.test(projectId))throw Error('Agent Platform project is not configured.');
 const {access_token}=await credential.getAccessToken();
 const url='https://aiplatform.googleapis.com/v1/projects/'+projectId+'/locations/global/publishers/google/models/'+modelName+':generateContent';
 // Keep transcript and performance direction separate. Request a real 24 kHz mono WAV.
 const body={contents:[{role:'user',parts:[{text,speechMetadata:{style}}]}],generationConfig:{
  responseModalities:['AUDIO'],speechConfig:{voiceConfig:{voice:speaker},languageCode},
  responseFormat:[{audio:{mimeType:'AUDIO_WAV',sampleRate:24000}}]
 }};
 const response=await fetcher(url,{method:'POST',headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(90000)});
 if(!response.ok)throw new GoogleTtsError(response.status);
 const result=await response.json(),candidate=result.candidates?.[0],parts=candidate?.content?.parts;
 if(candidate?.finishReason!=='STOP'||!Array.isArray(parts))throw Error('Agent Platform returned incomplete audio.');
 const audioParts=parts.filter(part=>part.inlineData?.data);
 if(audioParts.length!==1||audioParts[0].inlineData.mimeType!=='audio/wav')throw Error('Agent Platform returned unexpected audio format.');
 const data=audioParts[0].inlineData.data;
 if(typeof data!=='string'||! /^[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error('Agent Platform returned invalid audio data.');
 return Buffer.from(data,'base64');
}
// Cloud TTS volumeGainDb has no direct Gemini 3.8 equivalent. Apply local gain
// only for new 3.8 results; neither legacy synthesis nor saved MP3s are changed.
function applyGain(pcm,db){
 if(!db)return pcm;
 const output=Buffer.from(pcm),factor=Math.pow(10,db/20);
 for(let offset=0;offset<output.length;offset+=2){
  const sample=Math.round(output.readInt16LE(offset)*factor);
  output.writeInt16LE(Math.max(-32768,Math.min(32767,sample)),offset);
 }
 return output;
}
module.exports={isGemini38,requestGemini38,applyGain,GoogleTtsError};
