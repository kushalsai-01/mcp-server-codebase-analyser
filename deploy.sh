#!/usr/bin/env bash
set -euo pipefail

# Usage:
# PROJECT_ID=my-gcp-project REGION=us-central1 SERVICE=nexus-core ./deploy.sh

: "${PROJECT_ID:?PROJECT_ID is required}"
: "${REGION:?REGION is required}"
: "${SERVICE:=nexus-core}"

IMAGE="gcr.io/${PROJECT_ID}/${SERVICE}:$(date +%Y%m%d-%H%M%S)"

echo "Building image: ${IMAGE}"
docker build -t "${IMAGE}" .

echo "Pushing image to GCR"
docker push "${IMAGE}"

echo "Deploying to Cloud Run"
gcloud run deploy "${SERVICE}" \
  --image "${IMAGE}" \
  --platform managed \
  --region "${REGION}" \
  --allow-unauthenticated \
  --set-env-vars "TRANSPORT=sse,PORT=8080,LOG_LEVEL=info"

echo "Deployment complete"
