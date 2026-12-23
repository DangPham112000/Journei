import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: "../backend/src/**/*.gql",
  documents: "src/**/*.gql",
  generates: {
    "src/__generated__/graphql.ts": {
      // typescript-operations also emits the input types the operations use, so the "typescript"
      // plugin would declare them twice.
      plugins: ["typescript-operations", "typescript-react-apollo"]
    }
  }
};

export default config;
