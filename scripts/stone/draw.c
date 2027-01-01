#include <EGL/egl.h>
#include <GLES3/gl3.h>
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#ifdef GRANITE
#define W 3460
#define H 196
#define PROGRAM "granite.frag"
#else
#define W 800
#define H 440
#define PROGRAM "stone.frag"
#endif
char code[200000], grain[4194304];
int shader(int t, const char *s) {
  int x = glCreateShader(t), ok;
  glShaderSource(x, 1, &s, NULL);
  glCompileShader(x);
  glGetShaderiv(x, GL_COMPILE_STATUS, &ok);
  if (!ok) {
    char msg[3000];
    glGetShaderInfoLog(x, 3000, NULL, msg);
    puts(msg);
    exit(3);
  }
  return x;
}
int main(int argc, char **argv) {
  EGLDisplay d = eglGetDisplay(EGL_DEFAULT_DISPLAY);
  assert(eglInitialize(d, 0, 0));
  EGLConfig c;
  EGLint n;
  EGLint a[] = {EGL_RENDERABLE_TYPE,
                EGL_OPENGL_ES3_BIT,
                EGL_SURFACE_TYPE,
                EGL_PBUFFER_BIT,
                EGL_RED_SIZE,
                8,
                EGL_GREEN_SIZE,
                8,
                EGL_BLUE_SIZE,
                8,
                EGL_NONE},
         b[] = {EGL_CONTEXT_CLIENT_VERSION, 3, EGL_NONE},
         r[] = {EGL_WIDTH, W, EGL_HEIGHT, H, EGL_NONE};
  assert(eglChooseConfig(d, a, &c, 1, &n) && n);
  EGLContext ctx = eglCreateContext(d, c, 0, b);
  EGLSurface surf = eglCreatePbufferSurface(d, c, r);
  assert(eglMakeCurrent(d, surf, surf, ctx));
  fread(code, 1, sizeof code, fopen(PROGRAM, "rb"));
  int prog = glCreateProgram();
  glAttachShader(prog, shader(GL_VERTEX_SHADER,
                              "#version 300 es\nvoid "
                              "main(){gl_Position=vec4(float(gl_VertexID==2)*4."
                              "-1.,float(gl_VertexID==1)*4.-1.,0.,1.);}"));
  glAttachShader(prog, shader(GL_FRAGMENT_SHADER, code));
  glLinkProgram(prog);
  GLint ok;
  glGetProgramiv(prog, GL_LINK_STATUS, &ok);
  assert(ok);
  glUseProgram(prog);
  unsigned t;
  glGenTextures(1, &t);
  glBindTexture(GL_TEXTURE_2D_ARRAY, t);
#ifdef GRANITE
  FILE *texture = fopen("granite.bin", "rb");
  assert(texture);
  assert(fread(grain, 1, sizeof grain, texture) == sizeof grain);
  glTexImage3D(GL_TEXTURE_2D_ARRAY, 0, GL_SRGB8_ALPHA8, 1024, 1024, 1, 0,
               GL_RGBA, GL_UNSIGNED_BYTE, grain);
#else
  int layers =
      fread(grain, 1, sizeof grain, fopen("grain.bin", "rb")) / 1048576;
  glTexImage3D(GL_TEXTURE_2D_ARRAY, 0, GL_RGBA8, 512, 512, layers, 0, GL_RGBA,
               GL_UNSIGNED_BYTE, grain);
#endif
  glGenerateMipmap(GL_TEXTURE_2D_ARRAY);
  glTexParameteri(GL_TEXTURE_2D_ARRAY, GL_TEXTURE_MIN_FILTER,
                  GL_LINEAR_MIPMAP_LINEAR);
  for (int mode = 0; mode <= 5; mode++)
    for (int s = 0; s <= 1; s++)
      for (int i = 1; i <= 12; i = i == 1 ? 3 : i * 4) {
#ifdef GRANITE
        if (s || i != (mode < 2 ? 3 : 12))
          continue;
        if (mode == 2) {
          FILE *aggregate = fopen("pebbles.bin", "rb");
          assert(aggregate);
          assert(fread(grain, 1, sizeof grain, aggregate) == sizeof grain);
          fclose(aggregate);
          glTexImage3D(GL_TEXTURE_2D_ARRAY, 0, GL_RGBA8, 1024, 1024, 1, 0,
                       GL_RGBA, GL_UNSIGNED_BYTE, grain);
          glGenerateMipmap(GL_TEXTURE_2D_ARRAY);
        }
#else
        if (mode > 2 || (mode == 2 && (s || i != 3)))
          continue;
#endif
        glUniform1f(glGetUniformLocation(prog, "metres"), i);
        glUniform1f(glGetUniformLocation(prog, "sun"), s);
        glUniform1f(glGetUniformLocation(prog, "mode"), mode);
        glDrawArrays(GL_TRIANGLES, 0, 3);
        assert(!glGetError());
        static unsigned char tmp[H][W][4];
        glReadPixels(0, 0, W, H, GL_RGBA, GL_UNSIGNED_BYTE, tmp);
        char name[100];
        snprintf(name, sizeof name, "%s-%d-%d-%d.ppm", argv[1], mode, s, i);
        FILE *o = fopen(name, "wb");
        fprintf(o, "P6\n%d %d\n255\n", W, H);
        for (int j = H - 1; j >= 0; j--)
          for (int k = 0; k < W; k++)
            fwrite(tmp[j][k], 1, 3, o);
        fclose(o);
      }
}
