#!/bin/bash
# One-off Google Cloud setup for Paddock Whispers GP: lets the GitHub repo read Search Console (keyless, via Workload Identity Federation). Safe to re-run.
P=paddock-whispers-gp; R=Dom549/paddockwhispers-website
gcloud config set project $P -q
N=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud services enable searchconsole.googleapis.com iamcredentials.googleapis.com sts.googleapis.com
gcloud iam service-accounts describe pw-search-reader@$P.iam.gserviceaccount.com >/dev/null 2>&1 || gcloud iam service-accounts create pw-search-reader --display-name="PW Search Console reader"
gcloud iam workload-identity-pools describe github --location=global >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global --display-name=GitHub
gcloud iam workload-identity-pools providers describe paddockwhispers --location=global --workload-identity-pool=github >/dev/null 2>&1 || gcloud iam workload-identity-pools providers create-oidc paddockwhispers --location=global --workload-identity-pool=github --issuer-uri=https://token.actions.githubusercontent.com --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository --attribute-condition="assertion.repository=='$R'"
gcloud iam service-accounts add-iam-policy-binding pw-search-reader@$P.iam.gserviceaccount.com --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$R" --format=none
echo; echo "ALL DONE"; echo "PROVIDER=projects/$N/locations/global/workloadIdentityPools/github/providers/paddockwhispers"; echo "SA=pw-search-reader@$P.iam.gserviceaccount.com"
