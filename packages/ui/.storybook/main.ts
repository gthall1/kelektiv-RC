// This file has been automatically migrated to valid ESM format by Storybook.
import type { StorybookConfig } from "@storybook/react-vite"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
// const __dirname = dirname(__filename);

const dirname =
  typeof __dirname !== "undefined" ? __dirname : path.dirname(fileURLToPath(import.meta.url))

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@chromatic-com/storybook",
    "@storybook/addon-docs",
    "@storybook/addon-vitest",
    "@storybook/addon-styling-webpack",
    "@storybook/addon-a11y"
  ],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  staticDirs: ["../public"],
  viteFinal: async (config) => {
    // Set unique cache directory to prevent duplicate module issues
    config.cacheDir = path.join(dirname, "../node_modules/.vite-storybook-cache")

    if (config.resolve) {
      config.resolve.alias = {
        ...config.resolve.alias,
        "@": path.resolve(dirname, "../src"),
      }
    }

    // Force Vite to reload dependencies and clear module cache
    config.server = {
      ...config.server,
      fs: {
        strict: false,
      },
    }

    // Optimize dependencies to prevent test failures due to Vite reloading
    config.optimizeDeps = {
      ...config.optimizeDeps,
      force: true, // Force re-optimization on every start
      include: [
        ...((config.optimizeDeps?.include as string[]) || []),
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react-dom/client",
        "@radix-ui/react-slot",
        "class-variance-authority",
        "clsx",
        "tailwind-merge",
      ],
    }

    // Prevent HMR duplicate injections that cause identifier conflicts
    if (config.plugins) {
      config.plugins = config.plugins.filter((plugin) => {
        // Remove duplicate React refresh plugins that can cause identifier conflicts
        if (plugin && typeof plugin === "object" && "name" in plugin) {
          return plugin.name !== "@vitejs/plugin-react-refresh"
        }
        return true
      })
    }

    return config
  },
  typescript: {
    check: false,
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      shouldExtractLiteralValuesFromEnum: true,
      propFilter: (prop) => (prop.parent ? !/node_modules/.test(prop.parent.fileName) : true),
    },
  },
}
export default config
