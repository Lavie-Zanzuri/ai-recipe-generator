# AI Recipe Generator

A serverless web app that turns a list of ingredients into a recipe. Users sign up with their email, type what they have in the kitchen, and get a title, an ingredient list and numbered steps.

**Live demo:** https://main.d1zxz1adiaxhq7.amplifyapp.com

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Amplify UI |
| Authentication | Amazon Cognito |
| API | AWS AppSync (GraphQL) |
| Backend logic | AWS Lambda (TypeScript) |
| AI | OpenAI Responses API (`gpt-6-luna`) |
| Infrastructure and hosting | AWS Amplify Gen 2, deployed from GitHub |

## Architecture

```mermaid
flowchart LR
    U[User] --> F[React app<br/>Amplify Hosting]
    F -->|Sign up / sign in| C[Amazon Cognito]
    F -->|askBedrock query| A[AWS AppSync]
    A -->|Signed-in users only| L[Lambda: ask-ai]
    S[Amplify secret] -->|API key at runtime| L
    L --> O[OpenAI API]
```

1. The user signs in through Cognito.
2. The frontend sends the ingredients to AppSync, which accepts requests from signed-in users only.
3. AppSync invokes a Lambda function that builds the prompt and calls OpenAI.
4. The recipe is returned to the browser as plain text.

The OpenAI key is stored as an Amplify secret and read only by the Lambda function. It is never sent to the browser or committed to the repository.

## Challenges and solutions

This project started from the AWS tutorial [Build a Serverless Web Application using Generative AI](https://docs.aws.amazon.com/hands-on/latest/build-serverless-web-app-lambda-amplify-bedrock-cognito-gen-ai/build-serverless-web-app-lambda-amplify-bedrock-cognito-gen-ai.html), which uses Amazon Bedrock. Several parts had to change to get it running:

| Problem | Solution |
| --- | --- |
| Bedrock was not available for my AWS account | Replaced the Bedrock data source with a Lambda function that calls OpenAI |
| The account limits Lambda functions to 512 MB, but Amplify creates a helper function with 1536 MB | Added a CDK Aspect in `amplify/backend.ts` that caps Lambda memory at 512 MB |
| `npm ci` failed in the Amplify build because of a lock file mismatch between npm versions | Switched the build to `npm install` in `amplify.yml` |
| The hosted build had no permission to deploy the backend | Created an IAM service role for Amplify backend deployments |

The GraphQL query is still named `askBedrock`, as in the tutorial, although it now calls OpenAI.

## Project structure

```
├── amplify/
│   ├── auth/resource.ts          # Cognito configuration
│   ├── data/
│   │   ├── resource.ts           # GraphQL schema and authorization
│   │   └── ask-ai/
│   │       ├── resource.ts       # Lambda definition and secret
│   │       └── handler.ts        # Prompt and OpenAI call
│   └── backend.ts                # Backend entry point and memory cap
├── src/                          # React frontend
└── amplify.yml                   # Build and deployment steps
```

## Run it locally

You need Node.js, an AWS account with credentials configured locally, and an OpenAI API key with available credit.

```bash
git clone https://github.com/Lavie-Zanzuri/ai-recipe-generator.git
cd ai-recipe-generator
npm install
```

Store the OpenAI key. The command prompts for the value:

```bash
npx ampx sandbox secret set OPENAI_API_KEY
```

Deploy a personal backend and leave it running. This creates `amplify_outputs.json`:

```bash
npx ampx sandbox
```

In a second terminal, start the frontend:

```bash
npm run dev
```

If you use a named AWS profile, add `--profile <name>` to the `ampx` commands. To remove the sandbox resources when you are done, run `npx ampx sandbox delete`.

## Deployment

Every push to `main` triggers a build in Amplify Hosting, which deploys the backend and then the frontend. A new Amplify app needs:

- A secret named `OPENAI_API_KEY`, under **Hosting → Secrets**
- A service role that can deploy Amplify backends, under **App settings → IAM roles**
