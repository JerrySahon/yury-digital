const cvUrl = "https://yury.digital/CV";
const shareButton = document.querySelector("#share");
const shareStatus = document.querySelector("#share-result");
const shareData = { title: "Yury Sahonchik · CV", url: cvUrl };
const canShare = typeof navigator.share === "function" &&
  (typeof navigator.canShare !== "function" || navigator.canShare(shareData));

const copyButton = document.querySelector("#copy");
const panel = document.querySelector("#copy-panel");
const field = document.querySelector("#brief-text");
const copyStatus = document.querySelector("#copy-result");
const copyLabel = document.querySelector("#copy-label");
let copyTrigger;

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
        const urls = Array.from(entry.querySelectorAll("a"), link => link.href);
        lines.push("• " + entry.innerText + (urls.length ? " · " + urls.join(" · ") : ""));
      }
      for (const link of article.querySelectorAll(".case-links a")) lines.push(link.innerText + " — " + link.href);
      blocks.push(lines.join("\n"));
    }
    return blocks.join("\n\n");
  });
  return header.join("\n") + "\n\n" + sections.join("\n\n");
}

async function copyValue(value, label, trigger, output, success) {
  try {
    await navigator.clipboard.writeText(value);
    output.textContent = success;
    return;
  } catch {}

  copyTrigger = trigger;
  copyLabel.textContent = label;
  field.value = value;
  panel.hidden = false;
  field.focus({ preventScroll: true });
  field.select();

  let copied = false;
  try { copied = document.execCommand("copy"); } catch {}
  if (copied) {
    panel.hidden = true;
    trigger.focus({ preventScroll: true });
    output.textContent = success;
  } else {
    panel.scrollIntoView({ block: "nearest" });
    output.textContent = label + " ready to copy";
  }
}

shareButton.textContent = canShare ? "Share CV" : "Copy CV link";
shareButton.hidden = false;
shareButton.addEventListener("click", async () => {
  if (canShare) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await copyValue(cvUrl, "CV link", shareButton, shareStatus, "CV link copied");
});

copyButton.hidden = false;
copyButton.addEventListener("click", () => {
  copyValue(plainBrief(), "CV text", copyButton, copyStatus, "CV text copied");
});

document.querySelector("#close-copy").addEventListener("click", () => {
  panel.hidden = true;
  copyStatus.textContent = "";
  shareStatus.textContent = "";
  copyTrigger.focus();
});
