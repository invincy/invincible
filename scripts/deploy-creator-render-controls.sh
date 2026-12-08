#!/usr/bin/env bash
# Activate only the existing Invincible MCP render controls after the private renderer.
set -euo pipefail
project_id="${1:-life-by-adichimp}"
region="${2:-asia-south1}"
repo_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
[[ "$project_id" =~ ^[a-z][a-z0-9-]{4,61}[a-z0-9]$ && "$region" =~ ^[a-z]+-[a-z]+[0-9]$ ]] || { echo 'Invalid project or region.' >&2; exit 1; }
for tool in gcloud node npm python3; do command -v "$tool" >/dev/null || { echo "Missing: $tool" >&2; exit 1; }; done
node "$repo_dir/scripts/sync-cloud-render-service.mjs" --check
# Read only the four renderer parameters, not credentials or unrelated environment values.
render_json="$(gcloud functions describe creatorRender --gen2 --project="$project_id" --region="$region" --format=json)"
settings="$(printf '%s' "$render_json" | python3 -c 'import json,sys; e=json.load(sys.stdin).get("serviceConfig",{}).get("environmentVariables",{}); keys=["CREATOR_RENDER_WORKER_URL","CREATOR_RENDER_QUEUE","CREATOR_RENDER_INVOKER","CREATOR_MEDIA_BUCKET"]; values=[e.get(k,"") for k in keys]; all(values) or sys.exit("Activate the private creatorRender worker first."); print("\n".join(values))')"
mapfile -t values <<< "$settings"
worker_url="${values[0]}"; queue_path="${values[1]}"; invoker_sa="${values[2]}"; media_bucket="${values[3]}"
mcp_json="$(gcloud functions describe creatorPluginMcp --gen2 --project="$project_id" --region="$region" --format=json)"
mcp_sa="$(printf '%s' "$mcp_json" | python3 -c 'import json,sys; print(json.load(sys.stdin).get("serviceConfig",{}).get("serviceAccountEmail",""))')"
[[ "$worker_url" == https://* && "$queue_path" == "projects/$project_id/locations/$region/queues/"* && "$invoker_sa" == *"@$project_id.iam.gserviceaccount.com" && "$media_bucket" =~ ^[a-z0-9][a-z0-9._-]+$ && "$mcp_sa" == *@*.gserviceaccount.com ]] || { echo 'Invalid deployed render configuration or MCP service account.' >&2; exit 1; }
gcloud projects add-iam-policy-binding "$project_id" --member="serviceAccount:$mcp_sa" --role=roles/cloudtasks.enqueuer --quiet >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$invoker_sa" --member="serviceAccount:$mcp_sa" --role=roles/iam.serviceAccountUser --project="$project_id" --quiet >/dev/null
gcloud storage buckets add-iam-policy-binding "gs://$media_bucket" --member="serviceAccount:$mcp_sa" --role=roles/storage.objectViewer --quiet >/dev/null
gcloud iam service-accounts add-iam-policy-binding "$mcp_sa" --member="serviceAccount:$mcp_sa" --role=roles/iam.serviceAccountTokenCreator --project="$project_id" --quiet >/dev/null
# Preserve deployed application settings as well as any existing local dotenv lines.
printf '%s' "$mcp_json" | python3 -c '
import json,os,pathlib,sys
file=pathlib.Path(sys.argv[1])
source=json.load(sys.stdin).get("serviceConfig",{}).get("environmentVariables",{})
managed={"FIREBASE_CONFIG","GCLOUD_PROJECT","GCP_PROJECT","GOOGLE_CLOUD_PROJECT","FUNCTION_TARGET","FUNCTION_SIGNATURE_TYPE","FUNCTION_REGION","EVENTARC_CLOUD_EVENT_SOURCE","LOG_EXECUTION_ID","K_SERVICE","K_REVISION","K_CONFIGURATION","PORT"}
values=dict(zip(["CREATOR_RENDER_WORKER_URL","CREATOR_RENDER_QUEUE","CREATOR_RENDER_INVOKER","CREATOR_MEDIA_BUCKET"],sys.argv[2:]))
lines=file.read_text().splitlines() if file.exists() else []
existing={line.partition("=")[0] for line in lines}
lines=[line for line in lines if line.partition("=")[0] not in values]
lines += [key+"="+json.dumps(value) for key,value in source.items() if key not in managed and not key.startswith("X_GOOGLE_") and key not in existing and key not in values]
file.write_text("\n".join(lines+[key+"="+json.dumps(value) for key,value in values.items()])+"\n")
os.chmod(file,0o600)
' "$repo_dir/functions/.env.$project_id" "$worker_url" "$queue_path" "$invoker_sa" "$media_bucket"
cd "$repo_dir"
npm ci --prefix functions --ignore-scripts --no-audit --no-fund
if command -v firebase >/dev/null; then firebase deploy --only functions:default:creatorPluginMcp --project "$project_id"
else npx --yes firebase-tools deploy --only functions:default:creatorPluginMcp --project "$project_id"; fi
echo 'MCP render controls deployed. Refresh tool discovery and verify an owned short render before claiming cloud acceptance.'
