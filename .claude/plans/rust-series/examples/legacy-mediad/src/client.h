/* 앱(C, C#의 P/Invoke, JavaScript 바인딩 등)이 쓰는 클라이언트 라이브러리의 공개 헤더.
 * 앱 쪽은 이 헤더를 복사해 가서 쓴다. 구조체에 버전이나 크기 필드가 없다. */
#ifndef MEDIAD_CLIENT_H
#define MEDIAD_CLIENT_H

#ifdef __cplusplus
extern "C" {
#endif

struct mediad_status {
    int volume;
    int muted;
    int night;
    int sessions;
};

/* 데몬의 "status" 응답 줄("status 30 0 1 2")을 해석한다. 성공하면 0.
 * 구현은 C++이며, 형식이 틀린 줄이 오면 C++ 예외가 이 C 함수 밖으로 나갈 수 있다. */
int mediad_parse_status(const char *line, struct mediad_status *out);

#ifdef __cplusplus
}
#endif

#endif
