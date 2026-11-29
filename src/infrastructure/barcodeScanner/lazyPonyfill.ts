// The only `import()` of the ponyfill: Metro emits it as a lazy web chunk, requested the first time a scanner opens
// on a browser without `BarcodeDetector` (spec 128 FR 3). A separate file so tests can replace it (Jest has no dynamic import).
export async function lazyPonyfill() {
  return import("./ponyfillDetector");
}
