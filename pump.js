// pump.js - simple pump element for Sandboxels
// Installs an element named "pump" that pumps liquids from below to above.

(function(){
  // Safety: don't overwrite if already defined
  if (elements && elements.pump) return;

  const SPEED = 0.85; // lower -> pumps more often (0..1). Tweak to change throughput.

  elements.pump = {
    color: "#9aa0a6",
    behavior: behaviors.WALL,   // stays in place like a machine / wall
    category: "machines",
    state: "solid",
    temp: 293.15,
    density: 3000,
    hardness: 1,
    desc: "Pumps liquids from below to above. Place with the brush to build pump lines.",
    // tick runs every TPS for pixels of this element (Sandboxels supports tick funcs).
    tick: function(pixel){
      try {
        // speed control: only run some ticks
        if (Math.random() > (1 - (1 - SPEED) * 0.5)) return;

        const x = pixel.x;
        const y = pixel.y;

        // helper to read a pixel safely
        const below = getPixel(x, y + 1);
        if (!below) return;

        // confirm below is a liquid
        const belowElem = elements[below.element];
        if (!belowElem || belowElem.state !== "liquid") return;

        // find a destination above (first free/gas/void)
        let destY = y - 1;
        let moved = false;

        while (destY >= 0 && destY >= y - 20) { // cap search to 20 tiles up to avoid huge loops
          const dest = getPixel(x, destY);
          if (!dest) {
            // empty slot: create liquid pixel here and remove the below pixel
            tryCreate(below.element, x, destY, true);
            changePixel(below, "void");
            moved = true;
            break;
          }
          const destElemObj = elements[dest.element];
          if (!destElemObj || destElemObj.state === "gas" || dest.element === "void") {
            // replace gas/void with the liquid
            changePixel(dest, below.element);
            changePixel(below, "void");
            moved = true;
            break;
          } else if (destElemObj.state === "liquid") {
            // occupied by a liquid: keep searching up to try to push chain
            destY--;
            continue;
          } else {
            // encountered a solid or other unpushable element - stop searching
            break;
          }
        }

        // optional: if couldn't place above but there's empty horizontal space, try push to right
        if (!moved) {
          const right = getPixel(x + 1, y);
          if (right && elements[right.element] && elements[right.element].state === "gas") {
            tryCreate(below.element, x + 1, y, true);
            changePixel(below, "void");
          }
        }
      } catch(e) {
        // avoid breaking the sim on unexpected errors
        console.error("pump.js tick error:", e);
      }
    }
  };

  // add a friendly lookup name (some mods do this)
  if (elementOrder && elementButtons) {
    elementOrder.push("pump");
    elementButtons.push("pump");
  }
})();
