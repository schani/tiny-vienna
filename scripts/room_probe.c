// Offscreen GLES 3 runner for check_rooms.mjs. Shader on stdin, RGBA8 on stdout.
#include <EGL/egl.h>
#include <GLES3/gl3.h>
#include <stdio.h>
#include <stdlib.h>
#include <assert.h>

static void attach(GLuint program, GLenum type, const char *source) {
    GLuint shader = glCreateShader(type);
    glShaderSource(shader, 1, &source, NULL);
    glCompileShader(shader);
    GLint ok;
    glGetShaderiv(shader, GL_COMPILE_STATUS, &ok);
    if (!ok) {
        char log[8192];
        glGetShaderInfoLog(shader, sizeof log, NULL, log);
        fprintf(stderr, "%s\n", log);
        exit(1);
    }
    glAttachShader(program, shader);
}

int main(int argc, char **argv) {
    assert(argc == 3 || argc == 4);
    int w = atoi(argv[1]), h = atoi(argv[2]);
    EGLDisplay d = eglGetDisplay(EGL_DEFAULT_DISPLAY);
    assert(eglInitialize(d, NULL, NULL));
    EGLConfig config;
    EGLint count, attrs[] = { EGL_SURFACE_TYPE, EGL_PBUFFER_BIT, EGL_RENDERABLE_TYPE, EGL_OPENGL_ES3_BIT,
        EGL_RED_SIZE, 8, EGL_GREEN_SIZE, 8, EGL_BLUE_SIZE, 8, EGL_ALPHA_SIZE, 8, EGL_NONE };
    assert(eglChooseConfig(d, attrs, &config, 1, &count) && count);
    EGLint size[] = { EGL_WIDTH, w, EGL_HEIGHT, h, EGL_NONE };
    EGLSurface s = eglCreatePbufferSurface(d, config, size);
    EGLint version[] = { EGL_CONTEXT_CLIENT_VERSION, 3, EGL_NONE };
    EGLContext ctx = eglCreateContext(d, config, EGL_NO_CONTEXT, version);
    assert(eglMakeCurrent(d, s, s, ctx));
    GLuint p = glCreateProgram();
    attach(p, GL_VERTEX_SHADER, "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}");
    static char frag[262144];
    size_t n = fread(frag, 1, sizeof frag, stdin);
    assert(n && n < sizeof frag);
    attach(p, GL_FRAGMENT_SHADER, frag);
    glLinkProgram(p);
    GLint ok;
    glGetProgramiv(p, GL_LINK_STATUS, &ok);
    if (!ok) {
        char log[8192];
        glGetProgramInfoLog(p, sizeof log, NULL, log);
        fprintf(stderr, "%s\n", log);
        return 1;
    }
    glUseProgram(p);
    if (argc == 4) {
        // check_shop_switch.py: five capture layers, one light state.
        FILE *f = fopen(argv[3], "rb");
        assert(f);
        GLuint tex[2];
        glGenTextures(2, tex);
        unsigned char *buf = malloc(1920*1200*3);
        for (int i = 0; i < 2; ++i) {
            GLenum target = GL_TEXTURE_2D_ARRAY;
            glActiveTexture(GL_TEXTURE0+i);
            glBindTexture(target, tex[i]);
            glTexStorage3D(target, 1, i ? GL_RGB8 : GL_R8, 1920, i ? 1200 : 1296, i ? 10 : 5);
            glTexParameteri(target, GL_TEXTURE_MIN_FILTER, GL_LINEAR);
            glTexParameteri(target, GL_TEXTURE_MAG_FILTER, GL_LINEAR);
            glTexParameteri(target, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE);
            glTexParameteri(target, GL_TEXTURE_WRAP_T, GL_CLAMP_TO_EDGE);
            for (int k = 0; k < 5; ++k) {
                size_t bytes = 1920*(i ? 1200*3 : 1296);
                assert(fread(buf, 1, bytes, f) == bytes);
                glTexSubImage3D(target, 0, 0, 0, i ? 2*k : k, 1920, i ? 1200 : 1296,
                                1, i ? GL_RGB : GL_RED, GL_UNSIGNED_BYTE, buf);
            }
            glUniform1i(glGetUniformLocation(p, i ? "iLight" : "iDepth"), i);
        }
        free(buf);
        float values[12], cards[288];
        assert(fread(values, sizeof(float), 12, f) == 12);
        assert(fread(cards, sizeof(float), 288, f) == 288);
        glUniform4fv(glGetUniformLocation(p, "iCards"), 72, cards);
        glUniform4fv(glGetUniformLocation(p, "iSize"), 1, values);
        glUniform4fv(glGetUniformLocation(p, "iBounds"), 1, values+4);
        glUniform4fv(glGetUniformLocation(p, "iRoom"), 1, values+8);
        glUniform1f(glGetUniformLocation(p, "iDetail"), 1);
        glUniform1f(glGetUniformLocation(p, "iPrint"), values[9]);
        glUniform4f(glGetUniformLocation(p, "iNear"), 1, 1, 1, 0);
        fclose(f);
    }
    glDisable(GL_DITHER);
    glDrawArrays(GL_TRIANGLES, 0, 3);
    void *data = malloc(w*h*4);
    glReadPixels(0, 0, w, h, GL_RGBA, GL_UNSIGNED_BYTE, data);
    assert(glGetError() == GL_NO_ERROR);
    fwrite(data, 4, w*h, stdout);
}
