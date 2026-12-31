/**
 * Make sand/lib/three-lite.bundle.js: the parts of three.js the sand uses, and nothing else.
 *
 *   node scripts/three-bundle.mjs
 *
 * It is generated and never edited by hand. scripts/three-bundle.test.mjs builds it again from the
 * exact `three` version in package.json and fails when one byte is different. Run this after
 * changing the list below, `three` or esbuild, and look at the sand before committing the result.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
export const THREE_BUNDLE = join(ROOT, 'sand', 'lib', 'three-lite.bundle.js');

const ENTRY = `
export {
  AddEquation, BoxGeometry, BufferAttribute, BufferGeometry, ClampToEdgeWrapping, Color,
  CustomBlending, CylinderGeometry, DataTexture, DepthFormat, DepthTexture, DoubleSide, Euler,
  FloatType, GLSL3, HalfFloatType, LatheGeometry, LinearFilter, LinearSRGBColorSpace, Matrix4,
  MaxEquation, Mesh, NearestFilter, NoBlending, NoToneMapping, OneFactor, OrthographicCamera,
  PerspectiveCamera, PlaneGeometry, Points, Quaternion, RGBAFormat, RawShaderMaterial, Scene,
  SphereGeometry, TorusGeometry, UnsignedByteType, UnsignedIntType, Vector2, Vector3, Vector4,
  WebGLRenderTarget, WebGLRenderer,
} from 'three';
export { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
`;

export async function threeBundle() {
  const { outputFiles } = await build({
    stdin: { contents: ENTRY, resolveDir: ROOT, loader: 'js' },
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
  });
  return outputFiles[0].text;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = await threeBundle();
  writeFileSync(THREE_BUNDLE, text);
  console.log(`three: ${text.length} bytes`);
}
