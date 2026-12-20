// 원본(가상의 레거시 코드): 전역 상태를 콜백이 다시 바꾼다.
// 입력: set <0-100> | mute | unmute | night <on|off>
#include <cstdio>
#include <functional>
#include <iostream>
#include <string>
#include <vector>

static int g_volume = 10;
static bool g_muted = false;
static bool g_night = false;
static std::vector<std::function<void()>> g_listeners;

static void notify() { for (auto& f : g_listeners) f(); }
static void set_volume(int v) { g_volume = v; notify(); }

int main() {
    // 등록 순서가 동작을 결정한다: 앰프 -> 야간 제한 -> 화면 표시
    g_listeners.push_back([] { std::printf("amp %d\n", g_muted ? 0 : g_volume); });
    g_listeners.push_back([] { if (g_night && g_volume > 30) set_volume(30); });
    g_listeners.push_back([] { std::printf("osd %d%s\n", g_volume, g_muted ? " muted" : ""); });

    std::string cmd;
    while (std::cin >> cmd) {
        std::printf("> %s\n", cmd.c_str());
        if (cmd == "set") { int v; std::cin >> v; set_volume(v); }
        else if (cmd == "mute") { g_muted = true; notify(); }
        else if (cmd == "unmute") { g_muted = false; notify(); }
        else if (cmd == "night") { std::string a; std::cin >> a; g_night = (a == "on"); notify(); }
    }
}
