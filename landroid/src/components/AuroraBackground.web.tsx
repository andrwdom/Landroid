import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Platform } from 'react-native';

interface AuroraBackgroundProps {
    colorStops?: [string, string, string];
    amplitude?: number;
    blend?: number;
    speed?: number;
}

const FRAG_SOURCE = `#version 300 es
precision highp float;
uniform float uTime;
uniform float uAmplitude;
uniform vec3 uColorStops[3];
uniform vec2 uResolution;
uniform float uBlend;
out vec4 fragColor;

vec3 permute(vec3 x){return mod(((x*34.0)+1.0)*x,289.0);}

float snoise(vec2 v){
  const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
  vec2 i=floor(v+dot(v,C.yy));
  vec2 x0=v-i+dot(i,C.xx);
  vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
  vec4 x12=x0.xyxy+C.xxzz;
  x12.xy-=i1;
  i=mod(i,289.0);
  vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
  vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);
  m=m*m;m=m*m;
  vec3 x2=2.0*fract(p*C.www)-1.0;
  vec3 h=abs(x2)-0.5;
  vec3 ox=floor(x2+0.5);
  vec3 a0=x2-ox;
  m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
  vec3 g;
  g.x=a0.x*x0.x+h.x*x0.y;
  g.yz=a0.yz*x12.xz+h.yz*x12.yw;
  return 130.0*dot(m,g);
}

struct ColorStop{vec3 color;float position;};

void main(){
  vec2 uv=gl_FragCoord.xy/uResolution;
  ColorStop colors[3];
  colors[0]=ColorStop(uColorStops[0],0.0);
  colors[1]=ColorStop(uColorStops[1],0.5);
  colors[2]=ColorStop(uColorStops[2],1.0);

  int index=0;
  for(int i=0;i<2;i++){
    bool isInBetween=colors[i].position<=uv.x;
    index=int(mix(float(index),float(i),float(isInBetween)));
  }
  ColorStop cc=colors[index];
  ColorStop nc=colors[index+1];
  float range=nc.position-cc.position;
  float lerpFactor=(uv.x-cc.position)/range;
  vec3 rampColor=mix(cc.color,nc.color,lerpFactor);

  float height=snoise(vec2(uv.x*2.0+uTime*0.1,uTime*0.25))*0.5*uAmplitude;
  height=exp(height);
  height=(uv.y*2.0-height+0.2);
  float intensity=0.6*height;
  float midPoint=0.20;
  float auroraAlpha=smoothstep(midPoint-uBlend*0.5,midPoint+uBlend*0.5,intensity);
  vec3 auroraColor=intensity*rampColor;
  fragColor=vec4(auroraColor*auroraAlpha,auroraAlpha);
}`;

const VERT_SOURCE = `#version 300 es
in vec2 position;
void main(){gl_Position=vec4(position,0.0,1.0);}`;

function hexToRGB(hex: string): [number, number, number] {
    const h = hex.replace('#', '');
    return [
        parseInt(h.substring(0, 2), 16) / 255,
        parseInt(h.substring(2, 4), 16) / 255,
        parseInt(h.substring(4, 6), 16) / 255,
    ];
}

/**
 * Web implementation: renders the Aurora GLSL shader on a raw <canvas> using WebGL2.
 */
export default function AuroraBackground({
    colorStops = ['#52B788', '#7cff67', '#0d2818'],
    amplitude = 1.0,
    blend = 0.5,
    speed = 1,
}: AuroraBackgroundProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rafRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl = canvas.getContext('webgl2', {
            alpha: true,
            premultipliedAlpha: true,
            antialias: true,
        });
        if (!gl) return;

        gl.clearColor(0, 0, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        // Compile shaders
        const vs = gl.createShader(gl.VERTEX_SHADER)!;
        gl.shaderSource(vs, VERT_SOURCE);
        gl.compileShader(vs);

        const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
        gl.shaderSource(fs, FRAG_SOURCE);
        gl.compileShader(fs);

        const prog = gl.createProgram()!;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        // Full-screen triangle
        const verts = new Float32Array([-1, -1, 3, -1, -1, 3]);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
        const pos = gl.getAttribLocation(prog, 'position');
        gl.enableVertexAttribArray(pos);
        gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

        // Uniforms
        const uTime = gl.getUniformLocation(prog, 'uTime');
        const uAmplitude = gl.getUniformLocation(prog, 'uAmplitude');
        const uBlend = gl.getUniformLocation(prog, 'uBlend');
        const uResolution = gl.getUniformLocation(prog, 'uResolution');
        const uColorStops_loc = gl.getUniformLocation(prog, 'uColorStops');

        gl.uniform1f(uAmplitude, amplitude);
        gl.uniform1f(uBlend, blend);

        const c0 = hexToRGB(colorStops[0]);
        const c1 = hexToRGB(colorStops[1]);
        const c2 = hexToRGB(colorStops[2]);
        gl.uniform3fv(uColorStops_loc, [...c0, ...c1, ...c2]);

        function resize() {
            if (!canvas || !gl) return;
            const w = canvas.clientWidth;
            const h = canvas.clientHeight;
            canvas.width = w;
            canvas.height = h;
            gl.viewport(0, 0, w, h);
            gl.uniform2f(uResolution, w, h);
        }
        window.addEventListener('resize', resize);
        resize();

        function loop(t: number) {
            rafRef.current = requestAnimationFrame(loop);
            gl!.clear(gl!.COLOR_BUFFER_BIT);
            gl!.uniform1f(uTime, t * 0.01 * speed * 0.1);
            gl!.drawArrays(gl!.TRIANGLES, 0, 3);
        }
        rafRef.current = requestAnimationFrame(loop);

        return () => {
            cancelAnimationFrame(rafRef.current);
            window.removeEventListener('resize', resize);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
    }, [amplitude, blend, speed, colorStops]);

    // On web, render a native <canvas> element directly
    return (
        <View style={styles.container} pointerEvents="none">
            <canvas
                ref={canvasRef as any}
                style={{
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    backgroundColor: 'transparent',
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'transparent',
    },
});
