const activityInput = document.getElementById("activity");
const firstStepInput = document.getElementById("first-step");
const reflectionInput = document.getElementById("reflection");
const entryForm = document.getElementById("entry-form");
const saveButton = document.getElementById("save-button");
const deleteButton = document.getElementById("delete-button");
const loadButton = document.getElementById("load-button");
const preview = document.getElementById("preview");
const statusMessage = document.getElementById("status");
const storageKey = "just-try-it:first-step";

function readInputs() {
  const activity = activityInput.value.trim();
  const firstStep = firstStepInput.value.trim();
  const reflection = reflectionInput.value.trim();

  if (!activity) {
    preview.textContent = "";
    statusMessage.textContent = "해보고 싶은 활동을 적어 주세요.";
    activityInput.focus();
    return null;
  }

  if (!firstStep) {
    preview.textContent = "";
    statusMessage.textContent = "활동을 시작하기 위한 첫걸음을 적어 주세요.";
    firstStepInput.focus();
    return null;
  }

  return { activity, firstStep, reflection };
}

function showPreview({ activity, firstStep, reflection }) {
  const lines = [`해보고 싶은 활동: ${activity}`, `첫걸음: ${firstStep}`];

  if (reflection) {
    lines.push(`해본 소감: ${reflection}`);
  }

  preview.textContent = lines.join("\n");
}

entryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  statusMessage.textContent = "";

  const entry = readInputs();

  if (entry) {
    showPreview(entry);
  }
});

saveButton.addEventListener("click", () => {
  const entry = readInputs();

  if (!entry) {
    return;
  }

  showPreview(entry);

  try {
    localStorage.setItem(storageKey, JSON.stringify(entry));
    deleteButton.disabled = false;
    loadButton.disabled = false;
    statusMessage.textContent = "기록을 이 브라우저에 저장했어요.";
  } catch {
    statusMessage.textContent = "이 브라우저에 저장하지 못했어요.";
  }
});

deleteButton.addEventListener("click", () => {
  const shouldDelete = window.confirm("이 브라우저에 저장한 기록을 지울까요?");

  if (!shouldDelete) {
    return;
  }

  try {
    localStorage.removeItem(storageKey);
    deleteButton.disabled = true;
    loadButton.disabled = true;
    statusMessage.textContent =
      "저장한 기록을 지웠어요. 입력칸에 적은 내용은 그대로 남아 있어요.";
  } catch {
    statusMessage.textContent = "저장한 기록을 지우지 못했어요.";
  }
});

try {
  const savedEntry = localStorage.getItem(storageKey);

  if (savedEntry !== null) {
    deleteButton.disabled = false;
    loadButton.disabled = false;
    const entry = JSON.parse(savedEntry);
    activityInput.value = entry.activity;
    firstStepInput.value = entry.firstStep;
    reflectionInput.value = entry.reflection ?? "";
    showPreview(entry);
  }
} catch {
  statusMessage.textContent = "저장한 내용을 불러오지 못했어요.";
}

[activityInput, firstStepInput, reflectionInput].forEach((input) => {
  input.addEventListener("input", () => {
    preview.textContent = "";
    statusMessage.textContent = "";
  });
});

const fillExampleButton = document.getElementById("fill-example-button");

fillExampleButton.addEventListener("click", () => {
  if (activityInput.value.trim() || firstStepInput.value.trim()) {
    statusMessage.textContent =
      "이미 적은 내용이 있어요. 예시를 넣으려면 활동과 첫걸음 칸을 비워 주세요.";
    return;
  }

  activityInput.value = "복싱";
  firstStepInput.value = "체험 수업이 있는지 물어보기";
  preview.textContent = "";
  statusMessage.textContent =
    "예시를 채웠어요. 그대로 미리 보거나 원하는 내용으로 바꿔 보세요.";
  activityInput.focus();
});

const clearInputsButton = document.getElementById("clear-inputs-button");

clearInputsButton.addEventListener("click", () => {
  const inputs = [activityInput, firstStepInput, reflectionInput];

  if (!inputs.some((input) => input.value !== "")) {
    statusMessage.textContent = "입력칸이 이미 비어 있어요.";
    activityInput.focus();
    return;
  }

  const shouldClear = window.confirm(
    "입력칸을 비울까요? 이 브라우저에 저장한 기록은 그대로 남아요.",
  );

  if (!shouldClear) {
    return;
  }

  inputs.forEach((input) => {
    input.value = "";
  });

  preview.textContent = "";
  statusMessage.textContent =
    "입력칸을 비웠어요. 저장한 기록은 변경되지 않았어요.";
  activityInput.focus();
});

loadButton.addEventListener("click", () => {
  try {
    const savedEntry = localStorage.getItem(storageKey);

    if (savedEntry === null) {
      statusMessage.textContent = "아직 저장한 기록이 없어요.";
      return;
    }

    const { activity, firstStep, reflection = "" } = JSON.parse(savedEntry);

    const hasDifferentInput =
      (activityInput.value !== "" && activityInput.value !== activity) ||
      (firstStepInput.value !== "" && firstStepInput.value !== firstStep) ||
      (reflectionInput.value !== "" && reflectionInput.value !== reflection);

    if (
      hasDifferentInput &&
      !window.confirm("지금 적은 내용 대신 저장한 기록을 불러올까요?")
    ) {
      return;
    }

    activityInput.value = activity;
    firstStepInput.value = firstStep;
    reflectionInput.value = reflection;
    showPreview({ activity, firstStep, reflection });
    statusMessage.textContent = "마지막으로 저장한 기록을 불러왔어요.";
  } catch {
    statusMessage.textContent = "저장한 기록을 불러오지 못했어요.";
  }
});
