import { task } from "hardhat/config";

task("plants:address", "Prints Plants address").setAction(async (_, hre) => {
  const d = await hre.deployments.getOrNull("Plants");
  if (!d) {
    console.log("Plants not deployed");
    return;
  }
  console.log("Plants:", d.address);
});


