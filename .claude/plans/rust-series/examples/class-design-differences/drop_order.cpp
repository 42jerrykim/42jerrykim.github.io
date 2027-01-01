#include <cstdio>
struct Noisy { const char* n; ~Noisy() { std::printf("drop %s\n", n); } };
struct Device { Noisy lock{"lock"}; Noisy handle{"handle"}; Noisy buffer{"buffer"}; };
int main() { Device d; }
