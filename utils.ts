export const verifieQRCodeData = (data: string) => {
  let json;
  try {
    json = JSON.parse(data);
  } catch (error) {
    return false;
  }

  const correctIpAddresses =
    json.ipAddresses &&
    Array.isArray(json.ipAddresses) &&
    json.ipAddresses.every((ip: any) => typeof ip === "string");
  const correctPort = json.port && typeof json.port === "number";
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-5][0-9a-f]{3}-[089ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const correctProjetId =
    json.projectId &&
    typeof json.projectId === "string"
  console.log("Vérification du QR Code:", {
    correctIpAddresses,
    correctPort,
    correctProjetId,
  });
  if (correctIpAddresses && correctPort && correctProjetId) {
    return true;
  }
  return false;
};