function getCurrentTimestamp() {
  return new Date().toISOString();
}

function getCurrentDate() {
  return new Date().toISOString().split("T")[0];
}

module.exports = {
  getCurrentTimestamp,
  getCurrentDate
};