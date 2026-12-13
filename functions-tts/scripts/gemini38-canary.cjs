// Run only with an authorized Google Cloud account and enabled Agent Platform API.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {requestGemini38}=require('../src/tts-gemini38');
const samples=[
 ['hi-IN','नमस्कार। एलआईसी जीवन लक्ष्य में Savings और Life Cover, दोनों साथ मिलते हैं। दस साल तक Premium भरने के बाद, परिवार के भविष्य की Planning और भी आसान हो जाती है।'],
 ['gu-IN','નમસ્તે. એલઆઈસી જીવન લક્ષ્યમાં Savings અને Life Cover, બંને સાથે મળે છે. દસ વર્ષ સુધી Premium ભર્યા પછી, પરિવારના ભવિષ્યનું Planning વધુ સરળ બની જાય છે.']
];
async function main(){
 if(!process.argv.includes('--live'))throw Error('Pass --live to confirm two paid Gemini 3.8 Flash TTS samples.');
 const projectId=process.env.GOOGLE_CLOUD_PROJECT;
 if(!projectId)throw Error('Set GOOGLE_CLOUD_PROJECT to the authorized Google Cloud project ID.');
 // Fail before synthesis if required local tools are unavailable.
 for(const tool of ['ffmpeg','ffprobe'])execFileSync(tool,['-version'],{stdio:'ignore'});
 const credential={getAccessToken:async()=>({access_token:execFileSync('gcloud',['auth','application-default','print-access-token'],{encoding:'utf8'}).trim()})};
 await credential.getAccessToken();
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'invincible-gemini38-canary-'));
 for(const [languageCode,text] of samples){
  const style='Warm, soothing, conversational Indian female narration. Speak naturally at normal pace. Preserve all words and pronounce English financial terms clearly.';
  const wav=await requestGemini38({modelName:'gemini-3.8-flash-tts',text,style,languageCode,speaker:'Aoede'},{credential,projectId});
  const source=path.join(dir,languageCode+'.wav'),out=path.join(dir,languageCode+'-1.20x.mp3');fs.writeFileSync(source,wav,{flag:'wx'});
  execFileSync('ffmpeg',['-v','error','-nostdin','-n','-i',source,'-af','atempo=1.2','-codec:a','libmp3lame','-b:a','160k',out],{stdio:'inherit'});
  const duration=file=>Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',file],{encoding:'utf8'}).trim());
  const original=duration(source),final=duration(out);if(!Number.isFinite(original)||!Number.isFinite(final)||original<=0||final<=0||Math.abs(final-original/1.2)>.2)throw Error('Unexpected timing in '+languageCode);
  console.log(JSON.stringify({languageCode,speaker:'Aoede',model:'gemini-3.8-flash-tts',finalSpeed:1.2,originalDuration:original,finalDuration:final,mp3:out}));
 }
 console.log('Listen to both MP3s for pronunciation, code switching, warmth, and fidelity before switching production defaults.');
}
main().catch(error=>{console.error(error.message);process.exitCode=1;});
