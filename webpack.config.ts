import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Configuration as WebpackConfig } from "webpack";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const shared: WebpackConfig = {
  mode: "none",
  devtool: "source-map",
  externals: {
    vscode: "commonjs vscode",
  },
  resolve: {
    mainFields: ["module", "main"],
    extensionAlias: {
      ".js": [".ts", ".js", ".mts", ".mjs"],
    },
    extensions: [".ts", ".js", ".mts", ".mjs"],
  },
  output: {
    filename: "extension.js",
    path: path.join(__dirname, "dist"),
    libraryTarget: "commonjs2",
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: [
          {
            loader: "ts-loader",
            options: {
              configFile: "tsconfig.json",
              transpileOnly: true,
            },
          },
        ],
      },
    ],
  },
};

/** @type {import('npm:webpack').Configuration[]} */
export default [
  {
    name: "web",
    target: "webworker",
    entry: "./src/web/extension.ts",
    output: {
      filename: "extension.js",
      path: path.join(__dirname, "dist/web"),
      libraryTarget: "commonjs",
    },
    ...shared,
    resolve: {
      ...shared.resolve,
      mainFields: ["browser", ...shared.resolve?.mainFields ?? []],
    },
  },
  {
    name: "node",
    target: "node",
    entry: "./src/extension.ts",
    ...shared,
    output: {
      filename: "extension.cjs",
      path: path.join(__dirname, "dist"),
      libraryTarget: "commonjs2",
    },
  },
];
