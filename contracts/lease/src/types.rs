use soroban_sdk::{contracttype, Address, BytesN};

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum Currency {
    Usdc,
    Xlm,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum LateFee {
    None,
    Fixed(i128),
    Percent(u32),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct LeaseTerms {
    pub landlord: Address,
    pub tenant: Address,
    pub currency: Currency,
    pub rent: i128,
    pub deposit: i128,
    pub payment_day: u32,
    pub first_month: u32,
    pub last_month: u32,
    pub review_days: u32,
    pub claim_days: u32,
    pub late_fee: LateFee,
    pub grace_days: u32,
    pub rules_hash: BytesN<32>,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum LeaseState {
    Proposed,
    Agreed,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PaymentStats {
    pub total_months: u32,
    pub paid_months: u32,
    pub on_time_months: u32,
    pub in_app_months: u32,
    pub landlord_confirmed_months: u32,
    pub platform_decided_months: u32,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct LeaseRecord {
    pub terms: LeaseTerms,
    pub state: LeaseState,
    pub agreed_at: Option<u64>,
    pub stats: PaymentStats,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum PaymentSource {
    App,
    Landlord,
    Platform,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct PaymentRecord {
    pub source: PaymentSource,
    pub amount: i128,
    pub paid_at: u64,
    pub on_time: bool,
    pub late_fee: i128,
    pub receipt_hash: Option<BytesN<32>>,
    pub reason_hash: Option<BytesN<32>>,
}

#[contracttype]
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
pub enum EvidenceKind {
    InventoryIn,
    InventoryOut,
    Claim,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct EvidenceRecord {
    pub kind: EvidenceKind,
    pub by: Address,
    pub recorded_at: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct DepositOutcome {
    pub escrow: Address,
    pub to_tenant: i128,
    pub to_landlord: i128,
    pub settled_at: u64,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ClaimDecision {
    pub reason_hash: BytesN<32>,
    pub decided_at: u64,
}
