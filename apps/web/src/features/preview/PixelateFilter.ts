"use client";

import { defaultFilterVert, Filter, GlProgram, UniformGroup } from "pixi.js";

/**
 * A pixelate (mosaic) filter.
 *
 * Snaps texture coordinates to a coarse grid so each block shows one flat
 * colour sampled at its centre. `size` is normalised 0..1 like the other
 * effect params: 0 leaves the picture untouched and 1 makes blocks 8% of
 * the frame width. `aspect` (frame width / height) keeps blocks square in
 * normalised texture space, where the same pixel size is a larger fraction
 * of the height than of the width.
 */
const fragment = /* glsl */ `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uSize;
uniform float uAspect;

void main() {
    float block = uSize * 0.08;
    vec2 coord = vTextureCoord;
    if (block > 0.0001) {
        vec2 grid = vec2(block, block * uAspect);
        coord = (floor(coord / grid) + 0.5) * grid;
    }
    finalColor = texture(uTexture, coord);
}
`;

export class PixelateFilter extends Filter {
  constructor() {
    super({
      glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment, name: "pixelate" }),
      resources: {
        pixelateUniforms: new UniformGroup({
          uSize: { value: 0.3, type: "f32" },
          uAspect: { value: 16 / 9, type: "f32" },
        }),
      },
    });
  }

  private get uniforms() {
    return (this.resources.pixelateUniforms as UniformGroup).uniforms as {
      uSize: number;
      uAspect: number;
    };
  }

  set size(value: number) {
    this.uniforms.uSize = value;
  }

  set aspect(value: number) {
    this.uniforms.uAspect = value;
  }
}
