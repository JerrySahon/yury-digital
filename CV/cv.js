const copyButton = document.querySelector("#copy");
const panel = document.querySelector("#copy-panel");
const field = document.querySelector("#brief-text");
const status = document.querySelector("#copy-result");

function plainBrief() {
  const profile = document.querySelector("#profile");
  const header = [
    profile.querySelector("h1").innerText,
    profile.querySelector(".role").innerText,
    "Yerevan, Armenia · https://www.linkedin.com/in/yu-ry/ · https://yury.digital/CV",
    profile.querySelector(".intro").innerText
  ];
  const sections = Array.from(document.querySelectorAll("#brief .section")).map(section => {
    const blocks = [section.querySelector("h2").innerText];
    const intro = section.querySelector(".section-intro");
    if (intro) blocks.push(intro.innerText);
    for (const article of section.querySelectorAll("article")) {
      const title = article.querySelector("h3").innerText;
      const meta = Array.from(article.querySelectorAll(".roleline,.period")).map(item => item.innerText);
      const lines = [ [title,...meta].join(" · ") ];
      for (const entry of article.querySelectorAll("li")) {
        const link = entry.querySelector("a");
        lines.push("• " + entry.innerText + (link ? " — " + link.href : ""));
      }
      for (const link of article.querySelectorAll(".case-links a")) lines.push(link.innerText + " — " + link.href);
      blocks.push(lines.join("\n"));
    }
    return blocks.join("\n\n");
  });
  return header.join("\n") + "\n\n" + sections.join("\n\n");
}

copyButton.addEventListener("click",async () => {
  field.value = plainBrief();
  panel.hidden = false;
  field.focus({preventScroll:true});
  field.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch {}
  if (!copied) {
    try { await navigator.clipboard.writeText(field.value); copied = true; } catch {}
  }
  if (copied) {
    panel.hidden = true;
    copyButton.focus({preventScroll:true});
    status.textContent = "Brief copied";
  } else {
    field.focus();
    field.select();
    status.textContent = "Text ready to copy";
  }
});

document.querySelector("#close-copy").addEventListener("click",() => {
  panel.hidden = true;
  status.textContent = "";
  copyButton.focus();
});

document.querySelector("#print").addEventListener("click", () => window.print());
