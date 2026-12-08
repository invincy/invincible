const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getStorage}=require('firebase-admin/storage');
const {onCall}=require('firebase-functions/v2/https');
const {defineString}=require('firebase-functions/params');
const {handleMedia}=require('./service');
initializeApp();const bucketName=defineString('CREATOR_MEDIA_BUCKET');
exports.creatorMedia=onCall({region:'asia-south1',timeoutSeconds:120,memory:'512MiB',maxInstances:3,serviceAccount:'creator-media@life-by-adichimp.iam.gserviceaccount.com'},request=>handleMedia(request,{db:getFirestore(),bucket:getStorage().bucket(bucketName.value())}));
const {handleRender}=require('./render-service');
const renderWorker=defineString('CREATOR_RENDER_WORKER_URL',{default:''});
const renderQueue=defineString('CREATOR_RENDER_QUEUE',{default:''});
const renderInvoker=defineString('CREATOR_RENDER_INVOKER',{default:''});
exports.creatorRender=onCall({region:'asia-south1',timeoutSeconds:60,memory:'256MiB',maxInstances:3,serviceAccount:'creator-media@life-by-adichimp.iam.gserviceaccount.com'},request=>{
 const worker=renderWorker.value(),queue=renderQueue.value(),invoker=renderInvoker.value();
 return handleRender(request,{db:getFirestore(),bucket:getStorage().bucket(bucketName.value()),enabled:Boolean(worker&&queue&&invoker),enqueue:async payload=>{
  const {CloudTasksClient}=require('@google-cloud/tasks');
  await new CloudTasksClient().createTask({parent:queue,task:{dispatchDeadline:{seconds:1800},httpRequest:{httpMethod:'POST',url:worker+'/render',headers:{'Content-Type':'application/json'},body:Buffer.from(JSON.stringify(payload)).toString('base64'),oidcToken:{serviceAccountEmail:invoker,audience:worker}}}});
 }});
});
