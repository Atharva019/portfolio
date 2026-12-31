export async function post(path: string, data: unknown) {
  const res = await fetch(path, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data),
  });
  const result = await res.json().catch(() => null);
  if (!res.ok || !result) throw new Error(result?.error || "Could not connect. Please try again.");
  return result;
}
