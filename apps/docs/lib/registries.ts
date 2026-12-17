import "server-only"

type RegistryFile = { path: string; type: string }
export type RegistryItem = {
  name: string
  type: string
  title: string
  description: string
  dependencies?: string[]
  registryDependencies?: string[]
  files: RegistryFile[]
}
type RegistryManifest = { name: string; homepage?: string; items: RegistryItem[] }

export type Registry = RegistryManifest & { displayName: string; namespace: string; path: string }

// Registry manifests and source files are inlined at build time, so the Worker
// never needs filesystem access to packages/.
const manifests = import.meta.glob<RegistryManifest>("../../../packages/*/registry.json", {
  eager: true,
  import: "default",
})
const sources = import.meta.glob("../../../packages/*/registry/**/*.{ts,tsx}", {
  query: "?raw",
  import: "default",
  eager: true,
})

function relativeKey(file: string) {
  return file.slice(file.indexOf("/packages/") + 1)
}

const manifestEntries = Object.entries(manifests).flatMap(([file, manifest]) => {
  const slug = relativeKey(file).split("/")[1]
  return slug ? [[slug, manifest] as const] : []
})
const sourceByPath = new Map(Object.entries(sources).map(([file, source]) => [relativeKey(file), source]))

function displayName(slug: string) {
  return slug.replace(/(^|[-_])(\w)/g, (_, prefix: string, character: string) => `${prefix}${character.toUpperCase()}`)
}

function readManifest(slug: string, manifest: RegistryManifest): Registry {
  return {
    ...manifest,
    displayName: displayName(manifest.name),
    namespace: `@kratos-${manifest.name}`,
    path: `packages/${slug}`,
  }
}

/** The packages' registry manifests are the single source of truth for the UI. */
export function getRegistries(): Registry[] {
  return manifestEntries
    .map(([slug, manifest]) => readManifest(slug, manifest))
    .sort((left, right) => left.displayName.localeCompare(right.displayName))
}

export function getRegistry(slug: string) {
  return getRegistries().find((registry) => registry.name === slug)
}
export function getRegistryItem(registry: Registry, itemName: string) {
  return registry.items.find((item) => item.name === itemName)
}
export function getItemSource(registry: Registry, item: RegistryItem) {
  return item.files.map((file) => {
    const key = `${registry.path}/${file.path}`
    const content = sourceByPath.get(key)
    if (content === undefined) throw new Error(`Missing registry source file: ${key}`)
    return { ...file, content }
  })
}
export function registryItemUrl(registry: Registry, item: RegistryItem) {
  return `/r/${registry.name}/${item.name}.json`
}
