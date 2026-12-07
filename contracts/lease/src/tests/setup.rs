use soroban_sdk::{
    testutils::{Address as _, Ledger},
    token::{StellarAssetClient, TokenClient},
    Address, BytesN, Env,
};

use crate::types::{Currency, LateFee, LeaseTerms};
use crate::{LeaseContract, LeaseContractClient};

pub const DAY: u64 = 86_400;
pub const JAN_1_2027: u64 = 1_798_761_600;
pub const RENT: i128 = 4_500_000_000;
pub const TENANT_BALANCE: i128 = 100_000_000_000;

pub struct Setup<'a> {
    pub env: Env,
    pub contract_id: Address,
    pub client: LeaseContractClient<'a>,
    pub token: TokenClient<'a>,
    pub xlm: TokenClient<'a>,
    pub platform: Address,
    pub operator: Address,
    pub landlord: Address,
    pub tenant: Address,
    pub lease_id: BytesN<16>,
}

fn asset(env: &Env, holder: &Address) -> Address {
    let issuer = Address::generate(env);
    let address = env.register_stellar_asset_contract_v2(issuer).address();

    StellarAssetClient::new(env, &address).mint(holder, &TENANT_BALANCE);

    address
}

pub fn setup<'a>() -> Setup<'a> {
    let env = Env::default();
    env.mock_all_auths();
    env.ledger().set_timestamp(JAN_1_2027);

    let platform = Address::generate(&env);
    let operator = Address::generate(&env);
    let landlord = Address::generate(&env);
    let tenant = Address::generate(&env);

    let usdc = asset(&env, &tenant);
    let xlm = asset(&env, &tenant);

    let contract_id = env.register(
        LeaseContract,
        (
            platform.clone(),
            operator.clone(),
            usdc.clone(),
            xlm.clone(),
        ),
    );

    Setup {
        client: LeaseContractClient::new(&env, &contract_id),
        token: TokenClient::new(&env, &usdc),
        xlm: TokenClient::new(&env, &xlm),
        lease_id: BytesN::from_array(&env, &[7; 16]),
        env,
        contract_id,
        platform,
        operator,
        landlord,
        tenant,
    }
}

pub fn rules_hash(env: &Env) -> BytesN<32> {
    BytesN::from_array(env, &[1; 32])
}

pub fn proof(env: &Env, byte: u8) -> BytesN<32> {
    BytesN::from_array(env, &[byte; 32])
}

pub fn terms(s: &Setup) -> LeaseTerms {
    LeaseTerms {
        landlord: s.landlord.clone(),
        tenant: s.tenant.clone(),
        currency: Currency::Usdc,
        rent: RENT,
        deposit: RENT,
        payment_day: 5,
        first_month: 202_701,
        last_month: 202_712,
        review_days: 3,
        claim_days: 15,
        late_fee: LateFee::Percent(500),
        grace_days: 3,
        rules_hash: rules_hash(&s.env),
    }
}

pub fn agree(s: &Setup, lease_terms: &LeaseTerms) {
    s.client.propose_lease(&s.lease_id, lease_terms);
    s.client.accept_lease(&s.lease_id, &lease_terms.rules_hash);
}

pub fn agreed<'a>() -> Setup<'a> {
    let s = setup();
    agree(&s, &terms(&s));

    s
}

pub fn at(s: &Setup, timestamp: u64) {
    s.env.ledger().set_timestamp(timestamp);
}
