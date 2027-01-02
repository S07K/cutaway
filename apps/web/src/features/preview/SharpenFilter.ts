"use client";

import { defaultFilterVert, Filter, GlProgram, UniformGroup } from "pixi.js";

/**
 * A sharpen (unsharp-style convolution) filter.
 *
 * Each pixel is pushed away from the average of its four direct neighbours:
 * `centre * (1 + 4a) - a * (up + down + left + right)`. At amount 0 the
 * kernel is the identity; higher amounts crisp edges at the cost of halos
 * and amplified noise, which is the usual sharpen trade-off. The maths runs
 * on premultiplied colour, matching how Pixi stores it, so alpha edges do
 * not fringe.
 */
const fragment = /* glsl */ `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uAmount;

void main() {
    vec2 texel = 1.0 / vec2(textureSize(uTexture, 0));
    vec4 centre = texture(uTexture, vTextureCoord);
    vec4 neighbours =
        texture(uTexture, vTextureCoord + vec2(texel.x, 0.0)) +
        texture(uTexture, vTextureCoord - vec2(texel.x, 0.0)) +
        texture(uTexture, vTextureCoord + vec2(0.0, texel.y)) +
        texture(uTexture, vTextureCoord - vec2(0.0, texel.y));
    finalColor = centre * (1.0 + 4.0 * uAmount) - neighbours * uAmount;
}
`;

export class SharpenFilter extends Filter {
  constructor() {
    super({
      glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment, name: "sharpen" }),
      resources: {
        sharpenUniforms: new UniformGroup({
          uAmount: { value: 0.5, type: "f32" },
        }),
      },
    });
  }

  private get uniforms() {
    return (this.resources.sharpenUniforms as UniformGroup).uniforms as {
      uAmount: number;
    };
  }

  /** Sharpening strength, normalised 0..1. */
  set amount(value: number) {
    this.uniforms.uAmount = value;
  }
}
