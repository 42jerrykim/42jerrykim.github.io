/* 벤더가 바이너리로만 주는 오디오 라이브러리를 흉내 낸다.
 * 이 파일과 vendor_audio.c는 "소스를 고칠 수 없는 코드"로 취급한다. */
#ifndef VENDOR_AUDIO_H
#define VENDOR_AUDIO_H

#ifdef __cplusplus
extern "C" {
#endif

/* 출력 이득을 0~100으로 설정한다. 범위를 벗어나면 -1을 돌려주고 값을 바꾸지 않는다.
 * 스레드 안전하지 않다. */
int va_set_gain(int gain);

/* 마지막으로 설정된 이득. 한 번도 설정하지 않았으면 -1. */
int va_get_gain(void);

#ifdef __cplusplus
}
#endif

#endif
