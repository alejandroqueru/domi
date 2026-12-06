use soroban_sdk::BytesN;

use crate::calendar::{day_start, days, due_day, year_and_month};
use crate::errors::Error;
use crate::types::{LateFee, LeaseTerms, PaymentRecord, PaymentSource, PaymentStats};

const BASIS_POINTS_PER_UNIT: i128 = 10_000;

pub struct PaymentFacts {
    pub source: PaymentSource,
    pub paid_at: u64,
    pub receipt_hash: Option<BytesN<32>>,
    pub reason_hash: Option<BytesN<32>>,
}

pub fn is_month_of_lease(terms: &LeaseTerms, month: u32) -> bool {
    crate::calendar::is_valid_month(month)
        && month >= terms.first_month
        && month <= terms.last_month
}

pub fn on_time_deadline(terms: &LeaseTerms, month: u32) -> u64 {
    let (year, month_of_year) = year_and_month(month);
    let due = day_start(
        year,
        month_of_year,
        due_day(year, month_of_year, terms.payment_day),
    );

    due + days(terms.grace_days + 1)
}

pub fn agreed_late_fee(terms: &LeaseTerms) -> Result<i128, Error> {
    match terms.late_fee {
        LateFee::None => Ok(0),
        LateFee::Fixed(amount) => Ok(amount),
        LateFee::Percent(basis_points) => terms
            .rent
            .checked_mul(i128::from(basis_points))
            .map(|scaled| scaled / BASIS_POINTS_PER_UNIT)
            .ok_or(Error::Overflow),
    }
}

pub fn payment_record(
    terms: &LeaseTerms,
    month: u32,
    facts: PaymentFacts,
) -> Result<PaymentRecord, Error> {
    let on_time = facts.paid_at < on_time_deadline(terms, month);
    let late_fee = if on_time { 0 } else { agreed_late_fee(terms)? };

    Ok(PaymentRecord {
        source: facts.source,
        amount: terms.rent,
        paid_at: facts.paid_at,
        on_time,
        late_fee,
        receipt_hash: facts.receipt_hash,
        reason_hash: facts.reason_hash,
    })
}

fn increment(count: u32) -> Result<u32, Error> {
    count.checked_add(1).ok_or(Error::Overflow)
}

pub fn count_payment(stats: &mut PaymentStats, payment: &PaymentRecord) -> Result<(), Error> {
    stats.paid_months = increment(stats.paid_months)?;

    if payment.on_time {
        stats.on_time_months = increment(stats.on_time_months)?;
    }

    match payment.source {
        PaymentSource::App => stats.in_app_months = increment(stats.in_app_months)?,
        PaymentSource::Landlord => {
            stats.landlord_confirmed_months = increment(stats.landlord_confirmed_months)?
        }
        PaymentSource::Platform => {
            stats.platform_decided_months = increment(stats.platform_decided_months)?
        }
    }

    Ok(())
}
