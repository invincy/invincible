#!/usr/bin/env bash
# Run inside authenticated Google Cloud Shell; no local PC or downloaded key.
set -euo pipefail
project_id="${1:-life-by-adichimp}"
region="${2:-asia-south1}"
media_bucket="${3:-}"
repo_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
for tool in gcloud node npm python3; do
  command -v "$tool" >/dev/null || { echo "Missing required tool: $tool" >&2; exit 1; }
done
if [[ ! "$project_id" =~ ^[a-z][a-z0-9-]{4,61}[a-z0-9]$ || ! "$region" =~ ^[a-z]+-[a-z]+[0-9]$ ]]; then
  echo 'Invalid project or region.' >&2; exit 1
fi
node -e 'const [major,minor]=process.versions.node.split(".").map(Number);if(major<22||(major===22&&minor<19))throw Error("Use Node.js 22.19+ in Cloud Shell.")'
# Cloud Shell can broker credentials without listing a local active account.
# An actual project read checks access and triggers its Authorize prompt if needed.
if ! gcloud projects describe "$project_id" --format='value(projectId)' >/dev/null; then
  echo 'Cloud Shell could not access this project. Approve its Authorize prompt with your project-owner account, then retry.' >&2
  exit 1
fi
if [[ -z "$media_bucket" ]]; then
  media_bucket="$(gcloud functions describe creatorMedia --gen2 --project="$project_id" --region="$region" --format='value(serviceConfig.environmentVariables.CREATOR_MEDIA_BUCKET)')"
fi
[[ "$media_bucket" =~ ^[a-z0-9][a-z0-9._-]+$ ]] || {
  echo 'Pass the existing CREATOR_MEDIA_BUCKET as the third argument; do not create a replacement bucket.' >&2; exit 1;
}
worker_sa="creator-render-worker@$project_id.iam.gserviceaccount.com"
invoker_sa="creator-render-invoker@$project_id.iam.gserviceaccount.com"
media_sa="creator-media@$project_id.iam.gserviceaccount.com"
service_name='invincible-creator-render'
queue_name='creator-render'
queue_path="projects/$project_id/locations/$region/queues/$queue_name"
echo "Deploying private rendering into $project_id ($region). Compute, build and storage charges can apply."
gcloud services enable run.googleapis.com cloudtasks.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com --project="$project_id" --quiet
for account_name in creator-render-worker creator-render-invoker; do
  if ! gcloud iam service-accounts describe "$account_name@$project_id.iam.gserviceaccount.com" --project="$project_id" >/dev/null 2>&1; then
    gcloud iam service-accounts create "$account_name" --project="$project_id" --quiet
  fi
done
gcloud projects add-iam-policy-binding "$project_id" --member="serviceAccount:$worker_sa" --role=roles/datastore.user --quiet >/dev/null
gcloud storage buckets add-iam-policy-binding "gs://$media_bucket" --member="serviceAccount:$worker_sa" --role=roles/storage.objectAdmin --quiet >/dev/null
gcloud projects add-iam-policy-binding "$project_id" --member="serviceAccount:$media_sa" --role=roles/cloudtasks.enqueuer --quiet >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$invoker_sa" --member="serviceAccount:$media_sa" --role=roles/iam.serviceAccountUser --project="$project_id" --quiet >/dev/null
if ! gcloud artifacts repositories describe creator-render --location="$region" --project="$project_id" >/dev/null 2>&1; then
  gcloud artifacts repositories create creator-render --repository-format=docker --location="$region" --project="$project_id" --quiet
fi
image="$region-docker.pkg.dev/$project_id/creator-render/worker:$(date -u +%Y%m%d%H%M%S)"
build_stage="$(mktemp -d -t invincible-render-build.XXXXXXXX)"
trap 'rm -rf -- "$build_stage"' EXIT
cp -R "$repo_dir/creator" "$repo_dir/shared" "$build_stage/"
mkdir "$build_stage/cloud-render"
find "$repo_dir/cloud-render" -maxdepth 1 -type f -exec cp {} "$build_stage/cloud-render/" \;
gcloud builds submit "$build_stage" --config="$repo_dir/cloud-render/cloudbuild.yaml" --substitutions="_IMAGE=$image" --project="$project_id" --quiet
gcloud run deploy "$service_name" --image="$image" --project="$project_id" --region="$region" --service-account="$worker_sa" --no-allow-unauthenticated --concurrency=1 --cpu=2 --memory=4Gi --timeout=1800 --min=0 --max=1 --max-instances=1 --set-env-vars="CREATOR_MEDIA_BUCKET=$media_bucket,GOOGLE_CLOUD_PROJECT=$project_id" --quiet
worker_url="$(gcloud run services describe "$service_name" --project="$project_id" --region="$region" --format='value(status.url)')"
gcloud run services add-iam-policy-binding "$service_name" --region="$region" --project="$project_id" --member="serviceAccount:$invoker_sa" --role=roles/run.invoker --quiet >/dev/null
queue_action='update'
if ! gcloud tasks queues describe "$queue_name" --location="$region" --project="$project_id" >/dev/null 2>&1; then queue_action='create'; fi
gcloud tasks queues "$queue_action" "$queue_name" --location="$region" --project="$project_id" --max-concurrent-dispatches=1 --max-dispatches-per-second=1 --max-attempts=3 --quiet >/dev/null
project_number="$(gcloud projects describe "$project_id" --format='value(projectNumber)')"
gcloud iam service-accounts add-iam-policy-binding "$invoker_sa" --member="serviceAccount:service-$project_number@gcp-sa-cloudtasks.iam.gserviceaccount.com" --role=roles/iam.serviceAccountTokenCreator --project="$project_id" --quiet >/dev/null
python3 - "$repo_dir/functions-media/.env.$project_id" "$worker_url" "$queue_path" "$invoker_sa" "$media_bucket" <<'PY'
import os, pathlib, sys
file = pathlib.Path(sys.argv[1])
values = dict(zip(['CREATOR_RENDER_WORKER_URL', 'CREATOR_RENDER_QUEUE', 'CREATOR_RENDER_INVOKER', 'CREATOR_MEDIA_BUCKET'], sys.argv[2:]))
lines = file.read_text().splitlines() if file.exists() else []
lines = [line for line in lines if line.partition('=')[0] not in values]
file.write_text('\n'.join(lines + [key + '=' + value for key, value in values.items()]) + '\n')
os.chmod(file, 0o600)
PY
cd "$repo_dir"
npm ci --prefix functions-media --ignore-scripts --no-audit --no-fund
if command -v firebase >/dev/null; then
  firebase deploy --only functions:creator-media:creatorRender --project "$project_id"
else
  npx --yes firebase-tools deploy --only functions:creator-media:creatorRender --project "$project_id"
fi
echo 'Backend deployment finished. Return to the chat for the frontend release and signed-in acceptance checks.'
