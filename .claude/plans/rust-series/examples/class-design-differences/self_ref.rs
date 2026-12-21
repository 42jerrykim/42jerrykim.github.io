struct Buf {
    data: [u8; 4],
    cur: usize,
}
fn main() {
    let a = Buf {
        data: *b"abc\0",
        cur: 1,
    };
    let b = Box::new(a);
    println!("cur={}", b.data[b.cur] as char);
}
