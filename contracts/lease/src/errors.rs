use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    NotConfigured = 1,
    LeaseExists = 2,
    LeaseNotFound = 3,
    InvalidTerms = 4,
    RulesMismatch = 5,
    NotProposed = 6,
    NotAgreed = 7,
    InvalidMonth = 8,
    AlreadyPaid = 9,
    InvalidTimestamp = 11,
    PaymentNotFound = 12,
    NotAParty = 13,
    EvidenceExists = 14,
    EvidenceNotFound = 15,
    DecisionExists = 16,
    DecisionNotFound = 17,
    Overflow = 18,
    DepositAlreadySettled = 19,
    DepositNotSettled = 20,
    InvalidOutcome = 21,
}
