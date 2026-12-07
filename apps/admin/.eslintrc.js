module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  plugins: ["@typescript-eslint"],
  extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended", "prettier"],
  rules: {
    "@typescript-eslint/consistent-type-imports": "warn",
  },
  env: {
    browser: true,
    node: true,
    es2022: true,
  },
  ignorePatterns: [".next/", "node_modules/", "next-env.d.ts", "public/"],
};
