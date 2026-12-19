struct Handle(i32);
fn take(_h: Handle) {}
fn main() { let h = Handle(1); take(h); println!("{}", h.0); }
