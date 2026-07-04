const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyImage = document.getElementById("empty-image");

const progressBar = document.querySelector(".progress");
const progressNumbers = document.getElementById("numbers");
const form = document.querySelector(".input-area");



function toggleEmptyState() {
    emptyImage.style.display =
        taskList.children.length === 0 ? "block" : "none";
}



function Confetti() {
    if (typeof confetti !== "function") return;

    confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
    });
}



function saveTasks() {
    const tasks = [];

    document.querySelectorAll("#task-list li").forEach(li => {
        tasks.push({
            text: li.querySelector(".task-text").textContent,
            completed: li.querySelector(".checkbox").checked
        });
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));
}



function updateProgress() {

    const total = taskList.children.length;
    const completed =
        document.querySelectorAll(".checkbox:checked").length;

    progressNumbers.textContent = `${completed}/${total}`;

    progressBar.style.width =
        total === 0 ? "0%" : `${completed / total * 100}%`;

    toggleEmptyState();
}



function createTask(text, completed = false) {

    const li = document.createElement("li");

    li.innerHTML = `
        <input type="checkbox" class="checkbox" ${completed ? "checked" : ""}>

        <span class="task-text">${text}</span>

        <div class="task-buttons">

            <button type="button" class="edit-btn">
                <i class="fa-solid fa-pen"></i>
            </button>

            <button type="button" class="delete-btn">
                <i class="fa-solid fa-trash"></i>
            </button>

        </div>
    `;

    if (completed) {
        li.classList.add("completed");
    }

    const checkbox = li.querySelector(".checkbox");
    const editBtn = li.querySelector(".edit-btn");
    const deleteBtn = li.querySelector(".delete-btn");
    const taskText = li.querySelector(".task-text");

    editBtn.disabled = completed;
    editBtn.style.opacity = completed ? "0.5" : "1";



    checkbox.addEventListener("change", () => {

        li.classList.toggle("completed", checkbox.checked);

        editBtn.disabled = checkbox.checked;
        editBtn.style.opacity = checkbox.checked ? "0.5" : "1";

        updateProgress();
        saveTasks();

        const total = taskList.children.length;
        const completedTasks =
            document.querySelectorAll(".checkbox:checked").length;

        if (checkbox.checked &&
            total > 0 &&
            total === completedTasks) {

            Confetti();
        }

    });




editBtn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (checkbox.checked) {
        alert("Completed tasks cannot be edited.");
        return;
    }

    const oldText = taskText.textContent;

   
    const input = document.createElement("input");
    input.type = "text";
    input.value = oldText;
    input.className = "edit-input";

    taskText.replaceWith(input);
    input.focus();
    input.select();

    function saveEdit() {
        let newText = input.value.trim();

        if (newText === "") {
            newText = oldText;
        }

        
        const duplicate = [...document.querySelectorAll(".task-text")]
            .some(span =>
                span !== taskText &&
                span.textContent.toLowerCase() === newText.toLowerCase()
            );

        if (duplicate) {
            alert("Task already exists.");
            newText = oldText;
        }

        taskText.textContent = newText;
        input.replaceWith(taskText);
        saveTasks();
    }

    input.addEventListener("blur", saveEdit);

    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            saveEdit();
        }
    });
});

    

    deleteBtn.addEventListener("click", function () {

        li.style.opacity = "0";
        li.style.transform = "translateX(40px)";

        setTimeout(() => {

            li.remove();

            updateProgress();
            saveTasks();

        }, 250);

    });

    taskList.appendChild(li);

    updateProgress();
}


function addTask(e) {

    e.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") return;

    const duplicate = [...document.querySelectorAll(".task-text")]
        .some(task =>
            task.textContent.toLowerCase() === text.toLowerCase()
        );

    if (duplicate) {
        alert("Task already exists.");
        return;
    }

    createTask(text);

    taskInput.value = "";

    taskInput.focus();

    saveTasks();
}



function loadTasks() {

    taskList.innerHTML = "";

    const tasks =
        JSON.parse(localStorage.getItem("tasks")) || [];

    tasks.forEach(task => {

        createTask(task.text, task.completed);

    });

}


form.addEventListener("submit", addTask);

loadTasks();

updateProgress();