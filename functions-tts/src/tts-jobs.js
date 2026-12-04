const {onDocumentCreated}=require('firebase-functions/v2/firestore');
const {getFirestore}=require('firebase-admin/firestore');
const {getStorage}=require('firebase-admin/storage');
const {defineString}=require('firebase-functions/params');
const {assertAccount,generateRecording}=require('./tts-callables');
const {retimeMp3,measureMp3}=require('./tts-service');
const {processVoiceoverJob}=require('./tts-jobs-core');
const recordingBucket=defineString('CREATOR_STORAGE_BUCKET',{default:''});
exports.creatorTtsRecordingJob=onDocumentCreated({document:'_creatorVoiceoverJobs/{uid}/jobs/{jobId}',region:'asia-south1',timeoutSeconds:540,memory:'1GiB',maxInstances:2,concurrency:1,retry:false},event=>processVoiceoverJob({ref:event.data.ref,uid:event.params.uid,jobId:event.params.jobId,db:getFirestore(),bucket:recordingBucket.value()?getStorage().bucket(recordingBucket.value()):null,assertAccount,generateRecording,retimeMp3,measureMp3}));
