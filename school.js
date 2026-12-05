/* School administration logic. Shared storage contract: students, teachers, classes,
   grades, notices, payments, messages, users, activeSession. */
(() => {
  'use strict';

  const KEYS = ['students', 'teachers', 'classes', 'grades', 'notices', 'payments', 'messages'];
  const $ = (id) => document.getElementById(id);
  const todayISO = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
  const toLatinDigits = (value) => String(value ?? '').replace(/[۰-۹٠-٩]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) >= 0 ? String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)) : String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
  const toFa = (value) => new Intl.NumberFormat('fa-IR').format(Number(value) || 0);
  const money = (value) => `${toFa(value)} تومان`;
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const uid = (prefix) => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  const safeArray = (key) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error(`مقدار ذخیره‌شده ${key} قابل خواندن نیست:`, error);
      return [];
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`ذخیره ${key} انجام نشد:`, error);
      alert('ذخیره اطلاعات انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.');
      return false;
    }
  };
  const getData = () => Object.fromEntries(KEYS.map((key) => [key, safeArray(key)]));
  let data = {};

  // Demo records are inserted only when a key does not exist. Existing user data is never cleared or replaced.
  const demo = {
    classes: [
      { id: 'cls_7a', name: 'هفتم الف', grade: 'هفتم', teacherIds: ['tch_maryam'] },
      { id: 'cls_7b', name: 'هفتم ب', grade: 'هفتم', teacherIds: ['tch_hassan'] },
      { id: 'cls_8a', name: 'هشتم الف', grade: 'هشتم', teacherIds: ['tch_narges'] },
      { id: 'cls_8b', name: 'هشتم ب', grade: 'هشتم', teacherIds: ['tch_akbar'] },
      { id: 'cls_9a', name: 'نهم الف', grade: 'نهم', teacherIds: ['tch_leila'] },
      { id: 'cls_9b', name: 'نهم ب', grade: 'نهم', teacherIds: ['tch_leila'] }
    ],
    teachers: [
      { id: 'tch_maryam', firstName: 'مریم', lastName: 'صادقی', personnelCode: '14001', phone: 'ثبت نشده', subject: 'ریاضی', classIds: ['cls_7a'], status: 'فعال' },
      { id: 'tch_hassan', firstName: 'حسن', lastName: 'عباسی', personnelCode: '14002', phone: 'ثبت نشده', subject: 'علوم', classIds: ['cls_7b'], status: 'فعال' },
      { id: 'tch_narges', firstName: 'نرگس', lastName: 'قاسمی', personnelCode: '14003', phone: 'ثبت نشده', subject: 'ادبیات', classIds: ['cls_8a'], status: 'مرخصی' },
      { id: 'tch_akbar', firstName: 'اکبر', lastName: 'مرادی', personnelCode: '14004', phone: 'ثبت نشده', subject: 'زبان انگلیسی', classIds: ['cls_8b'], status: 'فعال' },
      { id: 'tch_leila', firstName: 'لیلا', lastName: 'شریفی', personnelCode: '14005', phone: 'ثبت نشده', subject: 'مطالعات اجتماعی', classIds: ['cls_9a', 'cls_9b'], status: 'فعال' }
    ],
    students: [
      { id: 'stu_40123456', firstName: 'علی', lastName: 'رضایی', nationalId: '', studentCode: '40123456', grade: 'هفتم', classId: 'cls_7a', status: 'فعال', tuitionTotal: 15000000 },
      { id: 'stu_40123457', firstName: 'زهرا', lastName: 'محمدی', nationalId: '', studentCode: '40123457', grade: 'هفتم', classId: 'cls_7b', status: 'فعال', tuitionTotal: 15000000 },
      { id: 'stu_40123458', firstName: 'محمد', lastName: 'حسینی', nationalId: '', studentCode: '40123458', grade: 'هشتم', classId: 'cls_8a', status: 'غیرفعال', tuitionTotal: 16000000 },
      { id: 'stu_40123459', firstName: 'فاطمه', lastName: 'کریمی', nationalId: '', studentCode: '40123459', grade: 'هشتم', classId: 'cls_8b', status: 'فعال', tuitionTotal: 16000000 },
      { id: 'stu_40123460', firstName: 'رضا', lastName: 'احمدی', nationalId: '', studentCode: '40123460', grade: 'نهم', classId: 'cls_9a', status: 'فعال', tuitionTotal: 17000000 },
      { id: 'stu_40123461', firstName: 'سارا', lastName: 'نوری', nationalId: '', studentCode: '40123461', grade: 'نهم', classId: 'cls_9b', status: 'غیرفعال', tuitionTotal: 17000000 }
    ],
    grades: [
      { id: 'grd_demo_1', studentId: 'stu_40123456', subject: 'ریاضی', score: 18.5, date: todayISO() },
      { id: 'grd_demo_2', studentId: 'stu_40123457', subject: 'علوم', score: 17, date: todayISO() },
      { id: 'grd_demo_3', studentId: 'stu_40123458', subject: 'ادبیات', score: 15.25, date: todayISO() },
      { id: 'grd_demo_4', studentId: 'stu_40123459', subject: 'زبان انگلیسی', score: 19, date: todayISO() },
      { id: 'grd_demo_5', studentId: 'stu_40123460', subject: 'مطالعات اجتماعی', score: 16, date: todayISO() },
      { id: 'grd_demo_6', studentId: 'stu_40123461', subject: 'ریاضی', score: 20, date: todayISO() }
    ],
    notices: [
      { id: 'ntc_demo_1', title: 'آزمون میان‌ترم', text: 'آزمون میان‌ترم پایه هفتم تا نهم طبق برنامه آموزشی برگزار می‌شود.', date: '2026-12-06' },
      { id: 'ntc_demo_2', title: 'جلسه اولیا و مربیان', text: 'زمان و محل برگزاری جلسه از طریق پیامک به اولیا اطلاع‌رسانی خواهد شد.', date: '2026-12-08' },
      { id: 'ntc_demo_3', title: 'اردوی علمی', text: 'جزئیات اردوی علمی پایه هشتم پس از نهایی‌شدن برنامه اعلام می‌شود.', date: '2026-12-10' }
    ],
    payments: [
      { id: 'pay_demo_1', studentId: 'stu_40123456', amount: 15000000, date: todayISO(), note: 'تسویه کامل شهریه' },
      { id: 'pay_demo_2', studentId: 'stu_40123457', amount: 9000000, date: todayISO(), note: 'قسط اول' },
      { id: 'pay_demo_3', studentId: 'stu_40123459', amount: 16000000, date: todayISO(), note: 'تسویه کامل شهریه' },
      { id: 'pay_demo_4', studentId: 'stu_40123460', amount: 5000000, date: todayISO(), note: 'پیش‌پرداخت' }
    ],
    messages: [
      { id: 'msg_demo_1', senderId: 'parent_01', senderName: 'والد علی رضایی', senderRole: 'parent', recipientId: 'admin', recipientName: 'مدیر مدرسه', recipientRole: 'admin', title: 'پیگیری وضعیت درسی', text: 'سلام، لطفاً درباره وضعیت درسی فرزندم راهنمایی بفرمایید.', date: todayISO(), replyTo: null, status: 'خوانده‌نشده' },
      { id: 'msg_demo_2', senderId: 'parent_02', senderName: 'والد زهرا محمدی', senderRole: 'parent', recipientId: 'admin', recipientName: 'مدیر مدرسه', recipientRole: 'admin', title: 'سؤال درباره شهریه', text: 'برای پرداخت قسط بعدی شهریه چه زمانی مناسب است؟', date: todayISO(), replyTo: null, status: 'خوانده‌نشده' }
    ]
  };

  function seedMissingKeys() {
    for (const key of KEYS) {
      if (localStorage.getItem(key) === null) save(key, demo[key] || []);
    }
  }
  function sync() { data = getData(); }
  function persist(key) { if (save(key, data[key])) return true; sync(); return false; }
  function studentName(student) { return `${student?.firstName || student?.name || ''} ${student?.lastName || ''}`.trim() || 'دانش‌آموز بدون نام'; }
  function teacherName(teacher) { return `${teacher?.firstName || teacher?.name || ''} ${teacher?.lastName || ''}`.trim() || 'معلم بدون نام'; }
  function findStudent(id) { return data.students.find((item) => item.id === id); }
  function findTeacher(id) { return data.teachers.find((item) => item.id === id); }
  function findClass(id) { return data.classes.find((item) => item.id === id); }
  function classNameFor(student) { return findClass(student?.classId)?.name || student?.className || 'بدون کلاس'; }
  function studentAverage(id) {
    const scores = data.grades.filter((grade) => grade.studentId === id).map((grade) => Number(grade.score)).filter(Number.isFinite);
    return scores.length ? scores.reduce((sum, score) => sum + score, 0) / scores.length : null;
  }
  function formatDate(date) {
    if (!date) return '—';
    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime()) ? String(date) : new Intl.DateTimeFormat('fa-IR').format(parsed);
  }
  function dateInput(id) { if ($(id) && !$(id).value) $(id).value = todayISO(); }
  function setText(id, value) { if ($(id)) $(id).textContent = value; }
  function optionsForStudents(selected = '') {
    return `<option value="">انتخاب دانش‌آموز</option>${data.students.map((student) => `<option value="${escapeHTML(student.id)}" ${student.id === selected ? 'selected' : ''}>${escapeHTML(studentName(student))} — ${escapeHTML(student.studentCode || '')}</option>`).join('')}`;
  }
  function optionsForClasses(selected = '', includeEmpty = true) {
    return `${includeEmpty ? '<option value="">بدون کلاس</option>' : '<option value="">انتخاب کلاس</option>'}${data.classes.map((item) => `<option value="${escapeHTML(item.id)}" ${item.id === selected ? 'selected' : ''}>${escapeHTML(item.name)} (${escapeHTML(item.grade)})</option>`).join('')}`;
  }
  function populateSelects() {
    const selectConfigs = [
      ['studentClassId', ''], ['assignmentClassId', ''], ['assignmentStudentId', 'student'],
      ['gradeStudentId', 'student'], ['reportStudentId', 'student'], ['tuitionStudentId', 'student'], ['paymentStudentId', 'student']
    ];
    selectConfigs.forEach(([id, type]) => {
      const node = $(id); if (!node) return;
      const old = node.value;
      node.innerHTML = type === 'student' ? optionsForStudents(old) : optionsForClasses(old, id !== 'assignmentClassId');
    });
    const teacherClasses = $('teacherClassIds');
    if (teacherClasses) {
      const selected = new Set(Array.from(teacherClasses.selectedOptions).map((option) => option.value));
      teacherClasses.innerHTML = data.classes.map((item) => `<option value="${escapeHTML(item.id)}" ${selected.has(item.id) ? 'selected' : ''}>${escapeHTML(item.name)}</option>`).join('');
    }
    const messageTeacher = $('messageTeacherId');
    if (messageTeacher) {
      const old = messageTeacher.value;
      messageTeacher.innerHTML = `<option value="">انتخاب معلم</option>${data.teachers.map((teacher) => `<option value="${escapeHTML(teacher.id)}" ${teacher.id === old ? 'selected' : ''}>${escapeHTML(teacherName(teacher))} — ${escapeHTML(teacher.subject || '')}</option>`).join('')}`;
    }
  }
  function updateStats() {
    setText('statStudents', toFa(data.students.length));
    setText('statTeachers', toFa(data.teachers.length));
    setText('statClasses', toFa(data.classes.length));
  }
  function emptyRow(columns, message = 'موردی برای نمایش وجود ندارد.') { return `<tr><td class="school-admin-empty" colspan="${columns}">${escapeHTML(message)}</td></tr>`; }

  function renderStudents() {
    const query = ($('studentSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const rows = data.students.filter((student) => [studentName(student), student.nationalId, student.studentCode, student.grade, classNameFor(student)].join(' ').toLocaleLowerCase('fa').includes(query));
    const body = $('studentsTableBody'); if (!body) return;
    body.innerHTML = rows.length ? rows.map((student) => {
      const average = studentAverage(student.id);
      return `<tr>
        <td><button class="school-admin-table-name" type="button" data-action="student-details" data-id="${escapeHTML(student.id)}">${escapeHTML(studentName(student))}</button></td>
        <td>${escapeHTML(student.studentCode || '—')}</td><td>${escapeHTML(student.grade || '—')} / ${escapeHTML(classNameFor(student))}</td>
        <td>${average === null ? 'ثبت نشده' : toFa(average.toFixed(2))}</td><td>${escapeHTML(student.status || 'فعال')}</td>
        <td><div class="school-admin-row-actions"><button class="school-btn" type="button" data-action="edit-student" data-id="${escapeHTML(student.id)}">ویرایش</button><button class="school-btn school-btn-danger" type="button" data-action="delete-student" data-id="${escapeHTML(student.id)}">حذف</button></div></td>
      </tr>`;
    }).join('') : emptyRow(6);
  }
  function showStudentDetails(id) {
    const student = findStudent(id); const box = $('studentDetail'); if (!student || !box) return;
    const average = studentAverage(id);
    box.hidden = false;
    box.innerHTML = `<h4>پرونده دانش‌آموز: ${escapeHTML(studentName(student))}</h4><div class="school-admin-detail-grid">
      <p><strong>نام:</strong> ${escapeHTML(student.firstName || '—')}</p><p><strong>نام خانوادگی:</strong> ${escapeHTML(student.lastName || '—')}</p>
      <p><strong>کد ملی:</strong> ${escapeHTML(student.nationalId || 'ثبت نشده')}</p><p><strong>پایه:</strong> ${escapeHTML(student.grade || '—')}</p>
      <p><strong>کلاس:</strong> ${escapeHTML(classNameFor(student))}</p><p><strong>آخرین معدل:</strong> ${average === null ? 'ثبت نشده' : toFa(average.toFixed(2))}</p>
      <p><strong>کد دانش‌آموزی:</strong> ${escapeHTML(student.studentCode || '—')}</p><p><strong>وضعیت:</strong> ${escapeHTML(student.status || 'فعال')}</p>
    </div>`;
  }
  function resetStudentForm() {
    $('studentForm')?.reset(); $('studentId').value = ''; $('studentFormTitle').textContent = 'ثبت دانش‌آموز جدید'; $('studentSubmitBtn').textContent = 'ذخیره دانش‌آموز';
  }
  function editStudent(id) {
    const student = findStudent(id); if (!student) return;
    $('studentId').value = student.id; $('studentFirstName').value = student.firstName || student.name || ''; $('studentLastName').value = student.lastName || '';
    $('studentNationalId').value = student.nationalId || ''; $('studentCode').value = student.studentCode || '';
    $('studentGrade').value = student.grade || ''; $('studentClassId').value = student.classId || ''; $('studentStatus').value = student.status || 'فعال';
    $('studentFormTitle').textContent = 'ویرایش اطلاعات دانش‌آموز'; $('studentSubmitBtn').textContent = 'ثبت تغییرات'; $('studentForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function renderTeachers() {
    const query = ($('teacherSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const list = data.teachers.filter((teacher) => [teacherName(teacher), teacher.personnelCode, teacher.phone, teacher.subject, ...(teacher.classIds || []).map((id) => findClass(id)?.name || '')].join(' ').toLocaleLowerCase('fa').includes(query));
    const body = $('teachersTableBody'); if (!body) return;
    body.innerHTML = list.length ? list.map((teacher) => {
      const classes = (teacher.classIds || []).map((id) => findClass(id)?.name).filter(Boolean).join('، ') || '—';
      return `<tr><td>${escapeHTML(teacherName(teacher))}</td><td>${escapeHTML(teacher.personnelCode || '—')}</td><td>${escapeHTML(teacher.phone || '—')}</td><td>${escapeHTML(teacher.subject || '—')}</td><td>${escapeHTML(classes)}</td><td>${escapeHTML(teacher.status || 'فعال')}</td>
      <td><div class="school-admin-row-actions"><button class="school-btn" type="button" data-action="edit-teacher" data-id="${escapeHTML(teacher.id)}">ویرایش</button><button class="school-btn school-btn-danger" type="button" data-action="delete-teacher" data-id="${escapeHTML(teacher.id)}">حذف</button></div></td></tr>`;
    }).join('') : emptyRow(7);
  }
  function resetTeacherForm() { $('teacherForm')?.reset(); $('teacherId').value = ''; $('teacherFormTitle').textContent = 'ثبت معلم جدید'; $('teacherSubmitBtn').textContent = 'ذخیره معلم'; }
  function editTeacher(id) {
    const teacher = findTeacher(id); if (!teacher) return;
    $('teacherId').value = teacher.id; $('teacherFirstName').value = teacher.firstName || teacher.name || ''; $('teacherLastName').value = teacher.lastName || '';
    $('teacherPersonnelCode').value = teacher.personnelCode || ''; $('teacherPhone').value = teacher.phone || ''; $('teacherSubject').value = teacher.subject || ''; $('teacherStatus').value = teacher.status || 'فعال';
    Array.from($('teacherClassIds').options).forEach((option) => { option.selected = (teacher.classIds || []).includes(option.value); });
    $('teacherFormTitle').textContent = 'ویرایش اطلاعات معلم'; $('teacherSubmitBtn').textContent = 'ثبت تغییرات'; $('teacherForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function renderClasses() {
    const query = ($('classSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const list = data.classes.filter((item) => `${item.name} ${item.grade}`.toLocaleLowerCase('fa').includes(query));
    const grid = $('classesGrid'); if (!grid) return;
    grid.innerHTML = list.length ? list.map((item) => {
      const count = data.students.filter((student) => student.classId === item.id || (!student.classId && student.className === item.name)).length;
      const teacherList = (item.teacherIds || []).map((id) => findTeacher(id)).filter(Boolean).map(teacherName).join('، ') || 'تعیین نشده';
      return `<article class="school-card school-class-card"><span class="school-class-badge">${escapeHTML(item.grade)}</span><h3 class="school-class-name">${escapeHTML(item.name)}</h3><p class="school-class-meta">پایه تحصیلی: ${escapeHTML(item.grade)}</p><p class="school-class-meta">تعداد دانش‌آموزان: ${toFa(count)}</p><p class="school-class-meta">معلم: ${escapeHTML(teacherList)}</p><div class="school-admin-row-actions"><button class="school-btn school-btn-danger" type="button" data-action="delete-class" data-id="${escapeHTML(item.id)}">حذف کلاس</button></div></article>`;
    }).join('') : '<div class="school-card school-admin-empty">کلاسی با این مشخصات پیدا نشد.</div>';
  }
  function renderGrades() {
    const query = ($('gradeSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const list = data.grades.filter((grade) => `${studentName(findStudent(grade.studentId))} ${grade.subject || ''}`.toLocaleLowerCase('fa').includes(query));
    const body = $('gradesTableBody'); if (!body) return;
    body.innerHTML = list.length ? list.map((grade) => {
      const student = findStudent(grade.studentId);
      return `<tr><td>${escapeHTML(student ? studentName(student) : 'دانش‌آموز حذف‌شده')}</td><td>${escapeHTML(grade.subject || '—')}</td><td>${toFa(grade.score)}</td><td>${escapeHTML(student ? classNameFor(student) : '—')}</td><td>${escapeHTML(formatDate(grade.date))}</td><td><div class="school-admin-row-actions"><button class="school-btn" type="button" data-action="edit-grade" data-id="${escapeHTML(grade.id)}">ویرایش</button><button class="school-btn school-btn-danger" type="button" data-action="delete-grade" data-id="${escapeHTML(grade.id)}">حذف</button></div></td></tr>`;
    }).join('') : emptyRow(6);
  }
  function resetGradeForm() { $('gradeForm')?.reset(); $('gradeId').value = ''; $('gradeDate').value = todayISO(); $('gradeFormTitle').textContent = 'ثبت نمره جدید'; $('gradeSubmitBtn').textContent = 'ذخیره نمره'; }
  function editGrade(id) {
    const grade = data.grades.find((item) => item.id === id); if (!grade) return;
    $('gradeId').value = grade.id; $('gradeStudentId').value = grade.studentId; $('gradeSubject').value = grade.subject || ''; $('gradeScore').value = grade.score; $('gradeDate').value = grade.date || todayISO();
    $('gradeFormTitle').textContent = 'ویرایش نمره'; $('gradeSubmitBtn').textContent = 'ثبت تغییرات'; $('gradeForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function renderNotices() {
    const query = ($('noticeSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const list = data.notices.filter((notice) => `${notice.title || ''} ${notice.text || ''}`.toLocaleLowerCase('fa').includes(query));
    const grid = $('noticesGrid'); if (!grid) return;
    grid.innerHTML = list.length ? list.map((notice) => `<article class="school-card school-announcement-card"><h3 class="school-announcement-title">${escapeHTML(notice.title)}</h3><p class="school-announcement-text">${escapeHTML(notice.text)}</p><p class="school-announcement-date">${escapeHTML(formatDate(notice.date))}</p><div class="school-admin-row-actions"><button class="school-btn" type="button" data-action="edit-notice" data-id="${escapeHTML(notice.id)}">ویرایش</button><button class="school-btn school-btn-danger" type="button" data-action="delete-notice" data-id="${escapeHTML(notice.id)}">حذف</button></div></article>`).join('') : '<div class="school-card school-admin-empty">اطلاعیه‌ای برای نمایش وجود ندارد.</div>';
  }
  function tuitionSummary(student) {
    const paid = data.payments.filter((payment) => payment.studentId === student.id).reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    const total = Math.max(0, Number(student.tuitionTotal) || 0);
    return { total, paid, debt: Math.max(0, total - paid), status: total > 0 && paid >= total ? 'تسویه‌شده' : paid > 0 ? 'پرداخت ناقص' : total > 0 ? 'بدهکار' : 'شهریه ثبت نشده' };
  }
  function renderFinance() {
    const query = ($('debtorSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const list = data.students.map((student) => ({ student, summary: tuitionSummary(student) })).filter(({ student, summary }) => {
      const isDebtor = summary.debt > 0 || summary.total === 0;
      return isDebtor && `${studentName(student)} ${student.studentCode || ''}`.toLocaleLowerCase('fa').includes(query);
    });
    const body = $('financeTableBody'); if (!body) return;
    body.innerHTML = list.length ? list.map(({ student, summary }) => `<tr><td>${escapeHTML(studentName(student))}</td><td>${money(summary.total)}</td><td>${money(summary.paid)}</td><td>${money(summary.debt)}</td><td><span class="school-admin-payment-status ${summary.debt > 0 ? 'is-debt' : ''}">${escapeHTML(summary.status)}</span></td></tr>`).join('') : emptyRow(5, 'دانش‌آموز بدهکاری پیدا نشد.');
    const paymentsBody = $('paymentsTableBody');
    if (paymentsBody) paymentsBody.innerHTML = data.payments.length ? [...data.payments].sort((a,b) => String(b.date).localeCompare(String(a.date))).map((payment) => {
      const student = findStudent(payment.studentId);
      return `<tr><td>${escapeHTML(student ? studentName(student) : 'دانش‌آموز حذف‌شده')}</td><td>${money(payment.amount)}</td><td>${escapeHTML(formatDate(payment.date))}</td><td>${escapeHTML(payment.note || '—')}</td><td><div class="school-admin-row-actions"><button class="school-btn" type="button" data-action="edit-payment" data-id="${escapeHTML(payment.id)}">ویرایش</button><button class="school-btn school-btn-danger" type="button" data-action="delete-payment" data-id="${escapeHTML(payment.id)}">حذف</button></div></td></tr>`;
    }).join('') : emptyRow(5, 'هنوز پرداختی ثبت نشده است.');
  }
  function resetPaymentForm() { $('paymentForm')?.reset(); $('paymentId').value = ''; $('paymentDate').value = todayISO(); $('paymentFormTitle').textContent = 'ثبت پرداخت جدید'; $('paymentSubmitBtn').textContent = 'ثبت پرداخت'; }
  function renderMessages() {
    const query = ($('messageSearch')?.value || '').trim().toLocaleLowerCase('fa');
    const list = [...data.messages].sort((a,b) => String(b.date).localeCompare(String(a.date))).filter((message) => `${message.senderName || ''} ${message.recipientName || ''} ${message.title || ''} ${message.text || ''}`.toLocaleLowerCase('fa').includes(query));
    const body = $('messagesTableBody'); if (!body) return;
    body.innerHTML = list.length ? list.map((message) => {
      const replyCount = data.messages.filter((item) => item.replyTo === message.id).length;
      return `<tr><td>${escapeHTML(message.senderName || '—')}</td><td>${escapeHTML(message.recipientName || '—')}</td><td>${escapeHTML(message.title || 'بدون عنوان')}</td><td>${escapeHTML(formatDate(message.date))}</td><td>${escapeHTML(replyCount ? `${toFa(replyCount)} پاسخ` : (message.status || 'جدید'))}</td><td><button class="school-btn" type="button" data-action="view-message" data-id="${escapeHTML(message.id)}">مشاهده</button></td></tr>`;
    }).join('') : emptyRow(6, 'پیامی برای نمایش وجود ندارد.');
  }
  function viewMessage(id) {
    const message = data.messages.find((item) => item.id === id); const box = $('messageDetail'); if (!message || !box) return;
    const replies = data.messages.filter((item) => item.replyTo === message.id);
    box.hidden = false;
    box.innerHTML = `<h3>${escapeHTML(message.title || 'بدون عنوان')}</h3><p><strong>فرستنده:</strong> ${escapeHTML(message.senderName || '—')} (${escapeHTML(message.senderRole || '—')})</p><p><strong>گیرنده:</strong> ${escapeHTML(message.recipientName || '—')}</p><p><strong>تاریخ:</strong> ${escapeHTML(formatDate(message.date))}</p><div class="school-message-thread"><p>${escapeHTML(message.text || '')}</p></div>${replies.map((reply) => `<div class="school-message-thread"><p><strong>${escapeHTML(reply.senderName || 'پاسخ')} — ${escapeHTML(formatDate(reply.date))}</strong></p><p>${escapeHTML(reply.text || '')}</p></div>`).join('')}`;
    if (message.recipientRole === 'admin' && message.status !== 'خوانده‌شده') {
      message.status = 'خوانده‌شده'; persist('messages'); renderMessages();
    }
    if (message.senderRole === 'parent' || message.senderRole === 'teacher') {
      $('replyForm').hidden = false; $('replyMessageId').value = message.id; $('replyFormTitle').textContent = `پاسخ به پیام ${message.senderName || ''}`;
    }
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function renderAll() {
    sync(); populateSelects(); updateStats(); renderStudents(); renderTeachers(); renderClasses(); renderGrades(); renderNotices(); renderFinance(); renderMessages();
  }

  function bindForms() {
    $('studentForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const id = $('studentId').value;
      const student = {
        id: id || uid('stu'), firstName: $('studentFirstName').value.trim(), lastName: $('studentLastName').value.trim(),
        nationalId: toLatinDigits($('studentNationalId').value.trim()), studentCode: $('studentCode').value.trim(), grade: $('studentGrade').value,
        classId: $('studentClassId').value, status: $('studentStatus').value || 'فعال'
      };
      if (student.nationalId && !/^\d{10}$/.test(student.nationalId)) { alert('کد ملی باید دقیقاً ۱۰ رقم باشد.'); return; }
      if (id) { const index = data.students.findIndex((item) => item.id === id); if (index >= 0) data.students[index] = { ...data.students[index], ...student }; }
      else { student.tuitionTotal = 0; data.students.push(student); }
      if (persist('students')) { resetStudentForm(); renderAll(); }
    });
    $('teacherForm')?.addEventListener('submit', (event) => {
      event.preventDefault();
      const id = $('teacherId').value;
      const teacher = { id: id || uid('tch'), firstName: $('teacherFirstName').value.trim(), lastName: $('teacherLastName').value.trim(), personnelCode: $('teacherPersonnelCode').value.trim(), phone: $('teacherPhone').value.trim(), subject: $('teacherSubject').value.trim(), classIds: Array.from($('teacherClassIds').selectedOptions).map((option) => option.value), status: $('teacherStatus').value };
      if (data.teachers.some((item) => item.personnelCode === teacher.personnelCode && item.id !== id)) { alert('این کد پرسنلی قبلاً ثبت شده است.'); return; }
      if (id) { const index = data.teachers.findIndex((item) => item.id === id); if (index >= 0) data.teachers[index] = { ...data.teachers[index], ...teacher }; }
      else data.teachers.push(teacher);
      if (persist('teachers')) { data.classes.forEach((item) => { item.teacherIds = item.teacherIds || []; if (teacher.classIds.includes(item.id) && !item.teacherIds.includes(teacher.id)) item.teacherIds.push(teacher.id); else if (!teacher.classIds.includes(item.id)) item.teacherIds = item.teacherIds.filter((teacherId) => teacherId !== teacher.id); }); persist('classes'); resetTeacherForm(); renderAll(); }
    });
    $('classForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const name = $('className').value.trim(); const grade = $('classGrade').value;
      if (data.classes.some((item) => item.name.toLocaleLowerCase('fa') === name.toLocaleLowerCase('fa'))) { alert('کلاسی با این نام قبلاً ثبت شده است.'); return; }
      data.classes.push({ id: uid('cls'), name, grade, teacherIds: [] });
      if (persist('classes')) { $('classForm').reset(); renderAll(); }
    });
    $('assignmentForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const student = findStudent($('assignmentStudentId').value); const classItem = findClass($('assignmentClassId').value);
      if (!student || !classItem) { alert('دانش‌آموز و کلاس را انتخاب کنید.'); return; }
      student.classId = classItem.id; student.className = classItem.name; student.grade = classItem.grade;
      if (persist('students')) { $('assignmentForm').reset(); renderAll(); }
    });
    $('gradeForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const id = $('gradeId').value; const score = Number($('gradeScore').value);
      if (!Number.isFinite(score) || score < 0 || score > 20) { alert('نمره باید بین صفر تا ۲۰ باشد.'); return; }
      const studentId = $('gradeStudentId').value; if (!findStudent(studentId)) { alert('دانش‌آموز انتخاب‌شده معتبر نیست.'); return; }
      const grade = { id: id || uid('grd'), studentId, subject: $('gradeSubject').value.trim(), score, date: $('gradeDate').value || todayISO() };
      if (id) { const index = data.grades.findIndex((item) => item.id === id); if (index >= 0) data.grades[index] = { ...data.grades[index], ...grade }; }
      else data.grades.push(grade);
      if (persist('grades')) { resetGradeForm(); renderAll(); }
    });
    $('noticeForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const id = $('noticeId').value; const notice = { id: id || uid('ntc'), title: $('noticeTitle').value.trim(), text: $('noticeText').value.trim(), date: $('noticeDate').value || todayISO() };
      if (id) { const index = data.notices.findIndex((item) => item.id === id); if (index >= 0) data.notices[index] = { ...data.notices[index], ...notice }; } else data.notices.unshift(notice);
      if (persist('notices')) { $('noticeForm').reset(); $('noticeId').value = ''; $('noticeFormTitle').textContent = 'ثبت اطلاعیه جدید'; $('noticeSubmitBtn').textContent = 'ثبت اطلاعیه'; $('noticeDate').value = todayISO(); renderAll(); }
    });
    $('tuitionForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const student = findStudent($('tuitionStudentId').value); const total = Number($('tuitionTotal').value);
      if (!student || !Number.isFinite(total) || total < 0) { alert('اطلاعات شهریه معتبر نیست.'); return; }
      student.tuitionTotal = total; if (persist('students')) { $('tuitionForm').reset(); renderAll(); }
    });
    $('paymentForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const id = $('paymentId').value; const amount = Number($('paymentAmount').value);
      if (!findStudent($('paymentStudentId').value) || !Number.isFinite(amount) || amount <= 0) { alert('دانش‌آموز و مبلغ پرداختی معتبر را وارد کنید.'); return; }
      const payment = { id: id || uid('pay'), studentId: $('paymentStudentId').value, amount, date: $('paymentDate').value || todayISO(), note: $('paymentNote').value.trim() };
      if (id) { const index = data.payments.findIndex((item) => item.id === id); if (index >= 0) data.payments[index] = { ...data.payments[index], ...payment }; } else data.payments.push(payment);
      if (persist('payments')) { resetPaymentForm(); renderAll(); }
    });
    $('teacherMessageForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const teacher = findTeacher($('messageTeacherId').value); if (!teacher) { alert('ابتدا معلم گیرنده را انتخاب کنید.'); return; }
      data.messages.unshift({ id: uid('msg'), senderId: 'admin', senderName: 'مدیر مدرسه', senderRole: 'admin', recipientId: teacher.id, recipientName: teacherName(teacher), recipientRole: 'teacher', title: $('teacherMessageTitle').value.trim(), text: $('teacherMessageText').value.trim(), date: todayISO(), replyTo: null, status: 'ارسال‌شده' });
      if (persist('messages')) { $('teacherMessageForm').reset(); renderAll(); alert('پیام با موفقیت ثبت شد.'); }
    });
    $('replyForm')?.addEventListener('submit', (event) => {
      event.preventDefault(); const original = data.messages.find((item) => item.id === $('replyMessageId').value); if (!original) return;
      data.messages.push({ id: uid('msg'), senderId: 'admin', senderName: 'مدیر مدرسه', senderRole: 'admin', recipientId: original.senderId, recipientName: original.senderName, recipientRole: original.senderRole, title: `پاسخ: ${original.title || ''}`, text: $('replyText').value.trim(), date: todayISO(), replyTo: original.id, status: 'ارسال‌شده' });
      if (persist('messages')) { $('replyForm').hidden = true; $('replyForm').reset(); viewMessage(original.id); renderMessages(); }
    });
  }
  function bindSearches() {
    [['studentSearch', renderStudents], ['teacherSearch', renderTeachers], ['classSearch', renderClasses], ['gradeSearch', renderGrades], ['noticeSearch', renderNotices], ['debtorSearch', renderFinance], ['messageSearch', renderMessages]].forEach(([id, handler]) => $(id)?.addEventListener('input', handler));
  }
  function bindActions() {
    document.addEventListener('click', (event) => {
      const button = event.target.closest('[data-action]'); if (!button) return;
      const { action, id } = button.dataset;
      if (action === 'reset-student') resetStudentForm();
      if (action === 'reset-teacher') resetTeacherForm();
      if (action === 'reset-grade') resetGradeForm();
      if (action === 'reset-payment') resetPaymentForm();
      if (action === 'reset-notice') { $('noticeForm').reset(); $('noticeId').value = ''; $('noticeFormTitle').textContent = 'ثبت اطلاعیه جدید'; $('noticeSubmitBtn').textContent = 'ثبت اطلاعیه'; $('noticeDate').value = todayISO(); }
      if (action === 'cancel-reply') { $('replyForm').hidden = true; $('replyForm').reset(); }
      if (action === 'student-details') showStudentDetails(id);
      if (action === 'edit-student') editStudent(id);
      if (action === 'delete-student') {
        if (!confirm('این دانش‌آموز حذف شود؟ نمرات و پرداخت‌های مرتبط نیز حذف خواهند شد.')) return;
        data.students = data.students.filter((item) => item.id !== id); data.grades = data.grades.filter((item) => item.studentId !== id); data.payments = data.payments.filter((item) => item.studentId !== id);
        if (persist('students') && persist('grades') && persist('payments')) { if ($('studentDetail')) $('studentDetail').hidden = true; renderAll(); }
      }
      if (action === 'edit-teacher') editTeacher(id);
      if (action === 'delete-teacher') {
        if (!confirm('این معلم حذف شود؟ ارتباط او با کلاس‌ها نیز حذف می‌شود.')) return;
        data.teachers = data.teachers.filter((item) => item.id !== id); data.classes.forEach((item) => { item.teacherIds = (item.teacherIds || []).filter((teacherId) => teacherId !== id); });
        if (persist('teachers') && persist('classes')) renderAll();
      }
      if (action === 'delete-class') {
        if (!confirm('این کلاس حذف شود؟ دانش‌آموزان آن بدون کلاس باقی می‌مانند.')) return;
        data.classes = data.classes.filter((item) => item.id !== id); data.students.forEach((student) => { if (student.classId === id) { student.classId = ''; student.className = ''; } }); data.teachers.forEach((teacher) => { teacher.classIds = (teacher.classIds || []).filter((classId) => classId !== id); });
        if (persist('classes') && persist('students') && persist('teachers')) renderAll();
      }
      if (action === 'edit-grade') editGrade(id);
      if (action === 'delete-grade') {
        if (!confirm('این نمره حذف شود؟ معدل دانش‌آموز پس از حذف دوباره محاسبه خواهد شد.')) return;
        data.grades = data.grades.filter((item) => item.id !== id); if (persist('grades')) renderAll();
      }
      if (action === 'edit-notice') {
        const notice = data.notices.find((item) => item.id === id); if (!notice) return;
        $('noticeId').value = id; $('noticeTitle').value = notice.title || ''; $('noticeText').value = notice.text || ''; $('noticeDate').value = notice.date || todayISO(); $('noticeFormTitle').textContent = 'ویرایش اطلاعیه'; $('noticeSubmitBtn').textContent = 'ثبت تغییرات'; $('noticeForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (action === 'delete-notice') { if (!confirm('این اطلاعیه حذف شود؟')) return; data.notices = data.notices.filter((item) => item.id !== id); if (persist('notices')) renderAll(); }
      if (action === 'edit-payment') {
        const payment = data.payments.find((item) => item.id === id); if (!payment) return;
        $('paymentId').value = id; $('paymentStudentId').value = payment.studentId; $('paymentAmount').value = payment.amount; $('paymentDate').value = payment.date || todayISO(); $('paymentNote').value = payment.note || ''; $('paymentFormTitle').textContent = 'ویرایش پرداخت'; $('paymentSubmitBtn').textContent = 'ثبت تغییرات'; $('paymentForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (action === 'delete-payment') { if (!confirm('این پرداخت از سوابق حذف شود؟ بدهی دانش‌آموز دوباره محاسبه می‌شود.')) return; data.payments = data.payments.filter((item) => item.id !== id); if (persist('payments')) renderAll(); }
      if (action === 'view-message') viewMessage(id);
    });
  }
  function bindReportCard() {
    $('generateReportBtn')?.addEventListener('click', () => {
      const student = findStudent($('reportStudentId').value); if (!student) { alert('ابتدا دانش‌آموز را انتخاب کنید.'); return; }
      const threshold = Number($('passThreshold').value);
      if (!Number.isFinite(threshold) || threshold < 0 || threshold > 20) { alert('حد نصاب باید بین صفر تا ۲۰ باشد.'); return; }
      const grades = data.grades.filter((item) => item.studentId === student.id);
      const average = studentAverage(student.id); const passed = average !== null && average >= threshold;
      const report = $('reportCard'); report.hidden = false;
      report.innerHTML = `<div class="school-report-head"><div><h3>کارنامه تحصیلی — مدرسه هوشمند</h3><p>گزارش عملکرد آموزشی دانش‌آموز</p><p>تاریخ صدور: ${escapeHTML(formatDate(todayISO()))}</p></div><div class="school-report-average"><strong>${average === null ? '—' : toFa(average.toFixed(2))}</strong><span>معدل کل</span></div></div>
        <div class="school-admin-detail-grid"><p><strong>نام و نام خانوادگی:</strong> ${escapeHTML(studentName(student))}</p><p><strong>کد ملی:</strong> ${escapeHTML(student.nationalId || 'ثبت نشده')}</p><p><strong>پایه:</strong> ${escapeHTML(student.grade || '—')}</p><p><strong>کلاس:</strong> ${escapeHTML(classNameFor(student))}</p><p><strong>وضعیت:</strong> <span class="school-report-status ${passed ? 'is-pass' : 'is-review'}">${passed ? 'قبول' : 'نیاز به بررسی'}</span></p><p><strong>حد نصاب قبولی:</strong> ${toFa(threshold)}</p></div>
        <div class="school-table-wrap"><table class="school-table"><thead><tr><th>ردیف</th><th>نام درس</th><th>نمره</th><th>تاریخ ثبت</th><th>وضعیت</th></tr></thead><tbody>${grades.length ? grades.map((grade, index) => `<tr><td>${toFa(index + 1)}</td><td>${escapeHTML(grade.subject || '—')}</td><td>${toFa(grade.score)}</td><td>${escapeHTML(formatDate(grade.date))}</td><td>${Number(grade.score) >= threshold ? 'قبول' : 'نیاز به بررسی'}</td></tr>`).join('') : emptyRow(5, 'برای این دانش‌آموز هنوز نمره‌ای ثبت نشده است.')}</tbody></table></div>`;
      $('printReportBtn').disabled = false; report.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('printReportBtn')?.addEventListener('click', () => { if (!$('reportCard').hidden) window.print(); });
  }
  function setTodayDate() {
    const node = $('todayDate'); if (!node) return;
    node.textContent = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  }
  function init() {
    seedMissingKeys(); sync();
    setTodayDate(); ['gradeDate', 'noticeDate', 'paymentDate'].forEach(dateInput);
    bindForms(); bindSearches(); bindActions(); bindReportCard(); renderAll();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true }); else init();
  window.SchoolAdmin = {
    refresh: renderAll,
    getData: () => JSON.parse(JSON.stringify(getData())),
    storageKeys: [...KEYS, 'users', 'activeSession']
  };
})();
