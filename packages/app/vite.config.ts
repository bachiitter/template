import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vitejs.dev/config/

export default defineConfig({
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackRouter({
      autoCodeSplitting: true,
      quoteStyle: "double",
      semicolons: true,
      target: "react",
    }),
    react({}),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  server: {
    allowedHosts: true,
    proxy: {
      "/api": {
        target: process.env.VITE_API_URL,
        changeOrigin: true,
        xfwd: true,
      },
      "/auth": {
        target: process.env.VITE_AUTH_URL,
        changeOrigin: true,
        xfwd: true,
      },
    },
  },
  preview: {
    port: 5173,
  },
  resolve: {
    tsconfigPaths: true,
  },
});
