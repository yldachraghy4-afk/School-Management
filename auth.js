
const AuthDB = {
    USERS_KEY: 'users',
    SESSION_KEY: 'activeSession',

    async hashPassword(password, salt) {
        if (!window.crypto || !window.crypto.subtle) throw new Error('crypto.subtle در دسترس نیست.');
        const data = new TextEncoder().encode(salt + '::' + password);
        const buf = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    },

    getUsers() {
        try { 
            const raw = localStorage.getItem(this.USERS_KEY);
            const users = raw ? JSON.parse(raw) : [];
            return Array.isArray(users) ? users : []; 
        } catch (e) { return []; }
    },

    saveUsers(users) { localStorage.setItem(this.USERS_KEY, JSON.stringify(users)); },

    hasUsers() { 
        const users = this.getUsers();

        return Array.isArray(users) && users.length > 0; 
    },

    normalize(str) {
        return String(str || '').trim().replace(/\s+/g, ' ').replace(/ي/g, 'ی').replace(/ك/g, 'ک');
    },

    normalizeNationalCode(value) {
        return String(value || '').trim().replace(/[۰-۹٠-٩]/g, digit => {
            const fa = '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit);
            return String(fa >= 0 ? fa : '٠١٢٣٤٥٦٧٨٩'.indexOf(digit));
        });
    },

    async registerUser(firstName, lastName, password, role, extraData = {}) {
        const fn = this.normalize(firstName);
        const ln = this.normalize(lastName);

        if (!fn || !ln || !password || !role) return { ok: false, message: 'همه فیلدهای اصلی را پر کنید.' };
        if (!['admin', 'student', 'parent'].includes(role)) return { ok: false, message: 'نقش معتبر نیست.' };
        if (role === 'student' || role === 'parent') {
            const key = role === 'student' ? 'nationalCode' : 'childNationalCode';
            extraData = { [key]: this.normalizeNationalCode(extraData[key]) };
            if (!/^\d{10}$/.test(extraData[key])) return { ok: false, message: 'کد ملی باید ۱۰ رقم باشد.' };
        } else { extraData = {}; }
        if (password.length < 6) return { ok: false, message: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' };

        const users = this.getUsers();
        if (role === 'admin' && users.some(u => u.role === 'admin')) return { ok: false, message: 'حساب مدیر قبلاً ساخته شده است.' };
        if (role === 'student' && users.some(u => u.role === 'student' && this.normalizeNationalCode(u.nationalCode) === extraData.nationalCode)) return { ok: false, message: 'این کد ملی قبلاً ثبت شده است.' };
        const dup = users.some(u => this.normalize(u.firstName) === fn && this.normalize(u.lastName) === ln);
        if (dup) return { ok: false, message: 'کاربری با این نام و نام خانوادگی قبلاً ثبت‌نام کرده است.' };

        const salt = crypto.randomUUID();
        const passwordHash = await this.hashPassword(password, salt);

        const newUser = {
            id: 'u_' + crypto.randomUUID(),
            firstName: fn,
            lastName: ln,
            role: role,
            salt: salt,

            passwordHash: passwordHash,
            createdAt: Date.now(),
            ...extraData
        };

        users.push(newUser);
        this.saveUsers(users);

        const session = { userId: newUser.id, role: newUser.role, firstName: newUser.firstName, lastName: newUser.lastName, loginAt: Date.now() };
        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));

        return { ok: true, session };
    },


    async login(firstName, lastName, password, role) {
        const fn = this.normalize(firstName);
        const ln = this.normalize(lastName);

        if (!fn || !ln || !password || !role) return { ok: false, message: 'همه فیلدها را کامل پر کنید.' };

        const users = this.getUsers();
        const candidates = users.filter(u => this.normalize(u.firstName) === fn && this.normalize(u.lastName) === ln);

        if (candidates.length === 0) return { ok: false, message: 'کاربری با این مشخصات یافت نشد.' };

        let matched = null;

        for (const u of candidates) {
            const h = await this.hashPassword(password, u.salt);
            if (h === u.passwordHash) { matched = u; break; }
        }

        if (!matched) return { ok: false, message: 'رمز عبور نادرست است.' };
        if (matched.role !== role) return { ok: false, message: 'نقش انتخابی با حساب شما مطابقت ندارد.' };

        const session = { userId: matched.id, role: matched.role, firstName: matched.firstName, lastName: matched.lastName, loginAt: Date.now() };
        sessionStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
        localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));

        return { ok: true, session };
    },

    getSession() {
        const raw = sessionStorage.getItem(this.SESSION_KEY) || localStorage.getItem(this.SESSION_KEY);
        if (!raw) return null;
        try { return JSON.parse(raw); } catch (e) { return null; }
    },

    getCurrentUser() {
        const session = this.getSession();
        if (!session) return null;
        const users = this.getUsers();

        return users.find(u => u.id === session.userId) || null;
    },

    logout() {
        sessionStorage.removeItem(this.SESSION_KEY);
        localStorage.removeItem(this.SESSION_KEY);
    },

    requireRole(requiredRole, redirectTo = 'index.html') {
        const session = this.getSession();
        const user = this.getCurrentUser();
        if (!session || !user) { this.logout(); window.location.replace(redirectTo); return null; }
        if (session.role !== requiredRole || user.role !== requiredRole) { this.logout(); window.location.replace(redirectTo); return null; }
        return session;
    }
};
