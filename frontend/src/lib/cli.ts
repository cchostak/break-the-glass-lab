import { BreakGlassRequest } from "./api";

export function buildCliCommand(request: BreakGlassRequest): string {
  switch (request.cloud_provider) {
    case "aws":
      return `aws sts assume-role --role-arn arn:aws:iam::${request.account_id}:role/${request.requested_role} --role-session-name break-glass-${request.id}`;
    case "gcp":
      return `gcloud auth application-default login --project=${request.project} --impersonate-service-account ${request.requested_role}@${request.project}.iam.gserviceaccount.com`;
    case "azure":
      return `az login --tenant ${request.account_id} && az role assignment create --assignee <your-upn> --role "${request.requested_role}" --scope /subscriptions/${request.account_id}/resourceGroups/${request.project}`;
    default:
      return `echo "Request ${request.id}: assume ${request.requested_role} for ${request.project}"`;
  }
}

export function getProviderConsoleUrl(request: BreakGlassRequest): string {
  switch (request.cloud_provider) {
    case "aws":
      return "https://console.aws.amazon.com/";
    case "gcp":
      return "https://console.cloud.google.com/";
    case "azure":
      return "https://portal.azure.com/";
    default:
      return "https://example.com";
  }
}

