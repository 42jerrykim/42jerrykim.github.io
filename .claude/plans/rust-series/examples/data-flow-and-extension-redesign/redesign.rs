//! 재설계: 전역과 콜백을 옮기지 않고 데이터 흐름을 새로 정했다.
//!
//!   명령(Command) -> 상태 소유자 하나(Volume) -> 결정된 출력(Output) -> 장치(main)
//!
//! - 규칙(야간 제한, 음소거)은 `Volume` 안에서 **출력 전에** 적용된다. 제한 전 값이 밖으로 나갈 길이 없다.
//! - `apply`는 입출력이 없는 순수 함수라서 장치 없이 시험한다.
//! - 명령 종류는 닫혀 있어 `enum`, 새 명령을 추가하면 `match`가 컴파일 오류로 알려 준다.
#![forbid(unsafe_code)]

mod volume {
    const NIGHT_LIMIT: u8 = 30;

    pub enum Command {
        Set(u8),
        Mute,
        Unmute,
        Night(bool),
    }

    pub struct Output {
        pub amp: u8,
        pub shown: u8,
        pub muted: bool,
    }

    pub struct Volume {
        level: u8,
        muted: bool,
        night: bool,
    }

    impl Volume {
        pub fn new() -> Self {
            Volume {
                level: 10,
                muted: false,
                night: false,
            }
        }

        pub fn apply(&mut self, command: Command) -> Output {
            match command {
                Command::Set(v) => self.level = v,
                Command::Mute => self.muted = true,
                Command::Unmute => self.muted = false,
                Command::Night(on) => self.night = on,
            }
            if self.night {
                self.level = self.level.min(NIGHT_LIMIT);
            }
            Output {
                amp: if self.muted { 0 } else { self.level },
                shown: self.level,
                muted: self.muted,
            }
        }
    }

    #[cfg(test)]
    mod tests {
        use super::*;

        #[test]
        fn night_limit_applies_before_any_output() {
            let mut volume = Volume::new();
            volume.apply(Command::Night(true));
            assert_eq!(volume.apply(Command::Set(80)).amp, NIGHT_LIMIT);
        }

        #[test]
        fn mute_keeps_the_level() {
            let mut volume = Volume::new();
            let out = volume.apply(Command::Mute);
            assert_eq!((out.amp, out.shown, out.muted), (0, 10, true));
        }
    }
}

use crate::volume::{Command, Volume};

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).expect("stdin");
    let mut words = input.split_whitespace();
    let mut volume = Volume::new();
    while let Some(name) = words.next() {
        println!("> {name}");
        let command = match name {
            "set" => Command::Set(words.next().and_then(|w| w.parse().ok()).expect("level")),
            "mute" => Command::Mute,
            "unmute" => Command::Unmute,
            "night" => Command::Night(words.next() == Some("on")),
            _ => continue,
        };
        let out = volume.apply(command);
        println!("amp {}", out.amp);
        println!("osd {}{}", out.shown, if out.muted { " muted" } else { "" });
    }
}
