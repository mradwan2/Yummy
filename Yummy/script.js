const sideNav = document.getElementById('sideNav');
const openNav = document.getElementById('openNav');
const closeNav = document.getElementById('closeNav');
const navLinks = document.querySelectorAll('.nav-links li');
const navContent = document.getElementById('navContent');
const mealsContainer = document.getElementById('mealsContainer');
const mealDetail = document.getElementById('mealDetail');
const quickSearchInput = document.getElementById('quickSearchInput');
const reloadMeals = document.getElementById('reloadMeals');

openNav.addEventListener('click', () => sideNav.classList.add('open'));
closeNav.addEventListener('click', () => sideNav.classList.remove('open'));

navLinks.forEach(li => {
  li.addEventListener('click', async () => {
    const view = li.dataset.view;
    await displayMenuView(view);
  });
});

async function fetchData(url){
  try {
    const res = await fetch(url);
    return await res.json();
  } catch(e) {
    return null;
  }
}

async function loadDefaultMeals(){
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/search.php?s=');
  const meals = data?.meals || [];
  displayMeals(meals.slice(0,20));
}
loadDefaultMeals();

function displayMeals(meals){
  mealsContainer.innerHTML = '';
  if(!meals.length){
    mealsContainer.innerHTML = '<div style="grid-column:1/-1;color:#555">No results</div>';
    return;
  }
  meals.forEach(m => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${m.strMealThumb}" alt="${escapeHTML(m.strMeal)}" />
      <div class="overlay">
        <h3>${escapeHTML(m.strMeal)}</h3>
        <p>${escapeHTML(m.strArea || '')} · ${escapeHTML(m.strCategory || '')}</p>
      </div>
    `;
    card.addEventListener('click', () => showMealDetails(m.idMeal));
    mealsContainer.appendChild(card);
  });
  mealDetail.classList.add('hidden');
}

async function showMealDetails(id){
  const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
  const m = data?.meals?.[0];
  if(!m) return;
  const ingredients = [];
  for(let i=1;i<=20;i++){
    const ing = m[`strIngredient${i}`];
    const ms = m[`strMeasure${i}`];
    if(ing && ing.trim()) ingredients.push(`${ms||''} ${ing}`.trim());
  }
  mealDetail.innerHTML = `
    <button id="closeDetail" class="close-btn">✖</button>
    <img src="${m.strMealThumb}" alt="${escapeHTML(m.strMeal)}">
    <h2>${escapeHTML(m.strMeal)}</h2>
    <div class="meta">
      <span class="chip">Area: ${escapeHTML(m.strArea||'-')}</span>
      <span class="chip">Category: ${escapeHTML(m.strCategory||'-')}</span>
      <span class="chip">Tags: ${escapeHTML(m.strTags||'-')}</span>
    </div>
    <h3>Instructions</h3>
    <p style="white-space:pre-wrap;color:#555">${escapeHTML(m.strInstructions||'')}</p>
    <h3>Ingredients</h3>
    <div class="ingredients">${ingredients.map(i=>`<span class="chip">${escapeHTML(i)}</span>`).join('')}</div>
    <h3>Links</h3>
    <a class="source-btn src-green" href="${m.strSource||'#'}" target="_blank">Source</a>
    <a class="source-btn src-red" href="${m.strYoutube||'#'}" target="_blank">Youtube</a>
  `;
  mealDetail.classList.remove('hidden');
  document.getElementById('closeDetail').addEventListener('click', () => mealDetail.classList.add('hidden'));
  window.scrollTo({top:0,behavior:'smooth'});
}

function escapeHTML(str){ if(!str) return ''; return String(str).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

quickSearchInput.addEventListener('input', async e=>{
  const v = e.target.value.trim();
  if(!v){ loadDefaultMeals(); return; }
  const data = await fetchData(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(v)}`);
  displayMeals(data?.meals || []);
});
reloadMeals.addEventListener('click', loadDefaultMeals);

async function displayMenuView(view){
  navContent.innerHTML = '<div style="color:#555">Loading…</div>';
  
  if(view === 'search'){
    navContent.innerHTML = `
      <input id="searchName" placeholder="Search by meal name"/>
      <input id="searchLetter" maxlength="1" placeholder="Search by first letter"/>
      <button id="doSearch">Search</button>
    `;
    document.getElementById('doSearch').addEventListener('click', async ()=>{
      const name = document.getElementById('searchName').value.trim();
      const letter = document.getElementById('searchLetter').value.trim();
      let url = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';
      if(name) url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(name)}`;
      else if(letter) url = `https://www.themealdb.com/api/json/v1/1/search.php?f=${encodeURIComponent(letter)}`;
      const data = await fetchData(url);
      displayMeals(data?.meals || []);
    });
    return;
  }

  if(view === 'categories'){
    const data = await fetchData('https://www.themealdb.com/api/json/v1/1/categories.php');
    navContent.innerHTML = `<div class="cards-container">
      ${data.categories.map(c=>`
        <div class="card" data-cat="${c.strCategory}">
          <img src="${c.strCategoryThumb}" alt="${c.strCategory}" />
          <div class="overlay"><h3>${c.strCategory}</h3></div>
        </div>
      `).join('')}
    </div>`;
    navContent.querySelectorAll('.card').forEach(c=>{
      c.addEventListener('click', async ()=>{
        const cat = c.dataset.cat;
        const data2 = await fetchData(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${encodeURIComponent(cat)}`);
        displayMeals(data2?.meals || []);
      });
    });
    return;
  }

  if(view === 'region'){
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/list.php?a=list');
  navContent.innerHTML = `<div class="cards-container">
    ${data.meals.map(a=>`
      <div class="card" data-area="${a.strArea}">
        <img src="images/region-logo.png" alt="${a.strArea}" />
        <div class="overlay"><h3>${a.strArea}</h3></div>
      </div>
    `).join('')}
  </div>`;
  navContent.querySelectorAll('.card').forEach(c=>{
    c.addEventListener('click', async ()=>{
      const area = c.dataset.area;
      const data2 = await fetchData(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`);
      displayMeals(data2?.meals || []);
    });
  });
}

if(view === 'ingredients'){
  const data = await fetchData('https://www.themealdb.com/api/json/v1/1/list.php?i=list');
  navContent.innerHTML = `<div class="cards-container">
    ${data.meals.slice(0,120).map(i=>`
      <div class="card" data-ing="${i.strIngredient}">
        <img src="images/ingredient-logo.png" alt="${i.strIngredient}" />
        <div class="overlay"><h3>${i.strIngredient}</h3></div>
      </div>
    `).join('')}
  </div>`;
  navContent.querySelectorAll('.card').forEach(c=>{
    c.addEventListener('click', async ()=>{
      const ing = c.dataset.ing;
      const data2 = await fetchData(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(ing)}`);
      displayMeals(data2?.meals || []);
    });
  });
}


  if(view === 'contact'){
    navContent.innerHTML = `
      <form id="contactForm" style="display:flex;flex-direction:column;gap:8px">
        <input id="cf_name" placeholder="Name" />
        <input id="cf_email" placeholder="Email" />
        <input id="cf_phone" placeholder="Phone" />
        <input id="cf_age" placeholder="Age" />
        <button id="cf_submit" disabled>Sign Up</button>
      </form>
    `;
    const name = document.getElementById('cf_name');
    const email = document.getElementById('cf_email');
    const phone = document.getElementById('cf_phone');
    const age = document.getElementById('cf_age');
    const btn = document.getElementById('cf_submit');
    const rules = {
      name: /^[A-Za-z\u0600-\u06FF ]{2,40}$/,
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      phone: /^\+?\d{9,15}$/,
      age: /^(?:[1-9][0-9]?|100)$/
    };
    function checkAll(){
      btn.disabled = !(rules.name.test(name.value.trim()) &&
                       rules.email.test(email.value.trim()) &&
                       rules.phone.test(phone.value.trim()) &&
                       rules.age.test(age.value.trim()));
    }
    [name,email,phone,age].forEach(f=> f.addEventListener('input', checkAll));
    document.getElementById('contactForm').addEventListener('submit', e=>{ e.preventDefault(); alert('Form submitted'); });
    return;
  }
}
