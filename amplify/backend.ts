import { defineBackend } from "@aws-amplify/backend";
import { Aspects, CfnResource } from "aws-cdk-lib";
import type { CfnFunction } from "aws-cdk-lib/aws-lambda";
import { auth } from "./auth/resource";
import { data } from "./data/resource";
import { askAi } from "./data/ask-ai/resource";

const backend = defineBackend({
  auth,
  data,
  askAi,
});

// This AWS account only allows Lambda functions of up to 512 MB
const MAX_LAMBDA_MB = 512;

Aspects.of(backend.stack).add({
  visit(node) {
    if (
      CfnResource.isCfnResource(node) &&
      node.cfnResourceType === "AWS::Lambda::Function" &&
      ((node as CfnFunction).memorySize ?? 0) > MAX_LAMBDA_MB
    ) {
      node.addPropertyOverride("MemorySize", MAX_LAMBDA_MB);
    }
  },
});