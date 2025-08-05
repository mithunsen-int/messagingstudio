import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"



export default defineConfig( ({ mode }) => {
  // build into different folders depending on the `mode`.
  const outDir = (mode === "staging") ? "./dist/staging/" : "./dist/production/";

  return {
    plugins: [react()],
    build: { outDir },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  }
})
