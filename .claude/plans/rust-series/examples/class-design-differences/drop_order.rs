struct Noisy(&'static str);
impl Drop for Noisy {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}
#[allow(dead_code)]
struct Device {
    lock: Noisy,
    handle: Noisy,
    buffer: Noisy,
}
fn main() {
    let _d = Device {
        lock: Noisy("lock"),
        handle: Noisy("handle"),
        buffer: Noisy("buffer"),
    };
}
