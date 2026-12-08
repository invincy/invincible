param(
  [string]$Project = 'life-by-adichimp',
  [string]$Region = 'asia-south1',
  [string]$Bucket = ''
)
$ErrorActionPreference = 'Stop'
function Run-Gcloud { & gcloud @args; if ($LASTEXITCODE -ne 0) { throw "gcloud failed: $($args[0..1] -join ' ')" } }
if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) { throw 'Install Google Cloud CLI, then run gcloud auth login.' }
if (-not (Get-Command npx -ErrorAction SilentlyContinue)) { throw 'Install a supported Node.js version first.' }
& gcloud projects describe $Project --format='value(projectId)' | Out-Null
if ($LASTEXITCODE -ne 0) { throw 'This shell cannot access the project. Authorize Cloud Shell or run gcloud auth login, then retry.' }
$Repo = Split-Path $PSScriptRoot -Parent
$Worker = "creator-render-worker@$Project.iam.gserviceaccount.com"
$Invoker = "creator-render-invoker@$Project.iam.gserviceaccount.com"
$Media = "creator-media@$Project.iam.gserviceaccount.com"
$Service = 'invincible-creator-render'
$Queue = 'creator-render'
$QueuePath = "projects/$Project/locations/$Region/queues/$Queue"
if (-not $Bucket) {
  $Bucket = (& gcloud functions describe creatorMedia --gen2 --project=$Project --region=$Region --format='value(serviceConfig.environmentVariables.CREATOR_MEDIA_BUCKET)')
  if ($LASTEXITCODE -ne 0 -or -not $Bucket) { throw 'Pass -Bucket with the existing CREATOR_MEDIA_BUCKET. Do not create a replacement media bucket.' }
}
if ($Project -notmatch '^[a-z][a-z0-9-]{4,61}[a-z0-9]$' -or $Region -notmatch '^[a-z]+-[a-z]+[0-9]$' -or $Bucket -notmatch '^[a-z0-9][a-z0-9._-]+$') { throw 'Invalid project, region or bucket.' }
Write-Host "Deploying private cloud rendering into $Project ($Region). Compute, build and storage charges can apply."
Run-Gcloud services enable run.googleapis.com cloudtasks.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project=$Project --quiet
foreach ($Name in @('creator-render-worker', 'creator-render-invoker')) {
  & gcloud iam service-accounts describe "$Name@$Project.iam.gserviceaccount.com" --project=$Project 2>$null | Out-Null
  if ($LASTEXITCODE -ne 0) { Run-Gcloud iam service-accounts create $Name --project=$Project --quiet | Out-Null }
}
Run-Gcloud projects add-iam-policy-binding $Project --member="serviceAccount:$Worker" --role=roles/datastore.user --quiet | Out-Null
Run-Gcloud storage buckets add-iam-policy-binding "gs://$Bucket" --member="serviceAccount:$Worker" --role=roles/storage.objectAdmin --quiet | Out-Null
Run-Gcloud projects add-iam-policy-binding $Project --member="serviceAccount:$Media" --role=roles/cloudtasks.enqueuer --quiet | Out-Null
Run-Gcloud iam service-accounts add-iam-policy-binding $Invoker --member="serviceAccount:$Media" --role=roles/iam.serviceAccountUser --project=$Project --quiet | Out-Null
& gcloud artifacts repositories describe creator-render --location=$Region --project=$Project 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { Run-Gcloud artifacts repositories create creator-render --repository-format=docker --location=$Region --project=$Project --quiet | Out-Null }
$Image = "$Region-docker.pkg.dev/$Project/creator-render/worker:$(Get-Date -Format 'yyyyMMddHHmmss')"
$Stage = Join-Path ([IO.Path]::GetTempPath()) ('invincible-render-build-' + [guid]::NewGuid())
New-Item -ItemType Directory $Stage | Out-Null
try {
  Copy-Item (Join-Path $Repo 'creator') $Stage -Recurse
  Copy-Item (Join-Path $Repo 'shared') $Stage -Recurse
  New-Item -ItemType Directory (Join-Path $Stage 'cloud-render') | Out-Null
  Get-ChildItem (Join-Path $Repo 'cloud-render') -File | ForEach-Object { Copy-Item $_.FullName (Join-Path $Stage 'cloud-render') }
  Run-Gcloud builds submit $Stage --config=(Join-Path $Repo 'cloud-render/cloudbuild.yaml') --substitutions="_IMAGE=$Image" --project=$Project --quiet
} finally { Remove-Item $Stage -Recurse -Force }
Run-Gcloud run deploy $Service --image=$Image --project=$Project --region=$Region --service-account=$Worker --no-allow-unauthenticated --concurrency=1 --cpu=2 --memory=4Gi --timeout=1800 --min=0 --max=1 --max-instances=1 --set-env-vars="CREATOR_MEDIA_BUCKET=$Bucket,GOOGLE_CLOUD_PROJECT=$Project" --quiet
$Url = (Run-Gcloud run services describe $Service --project=$Project --region=$Region --format='value(status.url)').Trim()
Run-Gcloud run services add-iam-policy-binding $Service --region=$Region --project=$Project --member="serviceAccount:$Invoker" --role=roles/run.invoker --quiet | Out-Null
& gcloud tasks queues describe $Queue --location=$Region --project=$Project 2>$null | Out-Null
if ($LASTEXITCODE -ne 0) { Run-Gcloud tasks queues create $Queue --location=$Region --project=$Project --max-concurrent-dispatches=1 --max-dispatches-per-second=1 --max-attempts=3 --quiet | Out-Null }
else { Run-Gcloud tasks queues update $Queue --location=$Region --project=$Project --max-concurrent-dispatches=1 --max-dispatches-per-second=1 --max-attempts=3 --quiet | Out-Null }
$Number = (Run-Gcloud projects describe $Project --format='value(projectNumber)').Trim()
Run-Gcloud iam service-accounts add-iam-policy-binding $Invoker --member="serviceAccount:service-$Number@gcp-sa-cloudtasks.iam.gserviceaccount.com" --role=roles/iam.serviceAccountTokenCreator --project=$Project --quiet | Out-Null
# Merge only these parameters into the existing ignored Functions environment file.
$EnvFile = Join-Path $Repo "functions-media/.env.$Project"
$Lines = if (Test-Path $EnvFile) { @(Get-Content $EnvFile) } else { @() }
$Values = @{ CREATOR_RENDER_WORKER_URL=$Url; CREATOR_RENDER_QUEUE=$QueuePath; CREATOR_RENDER_INVOKER=$Invoker; CREATOR_MEDIA_BUCKET=$Bucket }
foreach ($Key in $Values.Keys) { $Lines = @($Lines | Where-Object { $_ -notmatch "^$Key=" }); $Lines += "$Key=$($Values[$Key])" }
[IO.File]::WriteAllLines($EnvFile, $Lines, (New-Object Text.UTF8Encoding($false)))
Push-Location $Repo
try {
  & npm ci --prefix functions-media --ignore-scripts --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'Media Functions dependencies could not be installed.' }
  & npx --yes firebase-tools deploy --only functions:creator-media:creatorRender --project $Project
  if ($LASTEXITCODE -ne 0) { throw 'The worker is deployed but creatorRender activation failed. Retry only the Functions deployment.' }
}
finally { Pop-Location }
Write-Host 'Backend deployment finished. Return to the chat for the frontend release and signed-in acceptance checks.'
Write-Host 'Complete the signed-in phone acceptance checks in docs/creator-cloud-render.md before calling the release verified.'
