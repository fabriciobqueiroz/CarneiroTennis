#!/usr/bin/env bash
# Configura a publicação automática do GitHub (CarneiroTennis) no Firebase Hosting, sem chave guardada:
# conta de serviço só com permissão de publicar o site + "Workload Identity Federation" limitada a este repositório.
# Rodar uma vez no Cloud Shell do projeto carneiro-tennis. Pode rodar de novo sem problema.
set -u
P=carneiro-tennis
REPO=fabriciobqueiroz/CarneiroTennis
N=$(gcloud projects describe "$P" --format='value(projectNumber)')
SA=github-hosting@$P.iam.gserviceaccount.com
echo "Projeto $P ($N)"
gcloud services enable iamcredentials.googleapis.com sts.googleapis.com iam.googleapis.com firebasehosting.googleapis.com --project "$P"
gcloud iam service-accounts describe "$SA" --project "$P" >/dev/null 2>&1 || { gcloud iam service-accounts create github-hosting --display-name="GitHub publica o site" --project "$P"; sleep 8; }
for R in roles/firebasehosting.admin roles/serviceusage.serviceUsageConsumer; do
  gcloud projects add-iam-policy-binding "$P" --member="serviceAccount:$SA" --role="$R" --condition=None -q >/dev/null && echo "papel $R ok"
done
gcloud iam workload-identity-pools describe github --location=global --project "$P" >/dev/null 2>&1 || gcloud iam workload-identity-pools create github --location=global --display-name=GitHub --project "$P"
gcloud iam workload-identity-pools providers describe carneirotennis --location=global --workload-identity-pool=github --project "$P" >/dev/null 2>&1 || \
  gcloud iam workload-identity-pools providers create-oidc carneirotennis --location=global --workload-identity-pool=github \
    --display-name=CarneiroTennis --issuer-uri=https://token.actions.githubusercontent.com \
    --attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository \
    --attribute-condition="assertion.repository=='$REPO'" --project "$P"
gcloud iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository/$REPO" --project "$P" -q >/dev/null && echo "ligação com o GitHub ok"
echo "PRONTO provider=projects/$N/locations/global/workloadIdentityPools/github/providers/carneirotennis sa=$SA"
