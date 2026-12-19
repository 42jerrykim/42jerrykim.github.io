#include <cstdio>
struct Base { Base() { hello(); } virtual void hello() { std::printf("Base::hello\n"); } virtual ~Base() = default; };
struct Derived : Base { void hello() override { std::printf("Derived::hello\n"); } };
int main() { Derived d; }
