/* 자막 한 줄 파서(C). 형식: "<시작ms> <끝ms> <길이> <본문>" */
#ifndef SUBTITLE_H
#define SUBTITLE_H

#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

struct cue {
    long start_ms;
    long end_ms;
    int len;          /* text에 복사한 바이트 수 */
    char text[64];    /* NUL로 끝난다는 보장이 없다 */
};

/* line은 cap 바이트짜리 버퍼다. 성공하면 0, 실패하면 -1을 돌려주고 cue_last_error()에 원인을 남긴다. */
int parse_cue(const char *line, size_t cap, struct cue *out);

/* errno처럼 쓰는 마지막 오류 코드. 0이면 오류 없음. */
int cue_last_error(void);

#define CUE_EBADNUM 1
#define CUE_ERANGE 2

#ifdef __cplusplus
}
#endif

#endif
