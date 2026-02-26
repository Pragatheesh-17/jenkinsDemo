const output = document.getElementById("output");
const triggerBtn = document.getElementById("triggerBtn");
const statusBtn = document.getElementById("statusBtn");

function getConfig() {
  return {
    baseUrl: document.getElementById("baseUrl").value.trim().replace(/\/$/, ""),
    jobName: document.getElementById("jobName").value.trim(),
    username: document.getElementById("username").value.trim(),
    apiToken: document.getElementById("apiToken").value.trim(),
    branch: document.getElementById("branch").value.trim(),
  };
}

function log(msg) {
  output.textContent = `[${new Date().toLocaleTimeString()}] ${msg}\n` + output.textContent;
}

function authHeader(username, apiToken) {
  return "Basic " + btoa(`${username}:${apiToken}`);
}

async function jenkinsGet(path, cfg) {
  const res = await fetch(`${cfg.baseUrl}${path}`, {
    method: "GET",
    headers: {
      Authorization: authHeader(cfg.username, cfg.apiToken),
    },
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} while calling ${path}`);
  }

  return res.json();
}

async function triggerBuild() {
  const cfg = getConfig();
  if (!cfg.baseUrl || !cfg.jobName || !cfg.username || !cfg.apiToken) {
    log("Fill Jenkins URL, job name, username and API token.");
    return;
  }

  const withParams = cfg.branch ? `/job/${encodeURIComponent(cfg.jobName)}/buildWithParameters?BRANCH=${encodeURIComponent(cfg.branch)}` : `/job/${encodeURIComponent(cfg.jobName)}/build`;

  const res = await fetch(`${cfg.baseUrl}${withParams}`, {
    method: "POST",
    headers: {
      Authorization: authHeader(cfg.username, cfg.apiToken),
    },
  });

  if (![200, 201, 202].includes(res.status)) {
    throw new Error(`Build trigger failed: HTTP ${res.status}`);
  }

  log("Build trigger request accepted by Jenkins.");
}

async function fetchLatestBuild() {
  const cfg = getConfig();
  if (!cfg.baseUrl || !cfg.jobName || !cfg.username || !cfg.apiToken) {
    log("Fill Jenkins URL, job name, username and API token.");
    return;
  }

  const data = await jenkinsGet(`/job/${encodeURIComponent(cfg.jobName)}/lastBuild/api/json`, cfg);
  const state = data.building ? "RUNNING" : data.result || "UNKNOWN";
  const line = `#${data.number} | ${state} | ${data.url}`;
  log(line);
}

triggerBtn.addEventListener("click", async () => {
  triggerBtn.disabled = true;
  try {
    await triggerBuild();
  } catch (err) {
    log(err.message);
  } finally {
    triggerBtn.disabled = false;
  }
});

statusBtn.addEventListener("click", async () => {
  statusBtn.disabled = true;
  try {
    await fetchLatestBuild();
  } catch (err) {
    log(err.message);
  } finally {
    statusBtn.disabled = false;
  }
});