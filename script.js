// DOM 요소 선택
const todoInput = document.getElementById('todo-input');
const todoDate = document.getElementById('todo-date');
const addButton = document.getElementById('add-button');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');

// 현재 날짜를 기본값으로 설정
const today = new Date();
const formattedDate = today.toISOString().substr(0, 10);
todoDate.value = formattedDate;

// 로컬 스토리지에서 할 일 목록 불러오기
let todos = JSON.parse(localStorage.getItem('todos')) || [];

// 현재 필터 상태
let currentFilter = 'all';

// 페이지 로드 시 애니메이션 효과
document.addEventListener('DOMContentLoaded', () => {
    // 웰컴 토스트 메시지 표시
    showWelcomeToast();
});

// 웰컴 토스트 메시지
function showWelcomeToast() {
    const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
    });
    
    Toast.fire({
        icon: 'success',
        title: '할 일 관리 앱에 오신 것을 환영합니다!'
    });
}

// 할 일 목록 렌더링
function renderTodos() {
    // 필터링된 할 일 목록 가져오기
    const filteredTodos = filterTodos(currentFilter);
    
    // 할 일 목록 초기화
    todoList.innerHTML = '';
    
    // 할 일이 없는 경우 메시지 표시
    if (filteredTodos.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'empty-list';
        emptyMessage.innerHTML = `
            <i class="far fa-clipboard"></i>
            <p>${currentFilter === 'all' ? '할 일이 없습니다.' : currentFilter === 'active' ? '진행 중인 할 일이 없습니다.' : '완료된 할 일이 없습니다.'}</p>
            <small>새로운 할 일을 추가해보세요!</small>
        `;
        todoList.appendChild(emptyMessage);
        return;
    }
    
    // 할 일 목록 렌더링
    filteredTodos.forEach((todo) => {
        const todoItem = document.createElement('li');
        todoItem.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center', 'todo-item-enter');
        
        if (todo.completed) {
            todoItem.classList.add('completed');
        }
        
        // 날짜 포맷팅
        const formattedDate = formatDate(todo.date);
        
        todoItem.innerHTML = `
            <div class="todo-content">
                <div class="todo-text">${todo.text}</div>
                <div class="todo-date">
                    <i class="far fa-calendar-alt me-1"></i>${formattedDate}
                </div>
            </div>
            <div class="todo-actions">
                <button class="complete-btn" onclick="toggleComplete(${todo.id})" data-bs-toggle="tooltip" title="${todo.completed ? '완료 취소' : '완료로 표시'}">
                    <i class="fas ${todo.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="delete-btn" onclick="confirmDelete(${todo.id})" data-bs-toggle="tooltip" title="삭제">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </div>
        `;
        
        todoList.appendChild(todoItem);
    });
    
    // 툴팁 초기화
    initTooltips();
}

// 툴팁 초기화
function initTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl, {
            placement: 'top',
            delay: { show: 500, hide: 100 }
        });
    });
}

// 날짜 포맷팅 함수
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' };
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', options);
}

// 할 일 필터링
function filterTodos(filter) {
    switch (filter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

// 할 일 추가
function addTodo() {
    const text = todoInput.value.trim();
    const date = todoDate.value;
    
    if (text === '') {
        Swal.fire({
            icon: 'warning',
            title: '입력 오류',
            text: '할 일을 입력해주세요!',
            confirmButtonColor: '#4361ee'
        });
        return;
    }
    
    const newTodo = {
        id: Date.now(),
        text: text,
        date: date,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    // 애니메이션과 함께 할 일 추가
    todos.unshift(newTodo); // 새 할 일을 목록 맨 위에 추가
    saveTodos();
    
    // 입력 필드 초기화
    todoInput.value = '';
    
    // 필터가 '완료'인 경우 '전체'로 변경
    if (currentFilter === 'completed') {
        changeFilter('all');
    } else {
        renderTodos();
    }
    
    // 성공 메시지 표시
    showSuccessToast('할 일이 추가되었습니다!');
}

// 할 일 완료 상태 토글
function toggleComplete(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            const updatedTodo = { ...todo, completed: !todo.completed };
            
            // 완료/미완료 상태 변경 메시지
            const message = updatedTodo.completed ? 
                '할 일을 완료했습니다! 🎉' : 
                '할 일을 다시 진행 중으로 변경했습니다.';
            
            showSuccessToast(message);
            return updatedTodo;
        }
        return todo;
    });
    
    saveTodos();
    renderTodos();
}

// 할 일 삭제 확인
function confirmDelete(id) {
    const todo = todos.find(t => t.id === id);
    
    Swal.fire({
        title: '정말 삭제하시겠습니까?',
        html: `<strong>${todo.text}</strong><br><small>${formatDate(todo.date)}</small>`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#f72585',
        cancelButtonColor: '#6c757d',
        confirmButtonText: '삭제',
        cancelButtonText: '취소',
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            deleteTodo(id);
        }
    });
}

// 할 일 삭제
function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    renderTodos();
    
    // 삭제 메시지 표시
    showSuccessToast('할 일이 삭제되었습니다.');
}

// 성공 토스트 메시지
function showSuccessToast(message) {
    const Toast = Swal.mixin({
        toast: true,
        position: 'bottom-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.addEventListener('mouseenter', Swal.stopTimer);
            toast.addEventListener('mouseleave', Swal.resumeTimer);
        }
    });
    
    Toast.fire({
        icon: 'success',
        title: message
    });
}

// 로컬 스토리지에 할 일 목록 저장
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 필터 변경
function changeFilter(filter) {
    currentFilter = filter;
    
    // 활성 필터 버튼 스타일 변경
    filterButtons.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    
    renderTodos();
}

// 모든 할 일 지우기 (추가 기능)
function clearAllTodos() {
    if (todos.length === 0) {
        Swal.fire({
            icon: 'info',
            title: '알림',
            text: '삭제할 할 일이 없습니다.',
            confirmButtonColor: '#4361ee'
        });
        return;
    }
    
    Swal.fire({
        title: '모든 할 일을 삭제하시겠습니까?',
        text: '이 작업은 되돌릴 수 없습니다!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#f72585',
        cancelButtonColor: '#6c757d',
        confirmButtonText: '삭제',
        cancelButtonText: '취소'
    }).then((result) => {
        if (result.isConfirmed) {
            todos = [];
            saveTodos();
            renderTodos();
            
            Swal.fire({
                icon: 'success',
                title: '삭제 완료',
                text: '모든 할 일이 삭제되었습니다.',
                confirmButtonColor: '#4361ee'
            });
        }
    });
}

// 키보드 이벤트 처리
todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTodo();
    }
});

// 이벤트 리스너
addButton.addEventListener('click', addTodo);

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        changeFilter(btn.dataset.filter);
    });
});

// 전역 함수로 만들기 (HTML에서 onclick으로 접근하기 위함)
window.toggleComplete = toggleComplete;
window.confirmDelete = confirmDelete;
window.clearAllTodos = clearAllTodos;

// 초기 렌더링
renderTodos();
