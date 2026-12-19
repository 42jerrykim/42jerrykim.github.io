// 원본(가상의 레거시 코드): 상속 계층, friend, 플래그 조합으로 상태를 표현한다.
// 입력: open <audio|video> <id> | play <id> | pause <id> | close <id>
#include <cstdio>
#include <iostream>
#include <map>
#include <memory>
#include <string>

class DecoderPool;

class Session {
public:
    explicit Session(int id) : id_(id) {}
    virtual ~Session() = default;
    void play() {
        if (!opened_) { std::printf("error %d not-open\n", id_); return; }
        if (playing_ && !paused_) { std::printf("error %d already-playing\n", id_); return; }
        playing_ = true; paused_ = false;
        std::printf("play %d\n", id_);
    }
    void pause() {
        if (!playing_ || paused_) { std::printf("error %d not-playing\n", id_); return; }
        paused_ = true;
        std::printf("pause %d\n", id_);
    }
    virtual bool open() { opened_ = true; std::printf("open %d audio\n", id_); return true; }
    virtual void close() {
        if (playing_) std::printf("stop %d\n", id_);
        playing_ = paused_ = opened_ = false;
        std::printf("close %d\n", id_);
    }
protected:
    int id_;
    bool opened_ = false, playing_ = false, paused_ = false;
    friend class DecoderPool;
};

class DecoderPool {
public:
    bool acquire(Session& s) {
        if (used_ == 2) { std::printf("error %d no-decoder\n", s.id_); return false; }
        ++used_; std::printf("decoder+ %d used=%d\n", s.id_, used_); return true;
    }
    void release(Session& s) { --used_; std::printf("decoder- %d used=%d\n", s.id_, used_); }
private:
    int used_ = 0;
};

class VideoSession : public Session {
public:
    VideoSession(int id, DecoderPool& p) : Session(id), pool_(p) {}
    bool open() override {
        if (!pool_.acquire(*this)) return false;
        opened_ = true; std::printf("open %d video\n", id_); return true;
    }
    void close() override { Session::close(); pool_.release(*this); }
private:
    DecoderPool& pool_;
};

int main() {
    DecoderPool pool;
    std::map<int, std::unique_ptr<Session>> sessions;
    std::string cmd;
    while (std::cin >> cmd) {
        if (cmd == "open") {
            std::string kind; int id; std::cin >> kind >> id;
            if (sessions.count(id)) { std::printf("error %d exists\n", id); continue; }
            std::unique_ptr<Session> s;
            if (kind == "video") s = std::make_unique<VideoSession>(id, pool);
            else s = std::make_unique<Session>(id);
            if (s->open()) sessions[id] = std::move(s);
            continue;
        }
        int id; std::cin >> id;
        auto it = sessions.find(id);
        if (it == sessions.end()) { std::printf("error %d unknown\n", id); continue; }
        if (cmd == "play") it->second->play();
        else if (cmd == "pause") it->second->pause();
        else if (cmd == "close") { it->second->close(); sessions.erase(it); }
    }
}
