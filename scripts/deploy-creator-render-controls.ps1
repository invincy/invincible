param([string]$Project='life-by-adichimp',[string]$Region='asia-south1')
$ErrorActionPreference='Stop'
function Run-Gcloud { & gcloud @args; if($LASTEXITCODE -ne 0){throw 'Google Cloud command failed.'} }
if($Project -notmatch '^[a-z][a-z0-9-]{4,61}[a-z0-9]$' -or $Region -notmatch '^[a-z]+-[a-z]+[0-9]$'){throw 'Invalid project or region.'}
$Repo=Split-Path $PSScriptRoot -Parent
& node (Join-Path $Repo 'scripts/sync-cloud-render-service.mjs') --check
if($LASTEXITCODE -ne 0){throw 'Render service copies disagree.'}
$Config=(Run-Gcloud functions describe creatorRender --gen2 --project=$Project --region=$Region --format=json) | ConvertFrom-Json
$EnvValues=$Config.serviceConfig.environmentVariables
$Values=@{}
foreach($Key in @('CREATOR_RENDER_WORKER_URL','CREATOR_RENDER_QUEUE','CREATOR_RENDER_INVOKER','CREATOR_MEDIA_BUCKET')){
 $Value=$EnvValues.$Key;if(-not $Value){throw 'Activate the private creatorRender worker first.'};$Values[$Key]=[string]$Value
}
$McpConfig=(Run-Gcloud functions describe creatorPluginMcp --gen2 --project=$Project --region=$Region --format=json) | ConvertFrom-Json
$McpSa=$McpConfig.serviceConfig.serviceAccountEmail
$Invoker=$Values.CREATOR_RENDER_INVOKER
$Bucket=$Values.CREATOR_MEDIA_BUCKET
if($Values.CREATOR_RENDER_WORKER_URL -notlike 'https://*' -or -not $Values.CREATOR_RENDER_QUEUE.StartsWith("projects/$Project/locations/$Region/queues/") -or -not $Invoker.EndsWith("@$Project.iam.gserviceaccount.com") -or $Bucket -notmatch '^[a-z0-9][a-z0-9._-]+$' -or $McpSa -notlike '*@*.gserviceaccount.com'){throw 'Invalid deployed render configuration or MCP service account.'}
Run-Gcloud projects add-iam-policy-binding $Project --member="serviceAccount:$McpSa" --role=roles/cloudtasks.enqueuer --quiet | Out-Null
Run-Gcloud iam service-accounts add-iam-policy-binding $Invoker --member="serviceAccount:$McpSa" --role=roles/iam.serviceAccountUser --project=$Project --quiet | Out-Null
Run-Gcloud storage buckets add-iam-policy-binding "gs://$Bucket" --member="serviceAccount:$McpSa" --role=roles/storage.objectViewer --quiet | Out-Null
Run-Gcloud iam service-accounts add-iam-policy-binding $McpSa --member="serviceAccount:$McpSa" --role=roles/iam.serviceAccountTokenCreator --project=$Project --quiet | Out-Null
$EnvFile=Join-Path $Repo "functions/.env.$Project"
$Lines=if(Test-Path -LiteralPath $EnvFile){@(Get-Content -LiteralPath $EnvFile)}else{@()}
$ExistingKeys=@($Lines | ForEach-Object {$_.Split('=',2)[0]})
$Managed=@('FIREBASE_CONFIG','GCLOUD_PROJECT','GCP_PROJECT','GOOGLE_CLOUD_PROJECT','FUNCTION_TARGET','FUNCTION_SIGNATURE_TYPE','FUNCTION_REGION','EVENTARC_CLOUD_EVENT_SOURCE','LOG_EXECUTION_ID','K_SERVICE','K_REVISION','K_CONFIGURATION','PORT')
$Lines=@($Lines | Where-Object {$_.Split('=',2)[0] -notin $Values.Keys})
foreach($Property in $McpConfig.serviceConfig.environmentVariables.psobject.Properties){
 if($Property.Name -notin $Managed -and $Property.Name -notlike 'X_GOOGLE_*' -and $Property.Name -notin $ExistingKeys -and $Property.Name -notin $Values.Keys){$Lines+=$Property.Name+'='+($Property.Value | ConvertTo-Json -Compress)}
}
foreach($Key in $Values.Keys){$Lines+="$Key=$($Values[$Key])"}
[IO.File]::WriteAllLines($EnvFile,$Lines,(New-Object Text.UTF8Encoding($false)))
Push-Location $Repo
try {
 & npm ci --prefix functions --ignore-scripts --no-audit --no-fund
 if($LASTEXITCODE -ne 0){throw 'Functions dependencies could not be installed.'}
 & npx --yes firebase-tools deploy --only functions:default:creatorPluginMcp --project $Project
 if($LASTEXITCODE -ne 0){throw 'MCP controls deployment failed.'}
}finally{Pop-Location}
Write-Host 'MCP render controls deployed. Refresh tool discovery and verify an owned short render.'
