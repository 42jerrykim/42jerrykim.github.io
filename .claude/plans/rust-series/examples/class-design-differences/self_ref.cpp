#include <cstdio>
#include <utility>
struct Buf {
    char data[4] = "abc"; char* cur = data;
    Buf() = default;
    Buf(Buf&& o) noexcept { for (int i = 0; i < 4; ++i) data[i] = o.data[i]; cur = data + (o.cur - o.data); }
};
int main() { Buf a; Buf b = std::move(a); std::printf("points_into_self=%d\n", b.cur >= b.data && b.cur < b.data + 4); }
