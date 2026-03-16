const WITHHELD_VALUE = 'withheld on testing branch';

// masks an email while keeping its general shape visible
export function maskEmail(email) {
    if (!email || typeof email !== 'string') {
        return WITHHELD_VALUE;
    }

    const [namePart, domainPart] = email.split('@');
    if (!namePart || !domainPart) {
        return WITHHELD_VALUE;
    }

    const visibleName = namePart.slice(0, Math.min(2, namePart.length));
    return `${visibleName}${'•'.repeat(Math.max(3, namePart.length - visibleName.length))}@${domainPart}`;
}

// masks a phone number while keeping only the tail visible
export function maskPhone(phone) {
    if (!phone || typeof phone !== 'string') {
        return WITHHELD_VALUE;
    }

    const visibleTail = phone.slice(-2);
    return `${'•'.repeat(Math.max(6, phone.length - visibleTail.length))}${visibleTail}`;
}

// returns a qa-safe member profile without exposed secrets
export function sanitizeMemberProfile(member) {
    return {
        ...member,
        email: maskEmail(member.email),
        phone: maskPhone(member.phone),
        recovery_phrase: WITHHELD_VALUE
    };
}
