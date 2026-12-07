export async function restaurantAction(
  action: string,
  args: Record<string, unknown> = {},
) {
  const response = await fetch("/api/lucia", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...args }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Unable to update order");
  return data;
}
