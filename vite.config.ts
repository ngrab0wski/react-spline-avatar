import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

const REGISTRY_FILE = "r/avatar.json"
const SOURCE_DIR = "src/avatar"
const TARGET_DIR = "@components/spline-avatar"

// Static shadcn registry item generated from src/avatar (every .ts/.tsx file).
// Served at `${base}r/avatar.json` in dev and emitted to dist/r/avatar.json.
function avatarRegistry(): Plugin {
  const root = import.meta.dirname

  const build = () => {
    const names = readdirSync(resolve(root, SOURCE_DIR), {
      recursive: true,
      encoding: "utf8",
    })
      .filter((name) => /\.tsx?$/.test(name))
      .map((name) => name.replaceAll("\\", "/"))
      .sort()
    if (!names.length) throw new Error(`No TS/TSX files in ${SOURCE_DIR}`)

    const read = (path: string) => readFileSync(resolve(root, path), "utf8")

    return {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: "avatar",
      type: "registry:component",
      title: "Spline Avatar",
      description:
        "Animated three.js avatar with expressions, personalities and atmosphere.",
      dependencies: [
        "@react-three/drei",
        "@react-three/fiber",
        "@react-three/postprocessing",
        "postprocessing",
        "three",
      ],
      devDependencies: ["@types/three"],
      files: [
        ...names.map((name) => ({
          path: `${SOURCE_DIR}/${name}`,
          type: "registry:component",
          target: `${TARGET_DIR}/${name}`,
          content: read(`${SOURCE_DIR}/${name}`),
        })),
        {
          path: "LICENSE",
          type: "registry:file",
          target: `${TARGET_DIR}/LICENSE`,
          content: read("LICENSE"),
        },
      ],
    }
  }

  const json = () => JSON.stringify(build(), null, 2) + "\n"

  return {
    name: "avatar-registry",
    configureServer(server) {
      const endpoint = server.config.base + REGISTRY_FILE
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] !== endpoint) return next()
        res.setHeader("Content-Type", "application/json; charset=utf-8")
        res.end(json())
      })
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: REGISTRY_FILE,
        source: json(),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), avatarRegistry()],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
})
