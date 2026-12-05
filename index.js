
document.addEventListener('DOMContentLoaded', () => {
    const modal = document.getElementById('loginModal');
    const form = document.getElementById('loginForm');
    const errorBox = document.getElementById('loginError');
    const roleButtons = document.querySelectorAll('.role-option');

    const closeBtn = document.getElementById('closeModal');
    const triggers = document.querySelectorAll('.login-trigger');
    const titleEl = document.getElementById('loginTitle');
    const hintEl = document.getElementById('modalHint');
    const submitText = form ? form.querySelector('button[type="submit"] span') : null;
    
    const tabLogin = document.getElementById('tabLogin');
    const tabRegister = document.getElementById('tabRegister');
    
    const extraFields = document.getElementById('extraFields');
    const fieldStudentNc = document.getElementById('fieldStudentNc');
    const fieldParentChildNc = document.getElementById('fieldParentChildNc');

    let selectedRole = null;
    let actionMode = 'login';

    if (!modal || !form || !errorBox) return;

    function setError(msg) { errorBox.textContent = msg; errorBox.classList.add('show'); }
    function clearError() { errorBox.textContent = ''; errorBox.classList.remove('show'); }
    
    function setRole(role) {
        selectedRole = role;
        roleButtons.forEach(btn => btn.classList.toggle('selected', btn.dataset.role === role));
        updateExtraFields();
    }


    function updateExtraFields() {
        if (actionMode === 'register' && selectedRole === 'student') {
            extraFields.classList.remove('hidden');
            fieldStudentNc.classList.remove('hidden');
            fieldParentChildNc.classList.add('hidden');
        } else if (actionMode === 'register' && selectedRole === 'parent') {
            extraFields.classList.remove('hidden');
            fieldParentChildNc.classList.remove('hidden');
            fieldStudentNc.classList.add('hidden');
        } else {

            extraFields.classList.add('hidden');
            fieldStudentNc.classList.add('hidden');
            fieldParentChildNc.classList.add('hidden');
        }
    }

    function setMode(mode) {
        actionMode = mode;

        if (mode === 'login') {
            tabLogin.className = 'flex-1 py-2 text-sm font-bold rounded-lg transition-all bg-card-bg text-brown-dark shadow-sm';
            tabRegister.className = 'flex-1 py-2 text-sm font-bold rounded-lg transition-all text-brown-medium hover:text-brown-dark';
            if (titleEl) titleEl.textContent = 'ورود به سامانه';
            if (hintEl) hintEl.textContent  = 'نام، نام خانوادگی و رمز خود را وارد کنید.';
            if (submitText) submitText.textContent = 'ورود';
        } else {
            tabRegister.className = 'flex-1 py-2 text-sm font-bold rounded-lg transition-all bg-card-bg text-brown-dark shadow-sm';

            tabLogin.className = 'flex-1 py-2 text-sm font-bold rounded-lg transition-all text-brown-medium hover:text-brown-dark';
            if (titleEl) titleEl.textContent = 'ثبت‌نام در سامانه';
            if (hintEl) hintEl.textContent  = 'برای ساخت حساب جدید، اطلاعات زیر را کامل کنید.';
            if (submitText) submitText.textContent = 'ثبت‌نام و ورود';
        }
        updateExtraFields();
    }

    function openModal(role) {
        clearError();
        form.reset();
        
        const isSystemEmpty = !AuthDB.hasUsers();
        const adminExists = AuthDB.getUsers().some(u => u.role === 'admin');


        if (isSystemEmpty) {
            document.getElementById('authTabs').style.display = 'none';
            if (titleEl) titleEl.textContent = 'ثبت‌نام مدیر (اولین راه‌اندازی)';
            if (hintEl) hintEl.textContent  = 'این اولین بار است که سامانه راه‌اندازی می‌شود. حساب مدیر را بسازید.';

            if (submitText) submitText.textContent = 'ثبت‌نام و ورود';
            selectedRole = 'admin';
            actionMode = 'register';
            setRole('admin');

            roleButtons.forEach(btn => {
                btn.disabled = btn.dataset.role !== 'admin';
                btn.classList.toggle('opacity-40', btn.disabled);
                btn.classList.toggle('cursor-not-allowed', btn.disabled);
            });
        } else if (role === 'admin') {
            document.getElementById('authTabs').style.display = 'none'; // دکمه ثبت‌نام مخفی میشه

            if (titleEl) titleEl.textContent = 'ورود به پنل مدیر';
            if (hintEl) hintEl.textContent  = 'حساب مدیر قبلاً ساخته شده است. لطفاً وارد شوید.';
            if (submitText) submitText.textContent = 'ورود';
            selectedRole = 'admin';
            actionMode = 'login'; 
            setRole('admin');

            updateExtraFields();

            roleButtons.forEach(btn => { btn.disabled = false; btn.classList.remove('opacity-40', 'cursor-not-allowed'); });
        } else {
            document.getElementById('authTabs').style.display = 'flex';
            setMode('login');

            setRole(role);
            roleButtons.forEach(btn => { btn.disabled = false; btn.classList.remove('opacity-40', 'cursor-not-allowed'); });
        }

        modal.classList.add('active');
        const firstInput = document.getElementById('firstName');
        if (firstInput) firstInput.focus();
    }

    function closeModal() { modal.classList.remove('active'); clearError(); }

    triggers.forEach(t => {
        t.addEventListener('click', (e) => {
            e.preventDefault();
            openModal(t.dataset.role);

        });
    });

    if (tabLogin) tabLogin.addEventListener('click', () => { clearError(); setMode('login'); });
    if (tabRegister) tabRegister.addEventListener('click', () => {
        if (selectedRole === 'admin') {
            setError('حساب مدیر قبلاً ساخته شده است. فقط می‌توانید وارد شوید.');
            return;
        }
        clearError();
        setMode('register');
    });

    roleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.disabled) return;
            setRole(btn.dataset.role);
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('active')) closeModal(); });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearError();

        const firstName = document.getElementById('firstName').value;
        const lastName = document.getElementById('lastName').value;
        const password = document.getElementById('password').value;

        if (!selectedRole) { setError('لطفاً نقش کاربری خود را انتخاب کنید.'); return; }

        let result;
        try {
            if (actionMode === 'register') {

                let extraData = {};
                if (selectedRole === 'student') {
                    const nc = document.getElementById('nationalCode').value;
                    if (!nc) { setError('لطفاً کد ملی دانش‌آموز را وارد کنید.'); return; }
                    extraData.nationalCode = nc;
                    extraData.grade = 'دهم';
                    extraData.className = '۱۰۱';
                } else if (selectedRole === 'parent') {
                    const childNc = document.getElementById('childNationalCode').value;
                    if (!childNc) { setError('لطفاً کد ملی فرزند خود را وارد کنید.'); return; }
                    extraData.childNationalCode = childNc;
                }
                result = await AuthDB.registerUser(firstName, lastName, password, selectedRole, extraData);
            } else {
                result = await AuthDB.login(firstName, lastName, password, selectedRole);
            }
        } catch (err) {
            console.error(err);
            setError('خطای غیرمنتظره رخ داد.');
            return;

        }

        if (!result || !result.ok) {
            setError(result?.message || 'خطای نامشخص');
            return;
        }

        const routes = { admin: 'school.html', student: 'student.html', parent: 'parent.html' };
        window.location.href = routes[selectedRole];
    });
});
