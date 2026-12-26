//! 재설계: 원본의 클래스 계층을 옮기지 않고 요구와 불변식에서 다시 나눴다.
//!
//! 불변식 -> 지키는 방법
//! 1. 열리지 않은 세션은 재생할 수 없다   -> "열리지 않음" 상태가 없다. `Session`이 있으면 열린 것이다.
//! 2. 일시정지는 재생 중에만 의미가 있다  -> 플래그 3개 대신 `Playback` enum 하나.
//! 3. 비디오 세션은 디코더를 정확히 1개 쥔다 -> `Media::Video(DecoderLease)`. 반납은 `Drop`.
//! 4. 디코더는 최대 2개                   -> `DecoderPool::lease`만 `DecoderLease`를 만든다.
#![forbid(unsafe_code)]

mod decoder {
    use std::cell::Cell;
    use std::rc::Rc;

    const LIMIT: u8 = 2;

    #[derive(Default)]
    pub struct DecoderPool(Rc<Cell<u8>>);

    pub struct DecoderLease {
        used: Rc<Cell<u8>>,
        owner: u32,
    }

    impl DecoderPool {
        pub fn lease(&self, owner: u32) -> Option<DecoderLease> {
            if self.0.get() == LIMIT {
                return None;
            }
            self.0.set(self.0.get() + 1);
            println!("decoder+ {owner} used={}", self.0.get());
            Some(DecoderLease {
                used: Rc::clone(&self.0),
                owner,
            })
        }
    }

    impl Drop for DecoderLease {
        fn drop(&mut self) {
            self.used.set(self.used.get() - 1);
            println!("decoder- {} used={}", self.owner, self.used.get());
        }
    }
}

mod session {
    use crate::decoder::DecoderLease;

    pub enum Media {
        Audio,
        Video(#[allow(dead_code)] DecoderLease), // 읽지 않는다. 소유 자체가 목적이다.
    }

    #[derive(Clone, Copy, PartialEq)]
    enum Playback {
        Stopped,
        Playing,
        Paused,
    }

    pub struct Session {
        id: u32,
        playback: Playback,
        // 필드는 선언 순서로 파괴된다. 디코더 반납은 `close`의 출력 뒤에 일어난다.
        _media: Media,
    }

    impl Session {
        pub fn open(id: u32, media: Media) -> Self {
            let kind = match media {
                Media::Audio => "audio",
                Media::Video(_) => "video",
            };
            println!("open {id} {kind}");
            Session {
                id,
                playback: Playback::Stopped,
                _media: media,
            }
        }

        pub fn play(&mut self) {
            if self.playback == Playback::Playing {
                println!("error {} already-playing", self.id);
                return;
            }
            self.playback = Playback::Playing;
            println!("play {}", self.id);
        }

        pub fn pause(&mut self) {
            if self.playback != Playback::Playing {
                println!("error {} not-playing", self.id);
                return;
            }
            self.playback = Playback::Paused;
            println!("pause {}", self.id);
        }

        /// 세션을 소비한다. 닫은 세션을 다시 쓰는 코드는 컴파일되지 않는다.
        pub fn close(self) {
            if self.playback != Playback::Stopped {
                println!("stop {}", self.id);
            }
            println!("close {}", self.id);
        }
    }
}

use decoder::DecoderPool;
use session::{Media, Session};
use std::collections::BTreeMap;

fn main() {
    let pool = DecoderPool::default();
    let mut sessions: BTreeMap<u32, Session> = BTreeMap::new();
    let input = std::io::read_to_string(std::io::stdin()).expect("stdin");
    let mut words = input.split_whitespace();
    while let Some(cmd) = words.next() {
        let kind = if cmd == "open" { words.next() } else { None };
        let id: u32 = words.next().and_then(|w| w.parse().ok()).expect("id");
        if cmd == "open" {
            if sessions.contains_key(&id) {
                println!("error {id} exists");
                continue;
            }
            let media = if kind == Some("video") {
                let Some(lease) = pool.lease(id) else {
                    println!("error {id} no-decoder");
                    continue;
                };
                Media::Video(lease)
            } else {
                Media::Audio
            };
            sessions.insert(id, Session::open(id, media));
            continue;
        }
        let Some(mut session) = sessions.remove(&id) else {
            println!("error {id} unknown");
            continue;
        };
        match cmd {
            "play" => session.play(),
            "pause" => session.pause(),
            "close" => {
                session.close();
                continue;
            }
            _ => {}
        }
        sessions.insert(id, session);
    }
}
