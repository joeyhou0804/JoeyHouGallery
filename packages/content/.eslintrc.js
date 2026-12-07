module.exports = {
  extends: ["../config/eslint/base.cjs"],
  env: {
    browser: true,
    node: true,
    es2022: true,
  },
  ignorePatterns: ["dist/", "node_modules/"],
};
