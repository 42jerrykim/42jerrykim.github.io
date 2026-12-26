/* C 앱이 클라이언트 라이브러리를 쓰는 예. 다른 언어의 앱을 대신한다. */
#include <stdio.h>

#include "client.h"

int main(void)
{
    struct mediad_status st;
    if (mediad_parse_status("status 30 0 1 2", &st) != 0)
        return 1;
    printf("volume=%d muted=%d night=%d sessions=%d\n", st.volume, st.muted, st.night, st.sessions);
    return 0;
}
