"use client";

import { defaultFilterVert, Filter, GlProgram, UniformGroup } from "pixi.js";

/**
 * A vignette filter.
 *
 * Darkens the picture toward its edges, the classic finishing touch that
 * pulls the eye to the centre of the frame. `radius` is where the darkening
 * starts, measured from the centre in normalised texture space (0 at the
 * centre, 1 at the middle of an edge); `softness` widens the falloff from
 * there, and `amount` is how dark the corners get at full strength.
 *
 * Pixi stores premultiplied colour, and scaling the premultiplied rgb by the
 * shade factor is exactly the darkening wanted, so alpha is left untouched.
 */
const fragment = /* glsl */ `
in vec2 vTextureCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform float uAmount;
uniform float uRadius;
uniform float uSoftness;

void main() {
    vec4 color = texture(uTexture, vTextureCoord);

    float dist = length(vTextureCoord - 0.5) * 2.0;
    float edge = smoothstep(uRadius, uRadius + uSoftness + 0.0001, dist);
    color.rgb *= 1.0 - uAmount * edge;

    finalColor = color;
}
`;

export class VignetteFilter extends Filter {
  constructor() {
    super({
      glProgram: GlProgram.from({ vertex: defaultFilterVert, fragment, name: "vignette" }),
      resources: {
        vignetteUniforms: new UniformGroup({
          uAmount: { value: 0.5, type: "f32" },
          uRadius: { value: 0.7, type: "f32" },
          uSoftness: { value: 0.5, type: "f32" },
        }),
      },
    });
  }

  private get uniforms() {
    return (this.resources.vignetteUniforms as UniformGroup).uniforms as {
      uAmount: number;
      uRadius: number;
      uSoftness: number;
    };
  }

  set amount(value: number) {
    this.uniforms.uAmount = value;
  }

  set radius(value: number) {
    this.uniforms.uRadius = value;
  }

  set softness(value: number) {
    this.uniforms.uSoftness = value;
  }
}
