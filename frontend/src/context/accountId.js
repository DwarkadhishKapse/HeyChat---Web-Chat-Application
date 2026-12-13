export default function accountId(account) {
  const id = account && typeof account === "object" ? account._id || account.id : account;
  return typeof id === "string" ? id.trim() : "";
}

export function sessionAccount(profile) {
  const id = accountId(profile);
  if (!id || !profile || typeof profile !== "object") {
    throw new Error("The server did not return a valid account.");
  }
  return { ...profile, _id: id, id };
}
