pub fn is_valid_split(deposit: i128, to_tenant: i128, to_landlord: i128) -> bool {
    let Some(total) = to_tenant.checked_add(to_landlord) else {
        return false;
    };

    to_tenant >= 0 && to_landlord >= 0 && total > 0 && total <= deposit
}
