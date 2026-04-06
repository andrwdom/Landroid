import React from 'react';
import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface AuroraBackgroundProps {
    colorStops?: [string, string, string];
    amplitude?: number;
    blend?: number;
    speed?: number;
}

/**
 * Renders the Aurora GLSL shader in a transparent WebView overlay.
 * Uses raw WebGL2 — no external dependencies needed.
 */
export default function AuroraBackground({
    colorStops = ['#52B788', '#7cff67', '#0d2818'],
    amplitude = 1.0,
    blend = 0.5,
    speed = 1,
}: AuroraBackgroundProps) {
    const hexToGL = (hex: string) => {
        const h = hex.replace('#', '');
        const r = parseInt(h.substring(0, 2), 16) / 255;
        const g = parseInt(h.substring(2, 4), 16) / 255;
        const b = parseInt(h.substring(4, 6), 16) / 255;
        return `${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)}`;
    };

    const html = `
<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<style>
  *{margin:0;padding:0;}
  html,body,canvas{width:100%;height:100%;display:block;background:transparent;}
</style>
</head>
<body>
<canvas id="c"></canvas>
<script>
(function(){
  var canvas=document.getElementById('c');
  var gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true});
  if(!gl)return;

  gl.clearColor(0,0,0,0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);

  var VERT=\`#version 300 es
  in vec2 position;
  void main(){gl_Position=vec4(position,0.0,1.0);}\`;

  var FRAG=\`#version 300 es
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
  }\`;

  function createShader(type,src){
    var s=gl.createShader(type);
    gl.shaderSource(s,src);
    gl.compileShader(s);
    return s;
  }

  var vs=createShader(gl.VERTEX_SHADER,VERT);
  var fs=createShader(gl.FRAGMENT_SHADER,FRAG);
  var prog=gl.createProgram();
  gl.attachShader(prog,vs);
  gl.attachShader(prog,fs);
  gl.linkProgram(prog);
  gl.useProgram(prog);

  var verts=new Float32Array([-1,-1,3,-1,-1,3]);
  var buf=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,verts,gl.STATIC_DRAW);
  var pos=gl.getAttribLocation(prog,'position');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);

  var uTime=gl.getUniformLocation(prog,'uTime');
  var uAmplitude=gl.getUniformLocation(prog,'uAmplitude');
  var uBlend=gl.getUniformLocation(prog,'uBlend');
  var uResolution=gl.getUniformLocation(prog,'uResolution');
  var uColorStops=gl.getUniformLocation(prog,'uColorStops');

  gl.uniform1f(uAmplitude,${amplitude});
  gl.uniform1f(uBlend,${blend});
  gl.uniform3fv(uColorStops,[${hexToGL(colorStops[0])},${hexToGL(colorStops[1])},${hexToGL(colorStops[2])}]);

  function resize(){
    var w=window.innerWidth,h=window.innerHeight;
    canvas.width=w;canvas.height=h;
    gl.viewport(0,0,w,h);
    gl.uniform2f(uResolution,w,h);
  }
  window.addEventListener('resize',resize);
  resize();

  var speed=${speed};
  function loop(t){
    requestAnimationFrame(loop);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uTime,t*0.01*speed*0.1);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;

    return (
        <WebView
            source={{ html }}
            style={styles.webview}
            pointerEvents="none"
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
            javaScriptEnabled={true}
            domStorageEnabled={false}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            originWhitelist={['*']}
            androidLayerType="hardware"
            // Transparent backgrounds
            containerStyle={styles.transparent}
            allowsFullscreenVideo={false}
        />
    );
}

const styles = StyleSheet.create({
    webview: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'transparent',
    },
    transparent: {
        backgroundColor: 'transparent',
    },
});
