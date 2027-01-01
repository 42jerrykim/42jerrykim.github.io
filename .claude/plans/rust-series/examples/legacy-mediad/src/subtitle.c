#include "subtitle.h"

#include <stdlib.h>
#include <string.h>

static int g_last_error = 0;

int cue_last_error(void)
{
    return g_last_error;
}

static int read_num(const char **p, long *out)
{
    char *end;
    long v = strtol(*p, &end, 10);
    if (end == *p || *end != ' ') {
        g_last_error = CUE_EBADNUM;
        return -1;
    }
    *out = v;
    *p = end + 1;
    return 0;
}

int parse_cue(const char *line, size_t cap, struct cue *out)
{
    const char *p = line;
    long start, stop, len;
    size_t off, n;

    if (read_num(&p, &start) || read_num(&p, &stop) || read_num(&p, &len))
        return -1;
    if (stop < start || len < 0) {
        g_last_error = CUE_ERANGE;
        return -1;
    }
    /* 버퍼 크기로는 자르지만, 줄의 실제 길이(NUL 위치)와는 비교하지 않는다. */
    off = (size_t)(p - line);
    n = (size_t)len;
    if (n > sizeof out->text)
        n = sizeof out->text;
    if (off + n > cap)
        n = cap - off;
    memcpy(out->text, p, n);
    out->start_ms = start;
    out->end_ms = stop;
    out->len = (int)n;
    return 0; /* 성공해도 g_last_error를 지우지 않는다 */
}
