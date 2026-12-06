use soroban_sdk::Env;

use crate::LeaseContract;

#[test]
fn registers_the_contract() {
    let env = Env::default();

    let contract_id = env.register(LeaseContract, ());

    assert!(env.as_contract(&contract_id, || true));
}
