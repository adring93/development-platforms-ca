const SUPABASE_URL = "PASTE_SUPABASE_URL";
const SUPABASE_KEY = "PASTE_ANON_KEY";

const supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const app = document.getElementById("app");
const nav = document.getElementById("nav");

function renderNav(user) {
  nav.innerHTML = `
    <a href="#/">Home</a>
    ${user ? `<a href="#/create">Create</a>` : ``}
    ${user ? `<button id="logout">Logout</button>` : `
      <a href="#/login">Login</a>
      <a href="#/register">Register</a>
    `}
  `;

  const logoutBtn = document.getElementById("logout");
  if (logoutBtn) {
    logoutBtn.onclick = async () => {
      await supabase.auth.signOut();
      location.hash = "/";
    };
  }
}

async function homePage() {
  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    app.innerHTML = "<p>Error loading articles</p>";
    return;
  }

  app.innerHTML = `
    <h1>News</h1>
    ${data.map(a => `
      <article>
        <h2>${a.title}</h2>
        <p>${a.body}</p>
        <small>${a.category} • ${new Date(a.created_at).toLocaleDateString()}</small>
      </article>
    `).join("")}
  `;
}

function loginPage() {
  app.innerHTML = `
    <h1>Login</h1>
    <form id="loginForm">
      <input required type="email" placeholder="Email" />
      <input required type="password" placeholder="Password" />
      <button>Login</button>
      <p id="error"></p>
    </form>
  `;

  document.getElementById("loginForm").onsubmit = async e => {
    e.preventDefault();
    const [email, password] = e.target;

    const { error } = await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    });

    if (error) {
      document.getElementById("error").innerText = error.message;
    } else {
      location.hash = "/";
    }
  };
}

function registerPage() {
  app.innerHTML = `
    <h1>Register</h1>
    <form id="registerForm">
      <input required type="email" placeholder="Email" />
      <input required type="password" placeholder="Password" />
      <button>Register</button>
      <p id="error"></p>
    </form>
  `;

  document.getElementById("registerForm").onsubmit = async e => {
    e.preventDefault();
    const [email, password] = e.target;

    const { error } = await supabase.auth.signUp({
      email: email.value,
      password: password.value
    });

    if (error) {
      document.getElementById("error").innerText = error.message;
    } else {
      app.innerHTML = "<p>Check your email to confirm.</p>";
    }
  };
}

function createPage(user) {
  if (!user) {
    location.hash = "/login";
    return;
  }

  app.innerHTML = `
    <h1>Create Article</h1>
    <form id="createForm">
      <input required placeholder="Title" />
      <textarea required placeholder="Body"></textarea>
      <input required placeholder="Category" />
      <button>Submit</button>
      <p id="error"></p>
    </form>
  `;

  document.getElementById("createForm").onsubmit = async e => {
    e.preventDefault();
    const [title, body, category] = e.target;

    const { error } = await supabase.from("articles").insert({
      title: title.value,
      body: body.value,
      category: category.value,
      user_id: user.id
    });

    if (error) {
      document.getElementById("error").innerText = error.message;
    } else {
      location.hash = "/";
    }
  };
}

async function router() {
  const { data } = await supabase.auth.getUser();
  const user = data.user;

  renderNav(user);

  const route = location.hash.replace("#", "") || "/";

  if (route === "/") homePage();
  else if (route === "/login") loginPage();
  else if (route === "/register") registerPage();
  else if (route === "/create") createPage(user);
}

window.addEventListener("hashchange", router);
router();
