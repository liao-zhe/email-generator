const generatorForm = document.querySelector("#generatorForm");
const domainInput = document.querySelector("#domainInput");
const countInput = document.querySelector("#countInput");
const prefixInput = document.querySelector("#prefixInput");
const errorMessage = document.querySelector("#errorMessage");
const emptyState = document.querySelector("#emptyState");
const emailList = document.querySelector("#emailList");
const copyAllButton = document.querySelector("#copyAllButton");
const toast = document.querySelector("#toast");

let generatedEmails = [];
let toastTimer = null;

const letters = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";
const alphaNumeric = `${letters}${digits}`;

function extractDomain(value) {
  const normalized = value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "");
  const withoutPath = normalized.split(/[/?#]/)[0];
  const domain = withoutPath.includes("@") ? withoutPath.split("@").pop() : withoutPath;
  return domain;
}

function isValidDomain(domain) {
  return /^(?!-)(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/.test(domain);
}

function cleanPrefix(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function randomChar(pool) {
  const randomValues = new Uint32Array(1);
  crypto.getRandomValues(randomValues);
  return pool[randomValues[0] % pool.length];
}

function shuffleText(value) {
  const chars = value.split("");

  for (let index = chars.length - 1; index > 0; index -= 1) {
    const randomValues = new Uint32Array(1);
    crypto.getRandomValues(randomValues);
    const target = randomValues[0] % (index + 1);
    [chars[index], chars[target]] = [chars[target], chars[index]];
  }

  return chars.join("");
}

function createLocalPart(prefix) {
  const randomLength = Math.max(10, 14 - prefix.length);
  let randomPart = `${randomChar(letters)}${randomChar(digits)}`;

  while (randomPart.length < randomLength) {
    randomPart += randomChar(alphaNumeric);
  }

  return `${prefix}${shuffleText(randomPart)}`;
}

function createEmails(domain, count, prefix) {
  const used = new Set();
  const emails = [];

  while (emails.length < count) {
    const email = `${createLocalPart(prefix)}@${domain}`;

    if (!used.has(email)) {
      used.add(email);
      emails.push(email);
    }
  }

  return emails;
}

function renderEmails(emails) {
  emailList.innerHTML = "";

  emails.forEach((email) => {
    const item = document.createElement("li");
    item.className = "email-item";

    const text = document.createElement("span");
    text.className = "email-text";
    text.textContent = email;

    const button = document.createElement("button");
    button.className = "copy-button";
    button.type = "button";
    button.textContent = "复制";
    button.addEventListener("click", () => copyText(email, "已复制邮箱"));

    item.append(text, button);
    emailList.append(item);
  });

  emptyState.hidden = emails.length > 0;
  emailList.classList.toggle("is-visible", emails.length > 0);
  copyAllButton.disabled = emails.length === 0;
}

async function copyText(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(message);
  } catch {
    showToast("复制失败，请手动选择文本");
  }
}

function showToast(message) {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1800);
}

generatorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  errorMessage.textContent = "";

  const domain = extractDomain(domainInput.value);
  const count = Math.min(Math.max(Number(countInput.value) || 1, 1), 50);
  const prefix = cleanPrefix(prefixInput.value);

  countInput.value = String(count);

  if (!isValidDomain(domain)) {
    errorMessage.textContent = "请输入有效域名，例如 example.com 或 hello@example.com。";
    generatedEmails = [];
    renderEmails(generatedEmails);
    return;
  }

  generatedEmails = createEmails(domain, count, prefix);
  renderEmails(generatedEmails);
  showToast(`已生成 ${generatedEmails.length} 个邮箱`);
});

copyAllButton.addEventListener("click", () => {
  if (generatedEmails.length === 0) {
    return;
  }

  copyText(generatedEmails.join("\n"), "已复制全部邮箱");
});
