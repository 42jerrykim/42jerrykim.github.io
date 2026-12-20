mod account { pub struct Account { balance: i64 } pub fn new() -> Account { Account { balance: 7 } } }
mod audit { pub fn read(a: &super::account::Account) -> i64 { a.balance } }
fn main() { println!("{}", audit::read(&account::new())); }
