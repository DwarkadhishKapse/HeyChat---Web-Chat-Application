export default function accountId(account) {
  const id = typeof account === "object" && account !== null ? account._id ?? account.id : account;
  return id == null ? "" : String(id);
}
