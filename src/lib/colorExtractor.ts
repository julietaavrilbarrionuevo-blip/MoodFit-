/**
 * Extracts the most dominant color from an image.
 * Mimics an "eyedropper" or "internal AI" behavior.
 */
export async function extractColor(imageSrc: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageSrc;
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve('#ffffff');
        return;
      }
      
      // Use a small scale for performance and natural averaging
      canvas.width = 50;
      canvas.height = 50;
      ctx.drawImage(img, 0, 0, 50, 50);
      
      const imageData = ctx.getImageData(0, 0, 50, 50).data;
      const colorCounts: Record<string, number> = {};
      let maxCount = 0;
      let dominantColor = '#ffffff';
      
      // Sample every few pixels to get a dominant hue
      for (let i = 0; i < imageData.length; i += 16) { // step by 4 pixels (16 bytes)
        const r = imageData[i];
        const g = imageData[i + 1];
        const b = imageData[i + 2];
        const a = imageData[i + 3];
        
        // Skip transparent/near-white/near-black if they aren't dominant enough?
        // Actually, just get the most frequent one after some rounding to group similar shades
        if (a < 128) continue;
        
        // Round to nearest 10 to group similar colors
        const rd = Math.round(r / 10) * 10;
        const gd = Math.round(g / 10) * 10;
        const bd = Math.round(b / 10) * 10;
        
        const hex = rgbToHex(rd, gd, bd);
        colorCounts[hex] = (colorCounts[hex] || 0) + 1;
        
        if (colorCounts[hex] > maxCount) {
          maxCount = colorCounts[hex];
          dominantColor = rgbToHex(r, g, b); // Use exact color for the circle
        }
      }
      
      resolve(dominantColor);
    };
    
    img.onerror = () => {
      resolve('#ffffff');
    };
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
}
