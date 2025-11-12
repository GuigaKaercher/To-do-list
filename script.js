// Função para alternar entre os modos claro e escuro
function toggleDarkMode() {
    const body = document.body;
    const themeText = document.querySelector('.theme-text');
    
    // Alterna a classe dark-mode no body
    body.classList.toggle('dark-mode');
    
    // Atualiza o texto do botão
    const isDarkMode = body.classList.contains('dark-mode');
    themeText.textContent = isDarkMode ? 'Modo Dark' : 'Modo Light';
    
    // Salva a preferência no localStorage
    localStorage.setItem('darkMode', isDarkMode);
}

// Carrega as tarefas salvas ao iniciar
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    highlightToday();
    
    // Verifica se o usuário já tem uma preferência salva
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const body = document.body;
    const themeText = document.querySelector('.theme-text');
    
    // Aplica o tema salvo
    if (savedDarkMode) {
        body.classList.add('dark-mode');
        themeText.textContent = 'Modo Dark';
    }
    
    // Adiciona o evento de clique ao botão
    document.getElementById('themeToggle').addEventListener('click', toggleDarkMode);
});

// Adiciona evento de tecla Enter no input
document.getElementById('taskInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

function addTask() {
    const taskInput = document.getElementById('taskInput');
    const taskDay = document.getElementById('taskDay');
    const taskText = taskInput.value.trim();
    
    if (taskText === '') return;
    
    const taskList = document.getElementById(`${taskDay.value}-tasks`);
    
    // Cria o elemento da tarefa
    const li = document.createElement('li');
    
    // Lê a prioridade selecionada
    const taskPriority = document.getElementById('taskPriority');
    const priorityValue = taskPriority ? taskPriority.value : 'media';

    // Lê a categoria selecionada
    const taskCategory = document.getElementById('taskCategory');
    const categoryValue = taskCategory ? taskCategory.value : 'pessoal';

    // Mapa de categorias com ícones e nomes
    const categoryMap = {
        'trabalho': { icon: '🏢', name: 'Trabalho' },
        'estudos': { icon: '📚', name: 'Estudos' },
        'pessoal': { icon: '🏠', name: 'Pessoal' },
        'compras': { icon: '🛒', name: 'Compras' },
        'saude': { icon: '💪', name: 'Saúde' },
        'outros': { icon: '🎯', name: 'Outros' }
    };

    // Cria o badge de categoria
    const categoryBadge = document.createElement('span');
    categoryBadge.className = `category-badge category-${categoryValue}`;
    categoryBadge.textContent = `${categoryMap[categoryValue].icon} ${categoryMap[categoryValue].name}`;

    // Cria o badge de prioridade
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `priority-badge priority-${priorityValue}`;
    priorityBadge.textContent = priorityValue === 'alta' ? 'Alta' : priorityValue === 'baixa' ? 'Baixa' : 'Média';

    // Cria o texto da tarefa
    const taskSpan = document.createElement('span');
    taskSpan.className = 'task-text';
    taskSpan.textContent = taskText;

    // Armazena a prioridade e categoria no elemento da tarefa
    li.dataset.priority = priorityValue;
    li.dataset.category = categoryValue;
    
    // Cria o botão de deletar com ícone SVG
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
    `;
    deleteBtn.onclick = function(e) {
        e.stopPropagation(); // Impede que o clique no botão marque a tarefa como concluída
        li.remove();
        saveTasks();
    };
    
    // Adiciona evento de clique para marcar como concluído (ignora quando editando)
    li.onclick = function() {
        if (li.dataset.editing === 'true') return;
        li.classList.toggle('completed');
        saveTasks();
    };

    // Duplo clique para editar texto, prioridade e categoria
    li.ondblclick = function(e) {
        e.stopPropagation();
        if (li.dataset.editing === 'true') return;
        startEdit(li);
    };
    
    // Adiciona os elementos ao li (categoria, prioridade, texto e botão excluir)
    li.appendChild(categoryBadge);
    li.appendChild(priorityBadge);
    li.appendChild(taskSpan);
    li.appendChild(deleteBtn);
    
    // Adiciona a tarefa à lista do dia correspondente
    taskList.appendChild(li);
    
    // Salva as tarefas
    saveTasks();
    
    // Limpa o input
    taskInput.value = '';
    
    // Mantém o foco no input
    taskInput.focus();
}

// Inicia edição inline da tarefa
function startEdit(li) {
    li.dataset.editing = 'true';

    const categoryBadge = li.querySelector('.category-badge');
    const priorityBadge = li.querySelector('.priority-badge');
    const taskSpan = li.querySelector('.task-text');
    const deleteBtn = li.querySelector('.delete-btn');

    const currentText = taskSpan ? taskSpan.textContent : '';
    const currentPriority = li.dataset.priority || 'media';
    const currentCategory = li.dataset.category || 'pessoal';

    // Esconde elementos atuais durante a edição
    if (categoryBadge) categoryBadge.style.display = 'none';
    if (priorityBadge) priorityBadge.style.display = 'none';
    if (taskSpan) taskSpan.style.display = 'none';
    if (deleteBtn) deleteBtn.style.display = 'none';

    // Container do editor
    const editor = document.createElement('div');
    editor.className = 'task-editor';
    editor.style.display = 'flex';
    editor.style.gap = '6px';
    editor.style.alignItems = 'center';
    editor.style.flexWrap = 'wrap';
    editor.style.width = '100%';

    // Input de texto
    const textInput = document.createElement('input');
    textInput.type = 'text';
    textInput.value = currentText;
    textInput.style.flex = '1';
    textInput.style.minWidth = '160px';

    // Select de prioridade
    const prioritySelect = document.createElement('select');
    prioritySelect.innerHTML = `
        <option value="alta">Alta</option>
        <option value="media">Média</option>
        <option value="baixa">Baixa</option>
    `;
    prioritySelect.value = currentPriority;

    // Select de categoria
    const categorySelect = document.createElement('select');
    categorySelect.innerHTML = `
        <option value="trabalho">🏢 Trabalho</option>
        <option value="estudos">📚 Estudos</option>
        <option value="pessoal">🏠 Pessoal</option>
        <option value="compras">🛒 Compras</option>
        <option value="saude">💪 Saúde</option>
        <option value="outros">🎯 Outros</option>
    `;
    categorySelect.value = currentCategory;

    // Botões
    const saveBtn = document.createElement('button');
    saveBtn.textContent = 'Salvar';
    saveBtn.type = 'button';

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.type = 'button';

    editor.appendChild(textInput);
    editor.appendChild(prioritySelect);
    editor.appendChild(categorySelect);
    editor.appendChild(saveBtn);
    editor.appendChild(cancelBtn);

    li.insertBefore(editor, li.firstChild);

    // Mapa de categorias para texto com ícone
    const categoryMap = {
        'trabalho': { icon: '🏢', name: 'Trabalho' },
        'estudos': { icon: '📚', name: 'Estudos' },
        'pessoal': { icon: '🏠', name: 'Pessoal' },
        'compras': { icon: '🛒', name: 'Compras' },
        'saude': { icon: '💪', name: 'Saúde' },
        'outros': { icon: '🎯', name: 'Outros' }
    };

    function applyAndClose() {
        const newText = textInput.value.trim();
        const newPriority = prioritySelect.value;
        const newCategory = categorySelect.value;

        if (newText !== '' && taskSpan) {
            taskSpan.textContent = newText;
        }

        // Atualiza dataset
        li.dataset.priority = newPriority;
        li.dataset.category = newCategory;

        // Atualiza badge de prioridade (classe e texto)
        if (priorityBadge) {
            priorityBadge.className = `priority-badge priority-${newPriority}`;
            priorityBadge.textContent = newPriority === 'alta' ? 'Alta' : newPriority === 'baixa' ? 'Baixa' : 'Média';
        }

        // Atualiza badge de categoria (classe e texto com ícone)
        if (categoryBadge) {
            categoryBadge.className = `category-badge category-${newCategory}`;
            categoryBadge.textContent = `${categoryMap[newCategory].icon} ${categoryMap[newCategory].name}`;
        }

        // Remove editor e restaura exibição
        if (editor && editor.parentNode === li) li.removeChild(editor);
        if (categoryBadge) categoryBadge.style.display = '';
        if (priorityBadge) priorityBadge.style.display = '';
        if (taskSpan) taskSpan.style.display = '';
        if (deleteBtn) deleteBtn.style.display = '';

        li.dataset.editing = 'false';
        saveTasks();
    }

    function cancelAndClose() {
        if (editor && editor.parentNode === li) li.removeChild(editor);
        if (categoryBadge) categoryBadge.style.display = '';
        if (priorityBadge) priorityBadge.style.display = '';
        if (taskSpan) taskSpan.style.display = '';
        if (deleteBtn) deleteBtn.style.display = '';
        li.dataset.editing = 'false';
    }

    // Eventos
    saveBtn.onclick = function(e) { e.stopPropagation(); applyAndClose(); };
    cancelBtn.onclick = function(e) { e.stopPropagation(); cancelAndClose(); };

    textInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { e.preventDefault(); applyAndClose(); }
        if (e.key === 'Escape') { e.preventDefault(); cancelAndClose(); }
    });

    // Salva ao mudar selects com Enter focado no input não é ideal; manter por botão/Enter
    prioritySelect.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { e.preventDefault(); applyAndClose(); }
        if (e.key === 'Escape') { e.preventDefault(); cancelAndClose(); }
    });
    categorySelect.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') { e.preventDefault(); applyAndClose(); }
        if (e.key === 'Escape') { e.preventDefault(); cancelAndClose(); }
    });

    // Foco no texto
    textInput.focus();
}

function saveTasks() {
    const tasks = {};
    const days = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
    
    days.forEach(day => {
        const dayTasks = [];
        const dayList = document.getElementById(`${day}-tasks`);
        dayList.querySelectorAll('li').forEach(task => {
            dayTasks.push({
                text: task.querySelector('.task-text') ? task.querySelector('.task-text').textContent : task.querySelector('span').textContent,
                completed: task.classList.contains('completed'),
                priority: task.dataset.priority || 'media',
                category: task.dataset.category || 'pessoal'
            });
        });
        tasks[day] = dayTasks;
    });
    
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        const tasks = JSON.parse(savedTasks);
        for (const [day, dayTasks] of Object.entries(tasks)) {
            dayTasks.forEach(task => {
                const taskInput = document.getElementById('taskInput');
                const taskDay = document.getElementById('taskDay');
                const taskPriority = document.getElementById('taskPriority');
                const taskCategory = document.getElementById('taskCategory');
                
                // Define o dia correto
                taskDay.value = day;
                
                // Define a prioridade correta (padrão: média)
                if (taskPriority) taskPriority.value = task.priority || 'media';
                
                // Define a categoria correta (padrão: pessoal)
                if (taskCategory) taskCategory.value = task.category || 'pessoal';
                
                // Adiciona a tarefa
                taskInput.value = task.text;
                addTask();
                
                // Marca como concluída se necessário
                const taskList = document.getElementById(`${day}-tasks`);
                const lastTask = taskList.lastChild;
                if (task.completed && lastTask) {
                    lastTask.classList.add('completed');
                }
                
                taskInput.value = '';
            });
        }
    }
}

// Destacar o dia atual
function highlightToday() {
    const days = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
    const today = new Date().getDay(); // 0 = Domingo, 1 = Segunda, etc.
    const todayElement = document.querySelector(`[data-day="${days[today]}"]`);
    if (todayElement) {
        // Removendo o destaque automático do dia atual
    }
}