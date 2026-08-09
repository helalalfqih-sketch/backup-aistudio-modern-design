import fs from 'fs';

async function main() {
  try {
    const res = await fetch("https://indexes-store.vercel.app/api/catalog/9bfcf1a9-1ea7-4c1c-8d30-d48aeb56065a.csv", {
      headers: { 
        "Accept": "text/csv, application/json, text/plain, */*", 
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" 
      }
    });
    console.log("Status:", res.status, res.statusText);
    console.log("Content-Type:", res.headers.get("content-type"));
    const text = await res.text();
    console.log("Response preview (first 1000 chars):\n", text.slice(0, 1000));

    // Search for product image or catalog URLs
    const matches = text.match(/https?:\/\/[^\s"'\<\>]+/g) || [];
    const unique = Array.from(new Set(matches));
    console.log("\nFound URLs in body:");
    unique.filter(u => u.includes('supabase') || u.includes('catalog') || u.includes('csv') || u.includes('product') || u.includes('uploads')).forEach(u => console.log(" -", u));

  } catch (err) {
    console.error("Error fetching catalog:", err);
  }
}

main();
