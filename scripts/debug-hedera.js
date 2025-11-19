try {
  console.log('Debug: start require backend/config/hedera');
  const config = require('../backend/config/hedera');
  console.log('Debug: hedera config loaded. client present?', !!config.getClient);
  const op = config.getOperator();
  console.log('Debug: operatorId:', op.accountId ? op.accountId.toString() : '<none>');
} catch (err) {
  console.error('Debug: require failed:', err && err.stack ? err.stack : err);
  process.exit(1);
}
console.log('Debug: success');
