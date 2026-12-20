use std::cell::Cell;
struct Stats { hits: Cell<u32> }
fn main() { let s = Stats { hits: Cell::new(0) }; std::thread::scope(|t| { t.spawn(|| s.hits.set(1)); }); }
