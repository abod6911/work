/* =========================================================
   إعدادات عامة وثوابت
   ========================================================= */

// رقم واتساب الشركة الذي سيتم إرسال الطلبات إليه (بصيغة دولية بدون + أو أصفار)
const WHATSAPP_NUMBER = "966572563602";

// أسماء المفاتيح المستخدمة في التخزين المحلي (localStorage)
const STORAGE_KEYS = {
  USERS: "muhab_users",       // قائمة الحسابات المسجّلة
  SESSION: "muhab_session",   // المستخدم الحالي المسجّل دخوله
  ORDERS: "muhab_orders"      // الطلبات المحفوظة
};

/* =========================================================
   دوال مساعدة للتعامل مع التخزين المحلي (localStorage)
   ========================================================= */

// إرجاع قائمة المستخدمين المسجّلين، أو مصفوفة فارغة إن لم توجد بيانات بعد
function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEYS.USERS);
  return raw ? JSON.parse(raw) : [];
}

// حفظ قائمة المستخدمين في التخزين المحلي
function saveUsers(users) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

// إرجاع قائمة الطلبات المحفوظة
function getOrders() {
  const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
  return raw ? JSON.parse(raw) : [];
}

// حفظ قائمة الطلبات في التخزين المحلي
function saveOrders(orders) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

// حفظ اسم المستخدم الحالي في الجلسة (بعد تسجيل الدخول)
function setSession(username) {
  localStorage.setItem(STORAGE_KEYS.SESSION, username);
}

// إرجاع اسم المستخدم المسجّل دخوله حالياً، أو null إن لم يكن هناك جلسة
function getSession() {
  return localStorage.getItem(STORAGE_KEYS.SESSION);
}

// إنهاء الجلسة الحالية (تسجيل الخروج)
function clearSession() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
}

/* =========================================================
   عناصر الصفحة (DOM Elements)
   ========================================================= */
const pageLogin = document.getElementById("page-login");
const pageDashboard = document.getElementById("page-dashboard");

const tabLoginBtn = document.getElementById("tab-login-btn");
const tabSignupBtn = document.getElementById("tab-signup-btn");
const formLogin = document.getElementById("form-login");
const formSignup = document.getElementById("form-signup");

const loginError = document.getElementById("login-error");
const signupError = document.getElementById("signup-error");
const signupSuccess = document.getElementById("signup-success");

const welcomeUserEl = document.getElementById("welcome-user");
const logoutBtn = document.getElementById("logout-btn");

const orderForm = document.getElementById("order-form");
const orderError = document.getElementById("order-error");
const sendWhatsappBtn = document.getElementById("send-whatsapp-btn");

const ordersListEl = document.getElementById("orders-list");
const ordersEmptyEl = document.getElementById("orders-empty");
const orderItemTemplate = document.getElementById("order-item-template");

/* =========================================================
   التبديل بين تبويبَي "تسجيل الدخول" و"حساب جديد"
   ========================================================= */
function switchTab(targetId) {
  const isLogin = targetId === "form-login";

  tabLoginBtn.classList.toggle("active", isLogin);
  tabSignupBtn.classList.toggle("active", !isLogin);

  formLogin.classList.toggle("hidden", !isLogin);
  formSignup.classList.toggle("hidden", isLogin);

  // تفريغ رسائل الأخطاء عند التبديل بين النماذج
  loginError.textContent = "";
  signupError.textContent = "";
  signupSuccess.textContent = "";
}

tabLoginBtn.addEventListener("click", () => switchTab("form-login"));
tabSignupBtn.addEventListener("click", () => switchTab("form-signup"));

/* =========================================================
   إنشاء حساب جديد (Sign up)
   ========================================================= */
formSignup.addEventListener("submit", function (e) {
  e.preventDefault(); // منع إعادة تحميل الصفحة عند إرسال النموذج

  signupError.textContent = "";
  signupSuccess.textContent = "";

  const username = document.getElementById("signup-username").value.trim();
  const password = document.getElementById("signup-password").value;
  const confirmPassword = document.getElementById("signup-password-confirm").value;

  // التحقق من صحة البيانات المدخلة
  if (!username || !password || !confirmPassword) {
    signupError.textContent = "الرجاء تعبئة جميع الحقول.";
    return;
  }
  if (password.length < 4) {
    signupError.textContent = "يجب أن تتكون كلمة المرور من 4 أحرف على الأقل.";
    return;
  }
  if (password !== confirmPassword) {
    signupError.textContent = "كلمتا المرور غير متطابقتين.";
    return;
  }

  const users = getUsers();
  const usernameExists = users.some(u => u.username === username);
  if (usernameExists) {
    signupError.textContent = "اسم المستخدم هذا مستخدم بالفعل، جرّب اسماً آخر.";
    return;
  }

  // إضافة المستخدم الجديد وحفظه
  users.push({ username, password });
  saveUsers(users);

  signupSuccess.textContent = "تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول.";
  formSignup.reset();

  // الانتقال تلقائياً إلى تبويب تسجيل الدخول بعد ثانية واحدة
  setTimeout(() => switchTab("form-login"), 1200);
});

/* =========================================================
   تسجيل الدخول (Login)
   ========================================================= */
formLogin.addEventListener("submit", function (e) {
  e.preventDefault();
  loginError.textContent = "";

  const username = document.getElementById("login-username").value.trim();
  const password = document.getElementById("login-password").value;

  if (!username || !password) {
    loginError.textContent = "الرجاء إدخال اسم المستخدم وكلمة المرور.";
    return;
  }

  const users = getUsers();
  const matchedUser = users.find(u => u.username === username && u.password === password);

  if (!matchedUser) {
    loginError.textContent = "اسم المستخدم أو كلمة المرور غير صحيحة.";
    return;
  }

  // نجاح تسجيل الدخول: حفظ الجلسة والانتقال إلى لوحة التحكم
  setSession(username);
  formLogin.reset();
  showDashboard(username);
});

/* =========================================================
   تسجيل الخروج (Logout)
   ========================================================= */
logoutBtn.addEventListener("click", function () {
  clearSession();
  showLoginPage();
});

/* =========================================================
   التنقل بين صفحة الدخول ولوحة التحكم
   ========================================================= */
function showDashboard(username) {
  pageLogin.classList.add("hidden");
  pageDashboard.classList.remove("hidden");
  welcomeUserEl.textContent = `مرحباً، ${username}`;
  renderOrders(); // عرض الطلبات المحفوظة عند الدخول
}

function showLoginPage() {
  pageDashboard.classList.add("hidden");
  pageLogin.classList.remove("hidden");
  switchTab("form-login");
}

// عند تحميل الصفحة: التحقق إن كان هناك مستخدم مسجّل دخوله مسبقاً
(function initSession() {
  const currentUser = getSession();
  if (currentUser) {
    showDashboard(currentUser);
  } else {
    showLoginPage();
  }
})();

/* =========================================================
   قراءة بيانات نموذج الطلب الحالي من الصفحة
   ========================================================= */
function readOrderFormData() {
  return {
    name: document.getElementById("customer-name").value.trim(),
    phone: document.getElementById("customer-phone").value.trim(),
    location: document.getElementById("customer-location").value.trim(),
    details: document.getElementById("order-details").value.trim()
  };
}

// التحقق من أن جميع حقول الطلب معبأة بشكل صحيح
function validateOrderData(data) {
  if (!data.name || !data.phone || !data.location || !data.details) {
    return "الرجاء تعبئة جميع حقول الطلب قبل المتابعة.";
  }
  return null;
}

/* =========================================================
   حفظ الطلب (Order Form Submit)
   ========================================================= */
orderForm.addEventListener("submit", function (e) {
  e.preventDefault();
  orderError.textContent = "";

  const data = readOrderFormData();
  const errorMsg = validateOrderData(data);
  if (errorMsg) {
    orderError.textContent = errorMsg;
    return;
  }

  // بناء كائن الطلب مع معرّف فريد وتاريخ الإنشاء
  const newOrder = {
    id: Date.now().toString(),
    name: data.name,
    phone: data.phone,
    location: data.location,
    details: data.details,
    createdAt: new Date().toLocaleString("ar-SA")
  };

  const orders = getOrders();
  orders.unshift(newOrder); // إضافة الطلب الجديد في أعلى القائمة
  saveOrders(orders);

  renderOrders();
  orderForm.reset();
});

/* =========================================================
   تنسيق رسالة واتساب وإرسالها
   ========================================================= */

// بناء نص رسالة واتساب بشكل منظم من بيانات الطلب
function buildWhatsappMessage(data) {
  return (
    `*طلب جديد - مهاب*\n` +
    `--------------------------\n` +
    `👤 *اسم العميل:* ${data.name}\n` +
    `📞 *رقم الجوال:* ${data.phone}\n` +
    `📍 *الموقع/العنوان:* ${data.location}\n` +
    `📝 *تفاصيل الطلب:*\n${data.details}\n` +
    `--------------------------`
  );
}

// فتح رابط واتساب لإرسال الرسالة المنسقة إلى رقم الشركة
function sendToWhatsapp(data) {
  const message = buildWhatsappMessage(data);
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
  window.open(whatsappUrl, "_blank");
}

// زر "إرسال الطلب عبر واتساب" الموجود أسفل نموذج الطلب الرئيسي
sendWhatsappBtn.addEventListener("click", function () {
  orderError.textContent = "";

  const data = readOrderFormData();
  const errorMsg = validateOrderData(data);
  if (errorMsg) {
    orderError.textContent = errorMsg;
    return;
  }

  sendToWhatsapp(data);
});

/* =========================================================
   عرض قائمة الطلبات المحفوظة في الصفحة
   ========================================================= */
function renderOrders() {
  const orders = getOrders();

  // إظهار رسالة "لا توجد طلبات" إذا كانت القائمة فارغة
  ordersEmptyEl.classList.toggle("hidden", orders.length > 0);
  ordersListEl.innerHTML = "";

  orders.forEach(order => {
    // استنساخ القالب الجاهز لكل طلب
    const clone = orderItemTemplate.content.cloneNode(true);

    clone.querySelector(".order-item-name").textContent = order.name;
    clone.querySelector(".order-item-date").textContent = order.createdAt;
    clone.querySelector(".order-item-phone").textContent = order.phone;
    clone.querySelector(".order-item-location").textContent = order.location;
    clone.querySelector(".order-item-details").textContent = order.details;

    // ربط زر إرسال واتساب الخاص بهذا الطلب تحديداً
    clone.querySelector(".btn-whatsapp-mini").addEventListener("click", function () {
      sendToWhatsapp({
        name: order.name,
        phone: order.phone,
        location: order.location,
        details: order.details
      });
    });

    // ربط زر الحذف الخاص بهذا الطلب
    clone.querySelector(".btn-delete-mini").addEventListener("click", function () {
      deleteOrder(order.id);
    });

    ordersListEl.appendChild(clone);
  });
}

// حذف طلب معيّن من التخزين المحلي بناءً على معرّفه، ثم إعادة عرض القائمة
function deleteOrder(orderId) {
  const orders = getOrders().filter(o => o.id !== orderId);
  saveOrders(orders);
  renderOrders();
}
