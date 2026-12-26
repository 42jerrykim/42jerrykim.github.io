// 클라이언트 라이브러리. C ABI로 내보내지만 내부에서 던진 예외를 막지 않는다.
#include "client.h"

#include <sstream>
#include <string>

extern "C" int mediad_parse_status(const char* line, struct mediad_status* out)
{
    std::istringstream in(line);
    std::string word, a, b, c, d;
    in >> word >> a >> b >> c >> d;
    if (word != "status") return -1;
    out->volume = std::stoi(a);  // 숫자가 아니면 std::invalid_argument가 C 경계를 넘는다
    out->muted = std::stoi(b);
    out->night = std::stoi(c);
    out->sessions = std::stoi(d);
    return 0;
}
