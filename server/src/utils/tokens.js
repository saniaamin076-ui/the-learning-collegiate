const crypto = require('crypto');

function generateSecureToken() {
    return crypto.randomBytes(32).toString('hex');
}

function hashToken(rawToken) {
    return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

function generateReferenceCode(prefix = 'ENQ') {
    const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `${prefix}-${datePart}-${randomPart}`;
}

function generateStudentCodeCandidate() {
    const year = new Date().getFullYear();
    const num = crypto.randomInt(1000, 9999);
    const suffix = crypto.randomBytes(1).toString('hex').toUpperCase();
    return `TLC-${year}-${num}${suffix}`;
}

module.exports = {
    generateSecureToken,
    hashToken,
    generateReferenceCode,
    generateStudentCodeCandidate,
};

