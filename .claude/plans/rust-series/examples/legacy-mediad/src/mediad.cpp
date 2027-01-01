// legacy-mediad: 시리즈 2의 연속 예제에 쓰는 가상의 레거시 TV 미디어 서비스(C++17).
// 실제 제품 코드가 아니다. 구조 문제를 일부러 넣었으며, 각 문제는 README.md의 표에 정리했다.
// 한 프로세스 안에서 부품들이 전역 상태와 전역 응답 버퍼로 얽혀 있다.
#include <algorithm>
#include <cstdarg>
#include <cstdio>
#include <cstring>
#include <functional>
#include <iostream>
#include <map>
#include <memory>
#include <mutex>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

#include "subtitle.h"
#include "vendor_audio.h"

#ifndef _WIN32
#include <sys/socket.h>
#include <sys/un.h>
#include <unistd.h>
#include <thread>
#endif

// ---------------------------------------------------------------- 공용: 응답 버퍼와 전역 락
// 모든 부품이 이 버퍼에 직접 쓴다. 디스패처가 명령마다 비우고 마지막에 보낸다.
static std::string g_reply;
static std::mutex g_lock;  // 모든 명령이 이 락 하나를 잡는다

static void emit(const char* fmt, ...)
{
    char buf[256];
    va_list ap;
    va_start(ap, fmt);
    int n = std::vsnprintf(buf, sizeof buf, fmt, ap);
    va_end(ap);
    if (n > 0) g_reply.append(buf, std::min(static_cast<size_t>(n), sizeof buf - 1));
}

static int g_last_session = 0;  // 상태 파일에 저장된다. Session::play가 직접 바꾼다.

// ---------------------------------------------------------------- 재생 세션과 디코더 풀
// 상태를 플래그 세 개의 조합으로 표현하고, 디코더 반납은 close()를 불렀을 때만 일어난다.
class DecoderPool;

class Session {
public:
    explicit Session(int id) : id_(id) {}
    virtual ~Session() = default;
    void play()
    {
        if (!opened_) { emit("error %d not-open\n", id_); return; }
        if (playing_ && !paused_) { emit("error %d already-playing\n", id_); return; }
        playing_ = true;
        paused_ = false;
        g_last_session = id_;
        emit("play %d\n", id_);
    }
    void pause()
    {
        if (!playing_ || paused_) { emit("error %d not-playing\n", id_); return; }
        paused_ = true;
        emit("pause %d\n", id_);
    }
    virtual bool open() { opened_ = true; emit("open %d audio\n", id_); return true; }
    virtual void close()
    {
        if (playing_) emit("stop %d\n", id_);
        playing_ = paused_ = opened_ = false;
        emit("close %d\n", id_);
    }
protected:
    int id_;
    bool opened_ = false, playing_ = false, paused_ = false;
    friend class DecoderPool;
};

class DecoderPool {
public:
    bool acquire(Session& s)
    {
        if (used_ == 2) { emit("error %d no-decoder\n", s.id_); return false; }
        ++used_;
        emit("decoder+ %d used=%d\n", s.id_, used_);
        return true;
    }
    void release(Session& s) { --used_; emit("decoder- %d used=%d\n", s.id_, used_); }
private:
    int used_ = 0;
};

class VideoSession : public Session {
public:
    VideoSession(int id, DecoderPool& p) : Session(id), pool_(p) {}
    bool open() override
    {
        if (!pool_.acquire(*this)) return false;
        opened_ = true;
        emit("open %d video\n", id_);
        return true;
    }
    void close() override { Session::close(); pool_.release(*this); }
private:
    DecoderPool& pool_;
};

static DecoderPool g_pool;
static std::map<int, std::unique_ptr<Session>> g_sessions;

static void cmd_session(const std::string& cmd, std::istringstream& in)
{
    if (cmd == "open") {
        std::string kind;
        int id = 0;
        if (!(in >> kind >> id)) { emit("error usage\n"); return; }
        if (g_sessions.count(id)) { emit("error %d exists\n", id); return; }
        std::unique_ptr<Session> s;
        if (kind == "video") s = std::make_unique<VideoSession>(id, g_pool);
        else s = std::make_unique<Session>(id);
        if (s->open()) g_sessions[id] = std::move(s);
        return;
    }
    int id = 0;
    if (!(in >> id)) { emit("error usage\n"); return; }
    auto it = g_sessions.find(id);
    if (it == g_sessions.end()) { emit("error %d unknown\n", id); return; }
    if (cmd == "play") it->second->play();
    else if (cmd == "pause") it->second->pause();
    else { it->second->close(); g_sessions.erase(it); }
}

// ---------------------------------------------------------------- 음량과 야간 모드
// 전역 변수와 등록 순서에 의존하는 콜백. 야간 제한 콜백이 set_volume을 다시 불러 재진입한다.
static int g_volume = 10;
static bool g_muted = false;
static bool g_night = false;
static std::vector<std::function<void()>> g_listeners;

static void notify() { for (auto& f : g_listeners) f(); }
static void set_volume(int v) { g_volume = v; notify(); }

static void register_listeners()
{
    // 등록 순서가 동작을 결정한다: 앰프 -> 야간 제한 -> 화면 표시
    g_listeners.push_back([] {
        int v = g_muted ? 0 : g_volume;
        va_set_gain(v);  // 벤더가 거절해도(-1) 확인하지 않는다
        emit("amp %d\n", v);
    });
    g_listeners.push_back([] { if (g_night && g_volume > 30) set_volume(30); });
    g_listeners.push_back([] { emit("osd %d%s\n", g_volume, g_muted ? " muted" : ""); });
}

static void cmd_volume(const std::string& cmd, std::istringstream& in)
{
    if (cmd == "set") {
        std::string v;
        in >> v;
        set_volume(std::stoi(v));  // 숫자가 아니면 예외, 범위는 검사하지 않는다
    } else if (cmd == "mute") {
        g_muted = true;
        notify();
    } else if (cmd == "unmute") {
        g_muted = false;
        notify();
    } else {
        std::string a;
        in >> a;
        g_night = (a == "on");
        notify();
    }
}

// ---------------------------------------------------------------- 채널·프로그램 목록
// 프로그램이 부모 채널을 원시 포인터로 가리키고, 전역 색인이 따로 있다.
struct Channel;
struct Program {
    int id;
    std::string title;
    Channel* parent;
};
struct Channel {
    int id;
    std::string name;
    std::vector<Program*> programs;
    bool deleted = false;
};

static std::vector<Channel*> g_channels;
static std::map<int, Program*> g_programs;  // 프로그램 id -> 프로그램

static Channel* find_channel(int id)
{
    for (Channel* c : g_channels)
        if (c->id == id && !c->deleted) return c;
    return nullptr;
}

static void cmd_channel(const std::string& cmd, std::istringstream& in)
{
    std::string sub;
    in >> sub;
    if (cmd == "list") {
        for (Channel* c : g_channels) {
            if (c->deleted) continue;
            emit("chan %d %s\n", c->id, c->name.c_str());
            for (Program* p : c->programs) emit("  prog %d %s\n", p->id, p->title.c_str());
        }
        return;
    }
    std::string a, b, rest;
    in >> a >> b;
    std::getline(in >> std::ws, rest);
    if (cmd == "chan" && sub == "add") {
        // 같은 id가 있어도 하나 더 만든다
        g_channels.push_back(new Channel{std::stoi(a), b, {}, false});
        emit("chan+ %s\n", a.c_str());
    } else if (cmd == "chan" && sub == "del") {
        Channel* c = find_channel(std::stoi(a));
        if (!c) throw std::runtime_error("no-channel");
        c->deleted = true;  // 프로그램 색인은 정리하지 않고 메모리도 반납하지 않는다
        emit("chan- %s\n", a.c_str());
    } else if (cmd == "prog" && sub == "add") {
        Channel* c = find_channel(std::stoi(a));
        if (!c) throw std::runtime_error("no-channel");
        std::string title = rest.empty() ? "untitled" : rest;
        Program* p = new Program{std::stoi(b), title, c};
        c->programs.push_back(p);
        g_programs[p->id] = p;  // 같은 id가 있으면 색인만 덮어쓴다
        emit("prog+ %d\n", p->id);
    } else if (cmd == "prog" && sub == "del") {
        auto it = g_programs.find(std::stoi(a));
        if (it == g_programs.end()) throw std::runtime_error("no-program");
        Program* p = it->second;
        auto& v = p->parent->programs;
        v.erase(std::find(v.begin(), v.end(), p));
        g_programs.erase(it);
        emit("prog- %d\n", p->id);
        delete p;
    } else if (cmd == "prog" && sub == "show") {
        auto it = g_programs.find(std::stoi(a));
        if (it == g_programs.end()) throw std::runtime_error("no-program");
        Program* p = it->second;
        emit("prog %d %s on %d %s\n", p->id, p->title.c_str(), p->parent->id, p->parent->name.c_str());
    } else {
        throw std::runtime_error("usage");
    }
}

// ---------------------------------------------------------------- 자막
static char g_line[128];  // 파서 입력 버퍼. 명령마다 덮어쓰지만 지우지는 않는다

static void cmd_subtitle(const std::string& rest)
{
    size_t n = std::min(rest.size(), sizeof g_line - 1);
    std::memcpy(g_line, rest.data(), n);
    g_line[n] = '\0';
    cue c{};
    if (parse_cue(g_line, sizeof g_line, &c) != 0 || cue_last_error() != 0) {
        emit("error cue %d\n", cue_last_error());
        return;
    }
    emit("cue %ld %ld ", c.start_ms, c.end_ms);
    for (int i = 0; i < c.len; ++i) {
        unsigned char ch = static_cast<unsigned char>(c.text[i]);
        if (ch >= 0x20 && ch < 0x7f && ch != '\\') g_reply += static_cast<char>(ch);
        else emit("\\x%02x", ch);
    }
    g_reply += '\n';
}

// ---------------------------------------------------------------- 상태 파일
// 구조체를 그대로 덮어쓴다. 임시 파일·동기화·버전·검사합이 없다.
struct PersistedState {
    int volume;
    bool muted;
    bool night;
    int last_session;
};
static const char* g_state_path = nullptr;

static void save_state()
{
    if (!g_state_path) return;
    FILE* f = std::fopen(g_state_path, "r+b");
    if (!f) f = std::fopen(g_state_path, "wb");
    if (!f) return;  // 실패를 알리지 않는다
    PersistedState s{g_volume, g_muted, g_night, g_last_session};
    std::fwrite(&s, sizeof s, 1, f);
    std::fclose(f);
}

static bool read_state(PersistedState& s)
{
    if (!g_state_path) return false;
    FILE* f = std::fopen(g_state_path, "rb");
    if (!f) return false;
    bool ok = std::fread(&s, sizeof s, 1, f) == 1;
    std::fclose(f);
    return ok;
}

static void load_state()
{
    PersistedState s{};
    if (!read_state(s)) return;
    g_volume = s.volume;  // 값의 범위를 검사하지 않는다. 앰프에는 다음 명령 때까지 반영되지 않는다
    g_muted = s.muted;
    g_night = s.night;
    g_last_session = s.last_session;
}

// ---------------------------------------------------------------- 디스패처
static std::string dispatch(std::string line)
{
    g_reply.clear();
    g_reply += "> " + line + "\n";
    std::istringstream in(line);
    std::string cmd;
    in >> cmd;
    try {
        if (cmd == "open" || cmd == "play" || cmd == "pause" || cmd == "close") cmd_session(cmd, in);
        else if (cmd == "set" || cmd == "mute" || cmd == "unmute" || cmd == "night") cmd_volume(cmd, in);
        else if (cmd == "chan" || cmd == "prog" || cmd == "list") cmd_channel(cmd, in);
        else if (cmd == "sub") cmd_subtitle(line.size() > 4 ? line.substr(4) : std::string());
        else if (cmd == "status") emit("status %d %d %d %d\n", g_volume, g_muted ? 1 : 0, g_night ? 1 : 0, static_cast<int>(g_sessions.size()));
        else if (cmd == "state") {
            PersistedState s{};
            if (read_state(s)) emit("state volume=%d muted=%d night=%d last=%d\n", s.volume, s.muted ? 1 : 0, s.night ? 1 : 0, s.last_session);
            else emit("state none\n");
        } else emit("error unknown-command\n");
    } catch (const std::invalid_argument&) {
        emit("error bad-number\n");
    } catch (const std::out_of_range&) {
        emit("error out-of-range\n");
    } catch (const std::runtime_error& e) {
        emit("error %s\n", e.what());
    }
    save_state();  // 읽기 명령이어도 매번 쓴다
    g_reply += ".\n";
    return g_reply;
}

static void strip_cr(std::string& s)
{
    if (!s.empty() && s.back() == '\r') s.pop_back();
}

// ---------------------------------------------------------------- 소켓 모드(POSIX 전용)
#ifndef _WIN32
static void serve_client(int fd)
{
    std::string buf;
    char tmp[256];
    for (;;) {
        ssize_t n = read(fd, tmp, sizeof tmp);
        if (n <= 0) break;
        buf.append(tmp, static_cast<size_t>(n));
        size_t pos;
        while ((pos = buf.find('\n')) != std::string::npos) {
            std::string line = buf.substr(0, pos);
            buf.erase(0, pos + 1);
            strip_cr(line);
            if (line.empty()) continue;
            std::lock_guard<std::mutex> guard(g_lock);
            std::string reply = dispatch(line);
            // 락을 쥔 채로 보낸다. 느린 클라이언트 하나가 다른 모든 클라이언트를 막는다.
            size_t off = 0;
            while (off < reply.size()) {
                ssize_t w = write(fd, reply.data() + off, reply.size() - off);
                if (w <= 0) break;
                off += static_cast<size_t>(w);
            }
        }
    }
    close(fd);
}

static int serve_socket(const char* path)
{
    int s = socket(AF_UNIX, SOCK_STREAM, 0);
    if (s < 0) { std::perror("socket"); return 1; }
    sockaddr_un addr{};
    addr.sun_family = AF_UNIX;
    size_t n = std::strlen(path);
    if (n >= sizeof addr.sun_path) { std::fprintf(stderr, "socket path too long\n"); return 1; }
    std::memcpy(addr.sun_path, path, n + 1);
    unlink(path);
    if (bind(s, reinterpret_cast<sockaddr*>(&addr), sizeof addr) < 0 || listen(s, 8) < 0) {
        std::perror("bind");
        return 1;
    }
    for (;;) {
        int c = accept(s, nullptr, nullptr);
        if (c < 0) continue;
        std::thread(serve_client, c).detach();  // 클라이언트마다 스레드 하나, 개수 제한 없음
    }
}
#endif

int main(int argc, char** argv)
{
    const char* socket_path = nullptr;
    for (int i = 1; i + 1 < argc; i += 2) {
        if (std::strcmp(argv[i], "--state") == 0) g_state_path = argv[i + 1];
        else if (std::strcmp(argv[i], "--socket") == 0) socket_path = argv[i + 1];
    }
    load_state();
    register_listeners();
    if (socket_path) {
#ifndef _WIN32
        return serve_socket(socket_path);
#else
        std::fprintf(stderr, "--socket is not supported on Windows\n");
        return 2;
#endif
    }
    std::string line;
    while (std::getline(std::cin, line)) {
        strip_cr(line);
        if (line.empty()) continue;
        std::lock_guard<std::mutex> guard(g_lock);
        std::string reply = dispatch(line);
        std::fwrite(reply.data(), 1, reply.size(), stdout);
    }
    return 0;  // 열린 세션을 닫지 않고 끝낸다(디코더 반납 출력 없음)
}
