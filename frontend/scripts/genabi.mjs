import fs from "fs";
import path from "path";

// Simple generator copying ABI and address from Plants/hardhat/deployments
const root = path.resolve(process.cwd(), "..", "hardhat", "deployments");

function main() {
  const targets = [];
  if (fs.existsSync(path.join(root, "localhost"))) {
    targets.push({ dir: "localhost", chainId: 31337 });
  }
  if (fs.existsSync(path.join(root, "hardhat"))) {
    targets.push({ dir: "hardhat", chainId: 31337 });
  }
  if (fs.existsSync(path.join(root, "sepolia"))) {
    targets.push({ dir: "sepolia", chainId: 11155111 });
  }
  // Extend here for other networks if needed

  const abiOut = path.resolve(process.cwd(), "abi", "PlantsABI.ts");
  const addrOut = path.resolve(process.cwd(), "abi", "PlantsAddresses.ts");

  let abi = null;
  const addresses = {};

  for (const t of targets) {
    const f = path.join(root, t.dir, "Plants.json");
    if (!fs.existsSync(f)) continue;
    const json = JSON.parse(fs.readFileSync(f, "utf8"));
    abi = json.abi;
    const address = json.address;
    addresses[String(t.chainId)] = {
      chainId: t.chainId,
      chainName: t.dir === "localhost" ? "Hardhat" : t.dir,
      address,
    };
  }

  if (abi) {
    const abiCode = `export const PlantsABI = {\n  abi: ${JSON.stringify(abi, null, 2)}\n} as const;\n`;
    fs.writeFileSync(abiOut, abiCode);
  }

  const addrCode = `export const PlantsAddresses = ${JSON.stringify(addresses, null, 2)} as const;\n`;
  fs.writeFileSync(addrOut, addrCode);
  console.log("ABI and addresses generated.");
}

main();


