mod account {
    pub struct Account {
        balance: i64,
    }
    pub struct Auditor;
    impl Auditor {
        pub fn read(&self, a: &Account) -> i64 {
            a.balance
        }
    }
    pub fn new(balance: i64) -> Account {
        Account { balance }
    }
}
fn main() {
    println!("{}", account::Auditor.read(&account::new(7)));
}
